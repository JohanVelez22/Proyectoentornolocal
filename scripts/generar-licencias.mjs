#!/usr/bin/env node
/**
 * Genera `apps/desktop/src/renderer/assets/licencias.json`: nombre, versión, licencia y dirección
 * de cada dependencia que VIAJA en la app y, de forma recursiva, las suyas: las `dependencies` de la
 * app y del núcleo y las bibliotecas que importa la ventana (van compiladas dentro de ella, por eso
 * están en `devDependencies`: así el instalador no las copia otra vez sueltas), más lo que viaja dentro del instalador sin ser un paquete npm (Electron,
 * Chromium y Node.js). Las herramientas de desarrollo no entran. Lo muestra Ajustes › Acerca de.
 *
 *   node scripts/generar-licencias.mjs            # escribe el archivo
 *   node scripts/generar-licencias.mjs --comprobar   # sale con 1 si está desactualizado
 *
 * Solo lee `package.json` de `node_modules`: no ejecuta nada ni usa la red.
 */
/* global process, console */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DESTINO = path.join(RAIZ, 'apps', 'desktop', 'src', 'renderer', 'assets', 'licencias.json');
/** Paletas de los temas (nombre y repositorio oficial); todas con licencia MIT. */
const PALETAS_TEMAS = [
  ['Dracula', 'https://github.com/dracula/dracula-theme'],
  ['Nord', 'https://github.com/nordtheme/nord'],
  ['Catppuccin', 'https://github.com/catppuccin/palette'],
  ['Solarized', 'https://github.com/altercation/solarized'],
  ['Gruvbox', 'https://github.com/morhetz/gruvbox'],
  ['Tokyo Night', 'https://github.com/enkia/tokyo-night-vscode-theme'],
  ['One Dark / One Light', 'https://github.com/atom/atom/tree/master/packages/one-dark-syntax'],
  ['Ros\u00e9 Pine', 'https://github.com/rose-pine/palette'],
  ['Primer', 'https://github.com/primer/primitives'],
  ['Everforest', 'https://github.com/sainnhe/everforest'],
  ['Kanagawa', 'https://github.com/rebelot/kanagawa.nvim'],
  ['ayu', 'https://github.com/ayu-theme/ayu-colors'],
];
const RAICES = [path.join(RAIZ, 'apps', 'desktop'), path.join(RAIZ, 'packages', 'core')];

const leer = (ruta) => JSON.parse(readFileSync(ruta, 'utf8'));

/** Carpeta de `nombre` visto desde `desde`: sube por los `node_modules`, como hace Node. */
function carpetaDe(nombre, desde) {
  let dir = desde;
  for (;;) {
    const candidata = path.join(dir, 'node_modules', ...nombre.split('/'));
    if (existsSync(path.join(candidata, 'package.json'))) return candidata;
    const padre = path.dirname(dir);
    if (padre === dir) return null;
    dir = padre;
  }
}

function licenciaDe(p) {
  if (typeof p.license === 'string') return p.license;
  if (p.license && typeof p.license.type === 'string') return p.license.type;
  if (Array.isArray(p.licenses)) {
    return p.licenses.map((x) => (typeof x === 'string' ? x : x.type)).join(' OR ');
  }
  return 'Ver el paquete';
}

function direccionDe(p) {
  const repo = typeof p.repository === 'string' ? p.repository : p.repository?.url;
  const limpia = (repo ?? '')
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^github:/, 'https://github.com/')
    .replace(/\.git$/, '');
  const candidata = p.homepage || limpia;
  return /^https:\/\//.test(candidata ?? '') ? candidata : '';
}

