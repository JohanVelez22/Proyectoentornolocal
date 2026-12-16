import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { cargarPdfjs } from '../src/conversor/operaciones';

/**
 * QA general: dentro del `utilityProcess` de Electron pdf.js no se reconoce como Node y no pone
 * solo su `workerSrc`: sin él, ningún PDF se leía en la aplicación (el Chat decía «dañado»).
 */
describe('cargarPdfjs', () => {
  const req = createRequire(import.meta.url);
  const ruta = pathToFileURL(
    path.join(path.dirname(req.resolve('pdfjs-dist/package.json')), 'legacy', 'build', 'pdf.mjs'),
  ).href;

  it('deja puesto el worker junto a pdf.mjs', async () => {
    const pdfjs = await cargarPdfjs(ruta);
    // Como en el utilityProcess: pdf.js no puso nada.
    pdfjs.GlobalWorkerOptions.workerSrc = '';
    await cargarPdfjs(ruta);
    expect(pdfjs.GlobalWorkerOptions.workerSrc).toBe(ruta.replace(/pdf\.mjs$/, 'pdf.worker.mjs'));
  });

  it('respeta un worker ya elegido', async () => {
    const pdfjs = await cargarPdfjs(ruta);
    pdfjs.GlobalWorkerOptions.workerSrc = 'file:///otro/pdf.worker.mjs';
    await cargarPdfjs(ruta);
    expect(pdfjs.GlobalWorkerOptions.workerSrc).toBe('file:///otro/pdf.worker.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = ruta.replace(/pdf\.mjs$/, 'pdf.worker.mjs');
  });
});
