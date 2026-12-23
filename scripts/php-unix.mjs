#!/usr/bin/env node
/**
 * PHP para Linux y macOS (ver `.github/workflows/php-unix.yml`): los paquetes que compiló GitHub
 * Actions y sus huellas, que viajan fijadas dentro de la aplicación.
 *
 *   node scripts/php-unix.mjs reunir <id de la corrida>…
 *       Lee de sus registros las huellas y los tamaños y los escribe en `catalogo/phpUnix.json`.
 *   node scripts/php-unix.mjs publicar <carpeta>
 *       Baja los paquetes a la carpeta, comprueba cada uno con su huella, pide confirmación y crea la release (nunca como
 *       «última versión»: esa es siempre la de la aplicación).
 */
/* global process, console */
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LISTA = path.join(raiz, 'packages', 'core', 'src', 'catalogo', 'phpUnix.json');
const REPO = 'lacuevadezenpas/WolfCore-Dev';
const NOMBRE = /^php-(\d\.\d+\.\d+)-(linux-x64|linux-arm64|mac-x64|mac-arm64)\.tar\.gz$/;

const abortar = (m) => {
  console.error(m);
  process.exit(1);
};
const gh = (args, heredar = false) => {
  const r = spawnSync('gh', args, {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: heredar ? 'inherit' : 'pipe',
  });
  if (r.status !== 0) abortar(`Falló: gh ${args.slice(0, 3).join(' ')}\n${r.stderr ?? ''}`);
  return r.stdout?.trim() ?? '';
};
const huella = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const todos = (d) =>
  readdirSync(d, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && NOMBRE.test(e.name))
    .map((e) => path.join(e.parentPath, e.name));

const [orden, a, ...mas] = process.argv.slice(2);
const corridas = [a, ...mas];
if (orden === 'reunir' && corridas.every((c) => /^\d+$/.test(c ?? ''))) {
  /** Por versión y sistema; si dos corridas traen el mismo, vale el de la última. */
  const vistos = new Map();
  for (const c of corridas) {
    const trabajos = gh([
      'api',
      `repos/{owner}/{repo}/actions/runs/${c}/jobs?per_page=100`,
      '--jq',
      '.jobs[]|select(.conclusion=="success")|.id',
    ]);
    for (const j of trabajos.split('\n').filter(Boolean)) {
      const registro = gh([
        'api',
        '--allow-escape-sequences',
        `repos/{owner}/{repo}/actions/jobs/${j}/logs`,
      ]);
      const h = /([0-9a-f]{64}) {2}(php-\S+\.tar\.gz)/.exec(registro);
      const n = h && NOMBRE.exec(h[2]);
      const bytes = n && new RegExp(`\\s(\\d+) \\w{3} +\\d+ [\\d:]+ ${h[2]}`).exec(registro)?.[1];
      if (!bytes) abortar(`El trabajo ${j} no dice la huella o el tamaño de su paquete.`);
      const [, version, id] = n;
      vistos.set(`${version} ${id}`, { version, id, sha256: h[1], bytes: Number(bytes) });
    }
  }
  const paquetes = [...vistos.values()].sort(
    (x, y) =>
      y.version.localeCompare(x.version, 'en', { numeric: true }) || x.id.localeCompare(y.id),
  );
  if (!paquetes.length) abortar('Esas corridas no traen paquetes de PHP.');
  const { etiqueta } = JSON.parse(readFileSync(LISTA, 'utf8'));
  writeFileSync(
    LISTA,
    `${JSON.stringify({ etiqueta, corridas: corridas.map(Number), paquetes }, null, 2)}\n`,
    'utf8',
  );
  console.log(paquetes.map((p) => `${p.version} ${p.id} ${p.bytes}`).join('\n'));
} else if (orden === 'publicar' && a) {
  const { etiqueta, paquetes, corridas: ids } = JSON.parse(readFileSync(LISTA, 'utf8'));
  mkdirSync(a, { recursive: true });
  if (!todos(a).length) {
    for (const c of ids)
      gh(['run', 'download', String(c), '-p', 'php-*', '-D', path.resolve(a, String(c))], true);
  }
  const archivos = todos(a);
  const subir = paquetes.map((p) => {
    const f = archivos.find(
      (x) => path.basename(x) === `php-${p.version}-${p.id}.tar.gz` && huella(x) === p.sha256,
    );
    if (!f) abortar(`Falta o no coincide php-${p.version}-${p.id}`);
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
} else abortar('Uso: php-unix.mjs reunir <corrida>… | publicar <carpeta>');
