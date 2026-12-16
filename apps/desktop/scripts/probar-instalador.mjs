// Prueba del instalador en un Windows recién creado (el ejecutor de CI): instala de verdad, recorre
// la app instalada con `humo.mjs --exe`, desinstala, y repite actualizando desde la última versión
// pública. Solo corre en CI: en un equipo con WolfCore Dev instalado, lo reemplazaría.
//
// Uso (CI, después de `npm run dist:win`): node scripts/probar-instalador.mjs
import { Buffer } from 'node:buffer';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';

if (process.env.GITHUB_ACTIONS !== 'true' || process.platform !== 'win32') {
  console.error(
    'Solo corre en el CI de Windows: instala y desinstala WolfCore Dev en este equipo.',
  );
  process.exit(2);
}

/** Última versión pública: de ella vienen los usuarios. La huella es la que publica GitHub. */
const ANTERIOR = {
  version: '0.2.3',
  url: 'https://github.com/JohanVelez22/wolfcore-dev/releases/download/v0.2.3/WolfCore-Dev-Setup-0.2.3.exe',
  sha256: '7c0d77348fb8e8f55b0e5d2d385a416d0c62fbff54832d586fb145524ff4a0d0',
};

const DESKTOP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RELEASE = path.join(DESKTOP, 'release');
const { version } = JSON.parse(readFileSync(path.join(DESKTOP, 'package.json'), 'utf8'));
const PLAZO_MS = 5 * 60_000;
const DESINSTALAR = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*';

const exigir = (ok, mensaje) => {
  if (!ok) throw new Error(mensaje);
  console.log(`ok   ${mensaje}`);
};
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function ps(orden) {
  return execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', orden], {
    encoding: 'utf8',
  }).trim();
}

/** Lo que Windows muestra en «Aplicaciones instaladas». */
function instaladas() {
  const json = ps(
    `[Console]::OutputEncoding=[Text.Encoding]::UTF8; ConvertTo-Json -Compress @(Get-ItemProperty '${DESINSTALAR}' -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like 'WolfCore Dev*' } | Select-Object DisplayName, DisplayVersion, UninstallString, InstallLocation)`,
  );
  return json ? [JSON.parse(json)].flat() : [];
}

function instalar(archivo) {
  const r = spawnSync(archivo, ['/S'], { stdio: 'inherit', timeout: PLAZO_MS });
  exigir(r.status === 0, `${path.basename(archivo)} instaló en silencio (código ${r.status})`);
}

/** Comprueba la instalación y devuelve la ruta del ejecutable. */
function comprobarInstalada(v) {
  const apps = instaladas();
  exigir(apps.length === 1, `una sola entrada en «Aplicaciones instaladas» (${apps.length})`);
  exigir(apps[0].DisplayVersion === v, `Windows muestra la versión ${v}`);
  // `"C:\…\Uninstall WolfCore Dev.exe" /currentuser`
  const desinstalador = /^"([^"]+)"/.exec(apps[0].UninstallString)?.[1];
  exigir(Boolean(desinstalador) && existsSync(desinstalador), 'el desinstalador existe');
  const exe = path.join(path.dirname(desinstalador), 'WolfCore Dev.exe');
  exigir(existsSync(exe), `el programa está en ${path.dirname(exe)}`);
  return { exe, desinstalador };
}

function recorrer(exe) {
  const r = spawnSync(process.execPath, [path.join(DESKTOP, 'scripts', 'humo.mjs'), '--exe', exe], {
    cwd: DESKTOP,
    stdio: 'inherit',
    timeout: 2 * PLAZO_MS,
  });
  exigir(r.status === 0, 'la app instalada abre y recorre sus pantallas');
}

async function desinstalar({ exe, desinstalador }) {
  spawnSync(desinstalador, ['/S'], { stdio: 'inherit', timeout: PLAZO_MS });
  // El desinstalador se copia a la carpeta temporal y sigue solo: se espera al resultado.
  for (let i = 0; i < 120 && (existsSync(exe) || instaladas().length > 0); i++) await espera(1000);
  exigir(!existsSync(exe) && instaladas().length === 0, 'al desinstalar no queda el programa');
}

async function descargarAnterior() {
  const r = await fetch(ANTERIOR.url, { signal: AbortSignal.timeout(PLAZO_MS) });
  if (!r.ok) throw new Error(`No se pudo descargar la ${ANTERIOR.version}: HTTP ${r.status}`);
  const bytes = Buffer.from(await r.arrayBuffer());
  const huella = createHash('sha256').update(bytes).digest('hex');
  exigir(huella === ANTERIOR.sha256, `la ${ANTERIOR.version} pública tiene la huella esperada`);
  const archivo = path.join(
    mkdtempSync(path.join(tmpdir(), 'wolfcore-anterior-')),
    path.basename(new URL(ANTERIOR.url).pathname),
  );
  writeFileSync(archivo, bytes);
  return archivo;
}

const nuevo = readdirSync(RELEASE).find((n) => n.endsWith(`${version}.exe`) && /setup/i.test(n));
if (!nuevo) throw new Error(`No hay instalador ${version} en ${RELEASE}: falta npm run dist:win.`);
const instalador = path.join(RELEASE, nuevo);

exigir(instaladas().length === 0, 'el equipo empieza sin WolfCore Dev');
// Los datos de la persona (sitios, bases) viven fuera del programa: nada de esto puede tocarlos.
const datos = path.join(process.env.LOCALAPPDATA, 'WolfCoreDev', 'prueba-instalador');
mkdirSync(datos, { recursive: true });
const marca = path.join(datos, 'no-borrar.txt');
writeFileSync(marca, 'datos de la persona');

console.log('\n== Instalación limpia');
instalar(instalador);
const limpia = comprobarInstalada(version);
recorrer(limpia.exe);
await desinstalar(limpia);
exigir(existsSync(marca), 'los datos de la persona siguen ahí tras desinstalar');

console.log(`\n== Actualización desde la ${ANTERIOR.version}`);
instalar(await descargarAnterior());
comprobarInstalada(ANTERIOR.version);
instalar(instalador);
const actualizada = comprobarInstalada(version);
recorrer(actualizada.exe);
await desinstalar(actualizada);
exigir(existsSync(marca), 'los datos de la persona siguen ahí tras actualizar y desinstalar');

console.log('\nPrueba del instalador correcta.');
