import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { cargarPdf, type ModuloPdfJs } from '../src/renderer/utilidades/pdfEditor/carga';

// Un PDF con restricciones (contraseña de propietario) y sin contraseña para abrirlo: pdf.js lo
// abre sin preguntar, pero después no se puede guardar. Antes se dejaba editar y todo el trabajo se
// perdía al guardar; ahora se dice al abrirlo.
const req = createRequire(import.meta.url);
async function pdfjs(): Promise<ModuloPdfJs> {
  const base = path.dirname(req.resolve('pdfjs-dist/package.json'));
  const m = (await import(
    pathToFileURL(path.join(base, 'legacy/build/pdf.mjs')).href
  )) as unknown as ModuloPdfJs & { GlobalWorkerOptions: { workerSrc: string } };
  m.GlobalWorkerOptions.workerSrc = pathToFileURL(
    path.join(base, 'legacy/build/pdf.worker.mjs'),
  ).href;
  return m;
}

const RELLENO = Buffer.from(
  '28bf4e5e4e758a4164004e56fffa01082e2e00b6d0683e802f0ca9fe6453697a',
  'hex',
);
function rc4(clave: Buffer, datos: Buffer): Buffer {
  const s = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 0, j = 0; i < 256; i++) {
    j = (j + s[i]! + clave[i % clave.length]!) & 255;
    [s[i], s[j]] = [s[j]!, s[i]!];
  }
  const sal = Buffer.alloc(datos.length);
  for (let n = 0, i = 0, j = 0; n < datos.length; n++) {
    i = (i + 1) & 255;
    j = (j + s[i]!) & 255;
    [s[i], s[j]] = [s[j]!, s[i]!];
    sal[n] = datos[n]! ^ s[(s[i]! + s[j]!) & 255]!;
  }
  return sal;
}
const md5 = (...partes: Buffer[]): Buffer => {
  const h = createHash('md5');
  for (const p of partes) h.update(p);
  return h.digest();
};

/** PDF con cifrado estándar (RC4 de 40 bits), contraseña de propietario y la de abrir vacía. */
function pdfSoloPropietario(): Uint8Array {
  const id = Buffer.alloc(16, 0xaa);
  const permisos = Buffer.alloc(4);
  permisos.writeInt32LE(-44);
  const o = rc4(
    md5(Buffer.concat([Buffer.from('dueno'), RELLENO]).subarray(0, 32)).subarray(0, 5),
    RELLENO,
  );
  const clave = md5(RELLENO, o, permisos, id).subarray(0, 5);
  const u = rc4(clave, RELLENO);
  return new TextEncoder().encode(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj
4 0 obj<</Filter/Standard/V 1/R 2/O<${o.toString('hex')}>/U<${u.toString('hex')}>/P -44>>endobj
trailer<</Root 1 0 R/Size 5/Encrypt 4 0 R/ID[<${id.toString('hex')}><${id.toString('hex')}>]>>
%%EOF
`);
}

describe('Editor de PDF: PDF con restricciones', { timeout: 30_000 }, () => {
  it('un PDF protegido que se abre sin contraseña se rechaza al abrirlo, no al guardar', async () => {
    const m = await pdfjs();
    await expect(cargarPdf(m, pdfSoloPropietario(), { maxPaginas: 10 })).rejects.toMatchObject({
      codigo: 'pdfeditor.cifrado',
    });
  });
});
