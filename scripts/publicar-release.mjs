#!/usr/bin/env node
/**
 * Publica una versión de WolfCore Dev en el repositorio PÚBLICO de instaladores (lo ejecuta el
 * USUARIO desde su PC; no hay tokens en GitHub Actions ni en el repositorio).
 *
 *   $env:WOLF_CLAVE_PRIVADA = 'C:\Claves\wolfcore\wolfcore-publicacion.key.pem'
 *   node scripts/publicar-release.mjs --simular     # hace todo menos subir (--limpiar borra la carpeta temporal)
 *   node scripts/publicar-release.mjs               # y luego sube
 *   node scripts/publicar-release.mjs --reemplazar  # vuelve a subir la MISMA versión (ya publicada)
 *
 * Pasos: comprueba árbol limpio, versión, clave pública embebida, `gh` y su sesión; compila el
 * instalador de Windows (`npm run dist:win`); baja los de Linux y macOS que GitHub Actions empaquetó
 * con ESTE commit y comprueba cada uno con su índice; firma los índices con `firmar-release.mjs` (la frase
 * la pide ESE script por consola, sin eco: este nunca la ve ni la imprime); comprueba la firma con
 * la clave embebida; deja los archivos con los nombres de `latest.yml` en una carpeta temporal; y,
 * tras una confirmación escrita, ejecuta `gh release create v<versión> --repo <repo público> …`.
 *
 * Requisitos: GitHub CLI (`gh`) con sesión iniciada (`gh auth login`) y que el repositorio público
 * ya exista con al menos un commit (el README): `gh` crea la etiqueta sobre su rama principal.
 */
/* global process, console */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  readdirSync,
  statSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import {
  ARTEFACTOS_UNIX,
  argumentosGh,
  argumentosReemplazo,
  armarNotas,
  clavePublicaEmbebida,
  confirmacionEsperada,
  entornoDeGh,
  entornoSinClave,
  entradasDeYml,
  esInstaladorUnix,
  etiquetaDe,
  firmaCoincide,
  huellaCoincide,
  instaladoresABorrar,
  listaArchivos,
  nombreDeRuta,
  repoDePublish,
  unirIndices,
  versionValida,
} from './lib/publicarRelease.mjs';
import { seccionDeVersion } from './lib/changelog.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const desktop = path.join(raiz, 'apps', 'desktop');
const carpetaRelease = path.join(desktop, 'release');
const esWindows = process.platform === 'win32';

function abortar(texto) {
  console.error(`\nAbortado: ${texto}`);
  process.exit(1);
}

/** Ejecuta un programa SIN shell (salvo `npm` en Windows) y devuelve { ok, salida }. */
function correr(programa, args, { heredar = false, env } = {}) {
  const entorno = env ?? entornoSinClave(process.env);
  const r = spawnSync(programa, args, {
    cwd: raiz,
    encoding: 'utf8',
    stdio: heredar ? 'inherit' : 'pipe',
    // Por omisión SIN la clave privada: solo `firmar-release.mjs` la recibe (se le pasa aparte).
    env: programa === 'gh' ? entornoDeGh(entorno) : entorno,
    shell: false,
  });
  return {
    ok: r.status === 0 && !r.error,
    salida: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim(),
    error: r.error,
  };
}

const args = process.argv.slice(2);
const simular = args.includes('--simular');
const limpiar = args.includes('--limpiar');
// Vuelve a subir una versión ya publicada (los instaladores firmados y las notas). Quien ya la
// tiene instalada no recibe el aviso de actualización: el número es el mismo.
const reemplazar = args.includes('--reemplazar');
for (const a of args) {
  if (a !== '--simular' && a !== '--limpiar' && a !== '--reemplazar') {
    abortar(`argumento desconocido «${a}». Existen --simular, --limpiar y --reemplazar.`);
  }
}
if (limpiar && !simular) abortar('--limpiar solo se usa junto con --simular.');