/** `devDependencies` de la app que su ventana importa: se reparten compiladas y hay que citarlas. */
export function bibliotecasDeLaVentana() {
  const ventana = path.join(RAICES[0], 'src', 'renderer');
  const codigo = readdirSync(ventana, { recursive: true })
    .filter((f) => /\.(ts|vue|css)$/.test(f))
    .map((f) => readFileSync(path.join(ventana, f), 'utf8'))
    .join('\n');
  const importados = new Set(
    [...codigo.matchAll(/(?:from|import|import\()\s*['"]((?:@[\w.-]+\/)?[\w.-]+)/g)].map(
      (m) => m[1],
    ),
  );
  return Object.keys(leer(path.join(RAICES[0], 'package.json')).devDependencies ?? {}).filter((n) =>
    importados.has(n),
  );
}

export function generar() {
  const vistos = new Map();
  const pendientes = [];
  for (const raiz of RAICES) {
    for (const n of Object.keys(leer(path.join(raiz, 'package.json')).dependencies ?? {})) {
      pendientes.push([n, raiz]);
    }
  }
  for (const n of bibliotecasDeLaVentana()) pendientes.push([n, RAICES[0]]);
  while (pendientes.length > 0) {
    const [nombre, desde] = pendientes.pop();
    if (nombre.startsWith('@pel/')) continue;
    const carpeta = carpetaDe(nombre, desde);
    if (!carpeta) continue; // dependencia opcional de otra plataforma: no está instalada
    const p = leer(path.join(carpeta, 'package.json'));
    const clave = `${p.name}@${p.version}`;
    if (vistos.has(clave)) continue;
    vistos.set(clave, { n: p.name, v: p.version, l: licenciaDe(p), u: direccionDe(p) });
    for (const dep of [
      ...Object.keys(p.dependencies ?? {}),
      ...Object.keys(p.optionalDependencies ?? {}),
    ]) {
      pendientes.push([dep, carpeta]);
    }
  }
  // Lo que va dentro del instalador sin ser un paquete npm de producción.
  const electron = carpetaDe('electron', RAICES[0]);
  const versionElectron = electron ? leer(path.join(electron, 'package.json')).version : '';
  // Los logos de tecnologías se copian de Simple Icons (dependencia de desarrollo) a la ventana.
  const simpleIcons = carpetaDe('simple-icons', RAICES[0]);
  const versionSimpleIcons = simpleIcons
    ? leer(path.join(simpleIcons, 'package.json')).version
    : '';
  const propios = [
    { n: 'Electron', v: versionElectron, l: 'MIT', u: 'https://www.electronjs.org' },
    { n: 'Chromium', v: '', l: 'BSD-3-Clause', u: 'https://www.chromium.org' },
    { n: 'Node.js', v: '', l: 'MIT', u: 'https://nodejs.org' },
    { n: 'Simple Icons', v: versionSimpleIcons, l: 'CC0-1.0', u: 'https://simpleicons.org' },
    // Logos de logosExtra.ts: el símbolo de OpenAI (Simple Icons 15.22.0, CC0) y el retrato de Hermes Agent.
    {
      n: 'Simple Icons (símbolo de OpenAI)',
      v: '15.22.0',
      l: 'CC0-1.0',
      u: 'https://simpleicons.org',
    },
    {
      n: 'Hermes Agent (retrato del logo, Nous Research)',
      v: '',
      l: 'MIT',
      u: 'https://github.com/NousResearch/hermes-agent',
    },
    // Paletas de color de los temas de la interfaz (renderer/temas.ts, ORIGENES): solo colores.
    ...PALETAS_TEMAS.map(([n, u]) => ({ n: `Paleta ${n}`, v: '', l: 'MIT', u })),
  ];
  const lista = [...propios, ...[...vistos.values()].sort((a, b) => a.n.localeCompare(b.n, 'en'))];
  return `${JSON.stringify(lista, null, 2)}\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const texto = generar();
  if (process.argv.includes('--comprobar')) {
    const actual = existsSync(DESTINO) ? readFileSync(DESTINO, 'utf8') : '';
    if (actual !== texto) {
      console.error(
        'licencias.json está desactualizado: corra «node scripts/generar-licencias.mjs».',
      );
      process.exit(1);
    }
    console.log('licencias.json al día.');
  } else {
    writeFileSync(DESTINO, texto, 'utf8');
    console.log(`Escrito ${path.relative(RAIZ, DESTINO)} (${JSON.parse(texto).length} entradas).`);
  }
}
