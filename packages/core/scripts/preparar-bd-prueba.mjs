// Descarga MySQL, MariaDB y PostgreSQL de sus sitios oficiales para las pruebas con servidores de
// verdad (`bd-servidores-reales` y `nueva-rama-real`) y los deja en WOLFCORE_PRUEBA_BIN con la forma
// de `bin/`. Solo corre en CI: son unos cientos de megas que nadie necesita en su equipo.
/* global process, console, fetch */
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.GITHUB_ACTIONS !== 'true' || process.platform !== 'win32') {
  console.error('Solo corre en el CI de Windows.');
  process.exit(2);
}
const raiz = process.env.WOLFCORE_PRUEBA_BIN;
if (!raiz) throw new Error('Falta WOLFCORE_PRUEBA_BIN.');

const aqui = path.dirname(fileURLToPath(import.meta.url));
const catalogo = JSON.parse(
  readFileSync(path.join(aqui, '..', 'src', 'catalogo', 'catalogo.json'), 'utf8'),
);

/**
 * La otra versión de cada motor, para que el traslado vaya de una a otra de verdad. Huellas:
 * MariaDB, de downloads.mariadb.org/rest-api contrastada con sha256sums.txt; MySQL, calculada sobre
 * el zip cuyo MD5 coincide con el que publica cdn.mysql.com; PostgreSQL, calculada sobre la descarga
 * de EDB, que no publica huellas (15 y 16 dic 2026).
 */
const OTRAS_VERSIONES = [
  {
    motor: 'mariadb',
    version: '11.8.10',
    url: 'https://archive.mariadb.org/mariadb-11.8.10/winx64-packages/mariadb-11.8.10-winx64.zip',
    sha256: '05d04b46763ea3dc9111bfc82dc061e0a158c682a73d31ba34b13f2653c88d17',
    subcarpeta: 'mariadb-11.8.10-winx64',
    ejecutable: 'bin/mariadbd.exe',
  },
  {
    motor: 'mysql',
    version: '8.0.46',
    url: 'https://cdn.mysql.com/Downloads/MySQL-8.0/mysql-8.0.46-winx64.zip',
    sha256: '28e9eda019d88eff4478d811ea2110b83f02a3966be157fe91cc55def3ab0d4d',
    subcarpeta: 'mysql-8.0.46-winx64',
    ejecutable: 'bin/mysqld.exe',
  },
  {
    motor: 'postgresql',
    version: '18.7',
    url: 'https://get.enterprisedb.com/postgresql/postgresql-18.7-2-windows-x64-binaries.zip',
    sha256: '74f3740a2e7844118857f297c2067d226f8f2b0652de96022ce54bb27cd60a79',
    ejecutable: 'pgsql/bin/postgres.exe',
  },
];

const pedidos = [
  ...['mysql', 'mariadb', 'postgresql'].map((motor) => ({ motor, ...catalogo[motor][0] })),
  ...OTRAS_VERSIONES,
];
const tar = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');

async function bajar(url) {
  for (let intento = 1; ; intento++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (intento === 3) throw e;
      console.log(`reintento ${intento}: ${e instanceof Error ? e.message : e}`);
    }
  }
}

for (const p of pedidos) {
  const zip = await bajar(p.url);
  const suma = createHash('sha256').update(zip).digest('hex');
  if (suma !== p.sha256) throw new Error(`${p.motor} ${p.version}: el SHA-256 no coincide.`);
  const temporal = path.join(raiz, `tmp-${p.motor}-${p.version}`);
  mkdirSync(temporal, { recursive: true });
  const archivo = path.join(raiz, 'descarga.zip');
  writeFileSync(archivo, zip);
  execFileSync(tar, ['-xf', archivo, '-C', temporal]);
  rmSync(archivo);
  const destino = path.join(raiz, p.motor, p.version);
  mkdirSync(path.dirname(destino), { recursive: true });
  renameSync(p.subcarpeta ? path.join(temporal, p.subcarpeta) : temporal, destino);
  if (!existsSync(path.join(destino, p.ejecutable))) {
    throw new Error(`${p.motor} ${p.version}: falta ${p.ejecutable}.`);
  }
  console.log(`ok   ${p.motor} ${p.version}`);
}
