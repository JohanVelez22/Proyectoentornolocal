/* global process, console, window */
// Capturas de los ARREGLOS 1.0.2 → 1.0.3 (docs/novedades-1.0.3/capturas/*.png), en claro y oscuro.
// Reutiliza el arnés del README: sirve `apps/desktop/out/renderer` y lo abre en Edge sin cabeza con
// un `window.entorno` SIMULADO (datos ficticios). No abre la app instalada ni toca nada del equipo.
//
// Uso (con la interfaz construida: `npm run build -w @pel/desktop`):
//   node scripts/capturas-readme/novedades-1.0.3.mjs [--alto=900] [--descubrir] [solo-esta-captura ...]
//   --descubrir: imprime, por captura, las llamadas al puente que se quedaron sin datos de prueba.
import { createRequire } from 'node:module';
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATOS } from './datos-demo.mjs';
import { instalarPuente } from './puente-demo.mjs';
import { guardarPngOptimizado } from './optimizar-png.mjs';
import { NOVEDADES } from './novedades-1.0.3-secuencia.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_REPO = path.resolve(AQUI, '..', '..');
const RENDERER = path.join(RAIZ_REPO, 'apps', 'desktop', 'out', 'renderer');
const SALIDA = path.join(RAIZ_REPO, 'docs', 'novedades-1.0.3', 'capturas');
const EDGE = process.env.EDGE_EXE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const args = process.argv.slice(2);
const ALTO = Number((args.find((a) => a.startsWith('--alto=')) ?? '--alto=900').slice(7));
const ANCHO = Number((args.find((a) => a.startsWith('--ancho=')) ?? '--ancho=1440').slice(8));
const DESCUBRIR = args.includes('--descubrir');
const solo = args.filter((a) => !a.startsWith('--'));

const require = createRequire(path.join(RAIZ_REPO, 'apps', 'desktop', 'package.json'));
const { chromium } = require('playwright-core');

const preload = readFileSync(
  path.join(RAIZ_REPO, 'apps', 'desktop', 'src', 'preload', 'index.ts'),
  'utf8',
);
const ESPACIOS = [...preload.matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]);

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
};
const servidor = http
  .createServer((q, r) => {
    let p = decodeURIComponent((q.url ?? '/').split('?')[0]);
    if (p === '/') p = '/index.html';
    const f = path.join(RENDERER, p);
    if (!f.startsWith(RENDERER) || !existsSync(f) || statSync(f).isDirectory()) {
      r.statusCode = 404;
      return r.end();
    }
    r.setHeader('content-type', MIME[path.extname(f)] ?? 'application/octet-stream');
    r.end(readFileSync(f));
  })
  .listen(0, '127.0.0.1');
await new Promise((r) => servidor.once('listening', r));
const puerto = servidor.address().port;

mkdirSync(SALIDA, { recursive: true });
const navegador = await chromium.launch({ executablePath: EDGE, headless: true });
let fallos = 0;
try {
  for (const c of NOVEDADES) {
    if (solo.length && !solo.includes(c.archivo)) continue;
    const ctx = await navegador.newContext({
      viewport: { width: ANCHO, height: ALTO },
      deviceScaleFactor: 1,
      colorScheme: c.claro ? 'light' : 'dark',
      locale: 'es-ES',
    });
    const datos = { ...DATOS, ...(c.datos ?? {}) };
    await ctx.addInitScript(instalarPuente, { datos, espacios: ESPACIOS, registrar: DESCUBRIR });
    const pag = await ctx.newPage();
    const errores = [];
    pag.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
    if (process.env.CONSOLA)
      pag.on('console', (m) => {
        if (m.type() === 'error' || m.type() === 'warning')
          console.log(`  [${m.type()}] ${c.archivo}: ${m.text().slice(0, 220)}`);
      });
    await pag.goto(`http://127.0.0.1:${puerto}/index.html#${c.ruta}`, { waitUntil: 'load' });
    await pag.waitForSelector('#app > *', { timeout: 20000 });
    await pag.waitForTimeout(1200);
    try {
      if (c.antes) await c.antes(pag);
    } catch (e) {
      console.log(`  ! ${c.archivo}: antes() falló: ${String(e).slice(0, 160)}`);
      fallos++;
    }
    await pag.waitForTimeout(700);
    if (errores.length) console.log(`  ${c.archivo} errores:`, errores.join(' | '));
    if (DESCUBRIR) {
      const faltan = await pag.evaluate(() => [...(window.__sinDatos ?? [])]);
      if (faltan.length) console.log(`  ${c.archivo} SIN DATOS:`, faltan.join(', '));
    }
    const png = await pag.screenshot({ type: 'png', fullPage: false });
    const destino = path.join(SALIDA, `${c.archivo}.png`);
    const kb = guardarPngOptimizado(png, destino, require);
    console.log(`${c.archivo}.png ${kb} KB`);
    await ctx.close();
  }
} finally {
  await navegador.close();
  servidor.close();
}
if (fallos) process.exitCode = 1;
