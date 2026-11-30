#!/usr/bin/env node
/**
 * Publica una versión de WolfCore Dev en el repositorio PÚBLICO de instaladores (lo ejecuta el
 * USUARIO desde su PC; no hay tokens en GitHub Actions ni en el repositorio).
 *
 *   $env:WOLF_CLAVE_PRIVADA = 'C:\Claves\wolfcore\wolfcore-publicacion.key.pem'
 *   node scripts/publicar-release.mjs --simular     # hace todo menos subir (--limpiar borra la carpeta temporal)
 *   node scripts/publicar-release.mjs               # y luego sube
 *
 * Pasos: comprueba árbol limpio, versión, clave pública embebida, `gh` y su sesión; compila el
 * instalador de Windows (`npm run dist:win`); firma `latest.yml` con `firmar-release.mjs` (la frase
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
  argumentosGh,
  armarNotas,
  clavePublicaEmbebida,
  confirmacionEsperada,
  entornoSinClave,
  entradasDeYml,
  etiquetaDe,
  firmaCoincide,
  huellaCoincide,
  instaladoresABorrar,
  listaArchivos,
  nombreDeRuta,
  repoDePublish,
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
  const r = spawnSync(programa, args, {
    cwd: raiz,
    encoding: 'utf8',
    stdio: heredar ? 'inherit' : 'pipe',
    // Por omisión SIN la clave privada: solo `firmar-release.mjs` la recibe (se le pasa aparte).
    env: env ?? entornoSinClave(process.env),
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
for (const a of args) {
  if (a !== '--simular' && a !== '--limpiar') {
    abortar(`argumento desconocido «${a}». Existen --simular y --limpiar.`);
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
if (existente.ok) {
  abortar(
    `la release ${etiquetaDe(version)} ya existe en ${repo}. Suba la versión en apps/desktop/package.json.`,
  );
}
if (!/not found/i.test(existente.salida)) {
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

// 6. Firmar (la frase la pide firmar-release.mjs; aquí no se lee ni se imprime).
console.log('\nFirmando latest.yml (le pedirá la frase de la clave de publicación)...');
const firmado = correr(
  process.execPath,
  [path.join(raiz, 'scripts', 'firmar-release.mjs'), rutaYml],
  {
    heredar: true,
    env: { ...entornoSinClave(process.env), WOLF_CLAVE_PRIVADA: rutaClave },
  },
);
if (!firmado.ok) abortar('no se pudo firmar latest.yml.');
const rutaSig = `${rutaYml}.sig`;
if (!existsSync(rutaSig)) abortar('no se creó latest.yml.sig.');
if (!firmaCoincide(readFileSync(rutaYml), readFileSync(rutaSig, 'utf8'), clavePublica)) {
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
const nombreInstalador = plan[0].remoto;
const sha256 = createHash('sha256')
  .update(readFileSync(path.join(temporal, nombreInstalador)))
  .digest('hex');
const archivoNotas = path.join(temporal, 'notas.md');
const cambios = seccionDeVersion(readFileSync(path.join(raiz, 'CHANGELOG.md'), 'utf8'), version);
if (cambios === null)
  abortar(`CHANGELOG.md no tiene la sección «## [${version}]»: escríbala antes de publicar.`);
writeFileSync(archivoNotas, armarNotas({ version, nombreInstalador, sha256, cambios }), 'utf8');

const ordenGh = argumentosGh({ repo, version, archivoNotas, archivos, producto });
console.log('\nArchivos de la release:');
for (const f of archivos) console.log(`  - ${path.basename(f)}`);
console.log(`\nSHA-256 del instalador: ${sha256}`);
console.log(
  `\nOrden que se ejecutaría:\n  gh ${ordenGh.map((x) => (/\s/.test(x) ? `"${x}"` : x)).join(' ')}`,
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
const esperado = confirmacionEsperada(version, repo);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const respuesta = await rl.question(`\nPara subir, escriba exactamente «${esperado}»: `);
rl.close();
if (respuesta.trim() !== esperado) {
  rmSync(temporal, { recursive: true, force: true });
  abortar('la confirmación no coincide; no se subió nada.');
}
const subida = correr('gh', ordenGh, { heredar: true });
rmSync(temporal, { recursive: true, force: true });
if (!subida.ok) abortar('`gh release create` falló; revise el mensaje de arriba.');
console.log(`\nListo: https://github.com/${repo}/releases/tag/${etiquetaDe(version)}`);
