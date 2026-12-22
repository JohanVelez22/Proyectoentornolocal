// Graba escenas.html fotograma a fotograma (30 por segundo, 1920×1080) y los pasa a ffmpeg.
// Uso: node grabar.mjs <salida.mp4>
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const salida = process.argv[2] ?? 'video.mp4';
const pagina = process.argv[3] ?? 'escenas.html';
const [ANCHO, ALTO] = [Number(process.argv[4] ?? 1920), Number(process.argv[5] ?? 1080)];

const nav = await chromium.launch({ args: ['--force-color-profile=srgb', '--disable-lcd-text'] });
const p = await nav.newPage({ viewport: { width: ANCHO, height: ALTO }, deviceScaleFactor: 1 });
await p.goto(pathToFileURL(path.join(AQUI, pagina)).href);
await p.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.decode()));
});
const total = await p.evaluate(() => window.TOTAL);
const n = Math.ceil(total * FPS);
console.log(`${n} fotogramas (${total.toFixed(1)} s)`);

const ff = spawn('ffmpeg', [
  '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', salida,
], { stdio: ['pipe', 'inherit', 'inherit'] });

for (let i = 0; i < n; i++) {
  await p.evaluate((t) => window.render(t), i / FPS);
  const img = await p.screenshot({ type: 'png' });
  if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(`fotograma ${i}/${n}`);
}
ff.stdin.end();
await new Promise((r, m) => ff.on('close', (c) => (c === 0 ? r() : m(new Error('ffmpeg ' + c)))));
await nav.close();