console.log(simular ? 'MODO SIMULACIÓN: no se subirá nada.\n' : 'Publicación de una versión.\n');

// 1. Datos: repositorio público, versión y clave embebida.
const repo = repoDePublish(readFileSync(path.join(desktop, 'electron-builder.yml'), 'utf8'));
if (!repo) abortar('no se pudo leer el repositorio público del `publish` de electron-builder.yml.');
const paquete = JSON.parse(readFileSync(path.join(desktop, 'package.json'), 'utf8'));
const version = paquete.version;
if (!versionValida(version)) {
  abortar(`la versión de apps/desktop/package.json («${version}») debe ser X.Y.Z.`);
}
const producto = paquete.productName ?? 'WolfCore Dev';
const clavePublica = clavePublicaEmbebida(
  readFileSync(path.join(desktop, 'src', 'main', 'claveFirma.ts'), 'utf8'),
);
if (!clavePublica) {
  abortar(
    'CLAVE_PUBLICA_RELEASES (apps/desktop/src/main/claveFirma.ts) está vacía: sin ella la app no podría ' +
      'actualizarse. Genere la clave (scripts/generar-clave-publicacion.mjs), pegue la pública y haga commit.',
  );
}
const rutaClave = process.env.WOLF_CLAVE_PRIVADA;
if (!rutaClave || !existsSync(rutaClave)) {
  abortar(
    'defina WOLF_CLAVE_PRIVADA con la ruta de wolfcore-publicacion.key.pem (fuera del repositorio).',
  );
}

// 2. Árbol limpio.
const estado = correr('git', ['status', '--porcelain']);
if (!estado.ok) abortar('no se pudo consultar git.');
if (estado.salida !== '') {
  abortar(
    'hay cambios sin confirmar; haga commit o guárdelos antes de publicar:\n' + estado.salida,
  );
}
const commit = correr('git', ['rev-parse', '--short', 'HEAD']).salida;
const rama = correr('git', ['rev-parse', '--abbrev-ref', 'HEAD']).salida;

// 3. gh instalado, con sesión, y la etiqueta libre.
if (!correr('gh', ['--version']).ok) {
  abortar(
    'no se encontró GitHub CLI (`gh`). Instálelo desde https://cli.github.com/ y ejecute `gh auth login`.',
  );
}
if (!correr('gh', ['auth', 'status']).ok) {
  abortar('`gh` no tiene una sesión iniciada. Ejecute `gh auth login` y vuelva a intentarlo.');
}
const existente = correr('gh', ['release', 'view', etiquetaDe(version), '--repo', repo]);
if (existente.ok && !reemplazar) {
  abortar(
    `la release ${etiquetaDe(version)} ya existe en ${repo}. Suba la versión en apps/desktop/package.json, ` +
      'o use --reemplazar para volver a subir la misma.',
  );
}
if (!existente.ok && reemplazar && /not found/i.test(existente.salida)) {
  abortar(`--reemplazar: la release ${etiquetaDe(version)} todavía no existe en ${repo}.`);
}
if (!existente.ok && !/not found/i.test(existente.salida)) {
  abortar(`no se pudo comprobar si la release ya existe en ${repo}:\n${existente.salida}`);
}

console.log(`Repositorio público: ${repo}`);
console.log(`Versión: ${version} (rama ${rama}, commit ${commit})\n`);

// 4. Compilar el instalador (npm.cmd necesita shell en Windows; el comando es fijo). Antes se
// borran latest.yml, su firma y los instaladores de ESTA versión: nada viejo puede llegar a la subida.
for (const f of ['latest.yml', 'latest.yml.sig']) {
  rmSync(path.join(carpetaRelease, f), { force: true });
}
if (existsSync(carpetaRelease)) {
  const viejos = instaladoresABorrar(readdirSync(carpetaRelease), {
    version,
    nombreRemoto: `${producto.replace(/ /g, '-')}-Setup-${version}.exe`,
    productName: producto,
  });
  for (const n of viejos) rmSync(path.join(carpetaRelease, n), { force: true });
}
console.log('Compilando el instalador de Windows (npm run dist:win)...\n');
const compilar = spawnSync(
  esWindows ? 'npm run dist:win -w @pel/desktop' : 'npm',
  esWindows ? [] : ['run', 'dist:win', '-w', '@pel/desktop'],
  {
    cwd: raiz,
    stdio: 'inherit',
    shell: esWindows,
    env: entornoSinClave(process.env),
  },
);
if (compilar.status !== 0) abortar('falló la compilación del instalador.');

