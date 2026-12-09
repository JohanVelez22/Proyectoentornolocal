/* global process, console, window */
// Regenera las capturas del README (docs/capturas/*.png).
//
// Uso (desde la raíz del repo, con la interfaz ya construida: `npm run build -w @pel/desktop`):
//   node scripts/capturas-readme/capturar.mjs [--descubrir] [solo-esta-captura ...]
//
// Sirve `apps/desktop/out/renderer` por HTTP local y lo abre en un Edge sin cabeza con
// playwright-core (ya instalado). El puente `window.entorno` es simulado y solo devuelve los datos
// ficticios de `datos-demo.mjs`: no se abre la aplicación instalada ni se toca nada del equipo.
// `--descubrir` lista, por captura, las llamadas del puente que no tienen datos de prueba.
import { createRequire } from 'node:module';
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATOS } from './datos-demo.mjs';
import { CAPTURAS } from './secuencia.mjs';
import { instalarPuente } from './puente-demo.mjs';
import { guardarPngOptimizado } from './optimizar-png.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_REPO = path.resolve(AQUI, '..', '..');
const RENDERER = path.join(RAIZ_REPO, 'apps', 'desktop', 'out', 'renderer');
const SALIDA = path.join(RAIZ_REPO, 'docs', 'capturas');
const EDGE = process.env.EDGE_EXE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const args = process.argv.slice(2);
const descubrir = args.includes('--descubrir');
const ALTO = Number((args.find((a) => a.startsWith('--alto=')) ?? '--alto=900').slice(7));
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
try {
  for (const c of CAPTURAS) {
    if (solo.length && !solo.includes(c.archivo)) continue;
    const ctx = await navegador.newContext({
      viewport: { width: 1440, height: ALTO },
      deviceScaleFactor: 1,
      colorScheme: c.claro ? 'light' : 'dark',
      locale: 'es-ES',
    });
    const datos = { ...DATOS, ...(c.datos ?? {}) };
    await ctx.addInitScript(instalarPuente, { datos, espacios: ESPACIOS, registrar: descubrir });
    const pag = await ctx.newPage();
    const errores = [];
    pag.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
    await pag.goto(`http://127.0.0.1:${puerto}/index.html#${c.ruta}`, { waitUntil: 'load' });
    await pag.waitForSelector('#app > *', { timeout: 20000 });
    await pag.waitForTimeout(1200);
    if (c.antes) await c.antes(pag);
    await pag.waitForTimeout(800);
    if (descubrir) {
      console.log(c.archivo, JSON.stringify(await pag.evaluate(() => [...window.__sinDatos])));
    }
    if (errores.length) console.log('  errores:', errores.join(' | '));
    // Con `--alto=2000` se ve más pantalla (para revisar qué queda fuera de los 1440x900).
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
