#!/usr/bin/env node
/**
 * PHP para Linux y macOS (ver `.github/workflows/php-unix.yml`): los paquetes que compiló GitHub
 * Actions y sus huellas, que viajan fijadas dentro de la aplicación.
 *
 *   node scripts/php-unix.mjs reunir <id de la corrida> <carpeta>
 *       Baja los paquetes a la carpeta y escribe sus huellas en `catalogo/phpUnix.json`.
 *   node scripts/php-unix.mjs publicar <carpeta>
 *       Comprueba cada archivo con su huella, pide confirmación y crea la release (nunca como
 *       «última versión»: esa es siempre la de la aplicación).
 */
/* global process, console */
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LISTA = path.join(raiz, 'packages', 'core', 'src', 'catalogo', 'phpUnix.json');
const REPO = 'JohanVelez22/wolfcore-dev';
const NOMBRE = /^php-(\d\.\d+\.\d+)-(linux-x64|linux-arm64|mac-x64|mac-arm64)\.tar\.gz$/;

const abortar = (m) => {
  console.error(m);
  process.exit(1);
};
const gh = (args, heredar = false) => {
  const r = spawnSync('gh', args, { encoding: 'utf8', stdio: heredar ? 'inherit' : 'pipe' });
  if (r.status !== 0) abortar(`Falló: gh ${args.slice(0, 3).join(' ')}\n${r.stderr ?? ''}`);
  return r.stdout?.trim() ?? '';
};
const huella = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const todos = (d) =>
  readdirSync(d, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && NOMBRE.test(e.name))
    .map((e) => path.join(e.parentPath, e.name));

const [orden, a, b] = process.argv.slice(2);
if (orden === 'reunir' && /^\d+$/.test(a ?? '') && b) {
  mkdirSync(b, { recursive: true });
  gh(['run', 'download', a, '-p', 'php-*', '-D', path.resolve(b)], true);
  const paquetes = todos(b)
    .map((f) => {
      const [, version, id] = NOMBRE.exec(path.basename(f));
      return { version, id, sha256: huella(f), bytes: statSync(f).size };
    })
    .sort(
      (x, y) =>
        y.version.localeCompare(x.version, 'en', { numeric: true }) || x.id.localeCompare(y.id),
    );
  if (!paquetes.length) abortar('Esa corrida no trae paquetes de PHP.');
  const lista = JSON.parse(readFileSync(LISTA, 'utf8'));
  writeFileSync(LISTA, `${JSON.stringify({ ...lista, paquetes }, null, 2)}\n`, 'utf8');
  console.log(paquetes.map((p) => `${p.version} ${p.id} ${p.bytes}`).join('\n'));
} else if (orden === 'publicar' && a) {
  const { etiqueta, paquetes } = JSON.parse(readFileSync(LISTA, 'utf8'));
  const archivos = todos(a);
  const subir = paquetes.map((p) => {
    const f = archivos.find((x) => path.basename(x) === `php-${p.version}-${p.id}.tar.gz`);
    if (!f || huella(f) !== p.sha256) abortar(`Falta o no coincide php-${p.version}-${p.id}`);
    return f;
  });
  const frase = `publicar ${etiqueta} en ${REPO}`;
  console.log(`${subir.length} paquetes comprobados. Para subirlos escriba: ${frase}`);
  const consola = createInterface({ input: process.stdin, output: process.stdout });
  const dicho = (await consola.question('> ')).trim();
  consola.close();
  if (dicho !== frase) abortar('No coincide: no se subió nada.');
  const notas =
    'Componentes que descarga WolfCore Dev en Linux y macOS. PHP compilado desde el código oficial de php.net con static-php-cli; la aplicación comprueba cada archivo con su huella SHA-256. No hace falta descargarlos a mano.';
  gh(
    [
      'release',
      'create',
      etiqueta,
      '--repo',
      REPO,
      '--latest=false',
      '--title',
      'PHP para Linux y macOS',
      '--notes',
      notas,
      ...subir,
    ],
    true,
  );
} else abortar('Uso: php-unix.mjs reunir <corrida> <carpeta> | publicar <carpeta>');