// 5. latest.yml → instalador.
const rutaYml = path.join(carpetaRelease, 'latest.yml');
if (!existsSync(rutaYml)) abortar('la compilación no dejó latest.yml.');
const yml = readFileSync(rutaYml, 'utf8');
const versionYml = /^version:\s*['"]?([^\s'"]+)/m.exec(yml)?.[1];
const rutaInstalador = /^path:\s*['"]?([^\s'"]+)/m.exec(yml)?.[1];
if (versionYml !== version) abortar(`latest.yml es de la versión ${versionYml}, no de ${version}.`);
if (!rutaInstalador) abortar('latest.yml no trae `path`.');
const plan = listaArchivos({
  version,
  nombreRemoto: nombreDeRuta(rutaInstalador),
  productName: producto,
});
const origenes = new Map();
for (const a of plan) {
  const hallado = a.locales.map((n) => path.join(carpetaRelease, n)).find((r) => existsSync(r));
  if (a.tipo === 'firma') continue; // se crea al firmar
  if (!hallado) abortar(`falta el archivo ${a.locales[0]} en apps/desktop/release.`);
  origenes.set(a.remoto, hallado);
}

// 5b. El instalador elegido debe ser EXACTAMENTE el que describe latest.yml (sha512 y tamaño).
{
  const origen = origenes.get(plan[0].remoto);
  const entrada = entradasDeYml(yml).find((e) => nombreDeRuta(e.url) === plan[0].remoto);
  const real = {
    sha512: createHash('sha512').update(readFileSync(origen)).digest('base64'),
    size: statSync(origen).size,
  };
  if (!huellaCoincide(entrada, real)) {
    abortar(
      `el instalador ${path.basename(origen)} no coincide con el sha512 o el tamaño de latest.yml: ` +
        'puede ser un instalador viejo o corrupto. Borre apps/desktop/release y vuelva a empezar.',
    );
  }
}

// 5c. Instaladores de Linux y macOS: los empaqueta GitHub Actions en cada sistema, con este commit.
const carpetaUnix = mkdtempSync(path.join(tmpdir(), 'wolfcore-unix-'));
const otros = [];
const indicesUnix = new Map();
{
  const repoFuente = correr('gh', [
    'repo',
    'view',
    '--json',
    'nameWithOwner',
    '-q',
    '.nameWithOwner',
  ]).salida;
  const completo = correr('git', ['rev-parse', 'HEAD']).salida;
  const lista = correr('gh', [
    'run',
    'list',
    '--repo',
    repoFuente,
    '--workflow',
    'unix.yml',
    '--commit',
    completo,
    '--limit',
    '1',
    '--json',
    'databaseId',
    '-q',
    '.[0].databaseId',
  ]).salida;
  if (!/^\d+$/.test(lista)) {
    abortar('GitHub Actions no tiene los instaladores de Linux y macOS de este commit (unix.yml).');
  }
  console.log('\nBajando los instaladores de Linux y macOS...');
  for (const a of ARTEFACTOS_UNIX) {
    const destino = path.join(carpetaUnix, a.nombre);
    const bajada = correr('gh', [
      'run',
      'download',
      lista,
      '--repo',
      repoFuente,
      '-n',
      a.nombre,
      '-D',
      destino,
    ]);
    const rutaIndice = path.join(destino, a.indice);
    if (!bajada.ok) {
      const motivo = bajada.salida || bajada.error?.message || 'gh no dio más detalles';
      abortar(`no se pudo bajar el instalador de ${a.sistema} (${a.nombre}):\n${motivo}`);
    }
    if (!existsSync(rutaIndice)) {
      abortar(`${a.nombre} no trae ${a.indice}: revise GitHub Actions.`);
    }
    const indice = readFileSync(rutaIndice, 'utf8');
    if (/^version:\s*['"]?([^\s'"]+)/m.exec(indice)?.[1] !== version) {
      abortar(`el instalador de ${a.sistema} es de otra versión.`);
    }
    const entradas = entradasDeYml(indice);
    const nombres = readdirSync(destino).filter((n) => esInstaladorUnix(n, version));
    if (!nombres.length || entradas.some((x) => !nombres.includes(nombreDeRuta(x.url)))) {
      abortar(`los archivos de ${a.sistema} no son los de su índice.`);
    }
    for (const n of nombres) {
      const datos = readFileSync(path.join(destino, n));
      const real = {
        sha512: createHash('sha512').update(datos).digest('base64'),
        size: datos.length,
      };
      const entrada = entradas.find((x) => nombreDeRuta(x.url) === n);
      if (!huellaCoincide(entrada, real)) abortar(`${n} no coincide con su índice.`);
      otros.push({
        sistema: a.sistema,
        nombre: n,
        ruta: path.join(destino, n),
        sha256: createHash('sha256').update(datos).digest('hex'),
      });
    }
    const previo = indicesUnix.get(a.indice);
    indicesUnix.set(a.indice, previo ? unirIndices(previo, indice) : indice);
  }
  for (const [n, texto] of indicesUnix) writeFileSync(path.join(carpetaUnix, n), texto, 'utf8');
  console.log(`Comprobados: ${otros.map((o) => o.nombre).join(', ')}`);
}

// 5d. Los paquetes de PHP para Linux y macOS que la aplicación descarga tienen que estar publicados.
{
  const { etiqueta, paquetes } = JSON.parse(
    readFileSync(path.join(raiz, 'packages', 'core', 'src', 'catalogo', 'phpUnix.json'), 'utf8'),
  );
  const consulta = ['release', 'view', etiqueta, '--repo', repo, '--json', 'assets'];
  const r = correr('gh', consulta);
  const assets = r.ok ? JSON.parse(r.salida).assets : [];
  const faltan = paquetes.filter(
    (p) => !assets.some((x) => x.name === `php-${p.version}-${p.id}.tar.gz` && x.size === p.bytes),
  );
  if (!paquetes.length || faltan.length) {
    abortar(`faltan los paquetes de PHP en ${etiqueta}: use antes scripts/php-unix.mjs publicar.`);
  }
}

// 6. Firmar (la frase la pide firmar-release.mjs; aquí no se lee ni se imprime).
console.log(
  '\nFirmando los índices de la versión (le pedirá la frase de la clave de publicación)...',
);
const firmado = correr(
  process.execPath,
  [
    path.join(raiz, 'scripts', 'firmar-release.mjs'),
    rutaYml,
    ...[...indicesUnix.keys()].map((n) => path.join(carpetaUnix, n)),
  ],
  {
    heredar: true,
    env: { ...entornoSinClave(process.env), WOLF_CLAVE_PRIVADA: rutaClave },
  },
);
if (!firmado.ok) abortar('no se pudo firmar latest.yml.');
const rutaSig = `${rutaYml}.sig`;
if (!existsSync(rutaSig)) abortar('no se creó latest.yml.sig.');
const firmados = [rutaYml, ...[...indicesUnix.keys()].map((n) => path.join(carpetaUnix, n))];
if (
  firmados.some(
    (y) =>
      !existsSync(`${y}.sig`) ||
      !firmaCoincide(readFileSync(y), readFileSync(`${y}.sig`, 'utf8'), clavePublica),
  )
) {
  abortar(
    'la firma NO corresponde a la clave pública embebida en la app: la clave privada usada no es la de ' +
      'CLAVE_PUBLICA_RELEASES. Las apps rechazarían esta release.',
  );
}
origenes.set('latest.yml.sig', rutaSig);
console.log('Firma comprobada con la clave pública embebida.');

// 7. Carpeta temporal con los nombres finales + notas.
const temporal = mkdtempSync(path.join(tmpdir(), 'wolfcore-release-'));
const archivos = [];
for (const a of plan) {
  const destino = path.join(temporal, a.remoto);
  copyFileSync(origenes.get(a.remoto), destino);
  archivos.push(destino);
}
for (const ruta of [
  ...otros.map((o) => o.ruta),
  ...firmados.slice(1).flatMap((y) => [y, `${y}.sig`]),
]) {
  const destino = path.join(temporal, path.basename(ruta));
  copyFileSync(ruta, destino);
  archivos.push(destino);
}
rmSync(carpetaUnix, { recursive: true, force: true });
const nombreInstalador = plan[0].remoto;
const sha256 = createHash('sha256')
  .update(readFileSync(path.join(temporal, nombreInstalador)))
  .digest('hex');
const archivoNotas = path.join(temporal, 'notas.md');
const cambios = seccionDeVersion(readFileSync(path.join(raiz, 'CHANGELOG.md'), 'utf8'), version);
if (cambios === null)
  abortar(`CHANGELOG.md no tiene la sección «## [${version}]»: escríbala antes de publicar.`);
writeFileSync(
  archivoNotas,
  armarNotas({ version, nombreInstalador, sha256, cambios, otros }),
  'utf8',
);

const ordenGh = argumentosGh({ repo, version, archivoNotas, archivos, producto });
const reemplazo = argumentosReemplazo({ repo, version, archivoNotas, archivos, producto });
const mostrar = (o) => `gh ${o.map((x) => (/\s/.test(x) ? `"${x}"` : x)).join(' ')}`;
console.log('\nArchivos de la release:');
for (const f of archivos) console.log(`  - ${path.basename(f)}`);
console.log(`\nSHA-256 del instalador: ${sha256}`);
console.log(
  reemplazar
    ? `\nÓrdenes que se ejecutarían:\n  ${mostrar(reemplazo.subir)}\n  ${mostrar(reemplazo.notas)}`
    : `\nOrden que se ejecutaría:\n  ${mostrar(ordenGh)}`,
);

if (simular) {
  console.log('\nSimulación terminada: no se subió nada.');
  if (limpiar) {
    rmSync(temporal, { recursive: true, force: true });
    console.log('Carpeta temporal borrada (--limpiar).');
  } else {
    console.log(
      `Archivos listos en la carpeta temporal ${temporal}\n` +
        'Ya no hacen falta: puede borrarla, o use --simular --limpiar para que se borre sola.',
    );
  }
  process.exit(0);
}

// 8. Confirmación escrita y subida.
const esperado = confirmacionEsperada(version, repo, reemplazar);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const respuesta = await rl.question(`\nPara subir, escriba exactamente «${esperado}»: `);
rl.close();
if (respuesta.trim() !== esperado) {
  rmSync(temporal, { recursive: true, force: true });
  abortar('la confirmación no coincide; no se subió nada.');
}
if (reemplazar) {
  const subida = correr('gh', reemplazo.subir, { heredar: true });
  const notas = subida.ok ? correr('gh', reemplazo.notas, { heredar: true }) : subida;
  rmSync(temporal, { recursive: true, force: true });
  if (!subida.ok) abortar('`gh release upload` falló; revise el mensaje de arriba.');
  if (!notas.ok) abortar('los archivos se subieron, pero `gh release edit` (las notas) falló.');
} else {
  const subida = correr('gh', ordenGh, { heredar: true });
  rmSync(temporal, { recursive: true, force: true });
  if (!subida.ok) abortar('`gh release create` falló; revise el mensaje de arriba.');
}
console.log(`\nListo: https://github.com/${repo}/releases/tag/${etiquetaDe(version)}`);
