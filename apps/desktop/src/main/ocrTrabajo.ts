import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { RespuestaOcr, TrabajoOcr } from '../../../../packages/core/src/herramientas/ocr';
import { MODOS_OCR, type CodigoOcr } from '../../../../packages/core/src/herramientas/ocrTexto';
import { leerCodigos, type ModuloZxing } from './ocrCodigos';
import { CONFIG_SIN_DICCIONARIO, leerConPasadas, LISTA_BLANCA_CODIGO } from './ocrMotor';

/**
 * Entrada del proceso aparte de la imagen a texto (`utilityProcess`, G2d): recibe UN trabajo del
 * proceso principal (la imagen —y su versión preprocesada—, y los datos de idioma ya están en una
 * carpeta temporal propia), lee el texto con Tesseract.js (WASM) según el modo, los códigos QR y de
 * barras con zxing-wasm, y contesta. Sin red: la carpeta de datos es siempre local (si faltara,
 * Tesseract.js bajaría el idioma de un CDN, así que aquí se exige antes), la caché está apagada y
 * el WASM de zxing se le da en bytes (si no, lo pediría a un CDN). Cancelar es matar este proceso
 * (lo hace el supervisor).
 *
 * Tesseract.js lanza su propio hilo de trabajo desde un archivo real: dentro del .asar eso no
 * funciona, así que `tesseract.js`, `zxing-wasm` y sus dependencias van en `asarUnpack` y se usa la
 * ruta `app.asar.unpacked` (lo vigila `test/empaquetado.test.ts`).
 */
const puerto = process.parentPort;

const cargar = typeof require === 'function' ? require : createRequire(import.meta.url);
const desempaquetada = (ruta: string): string => ruta.replace(/\.asar(?=[\\/])/, '.asar.unpacked');

async function codigosDe(archivo: string): Promise<CodigoOcr[]> {
  try {
    const z = cargar(desempaquetada(cargar.resolve('zxing-wasm/reader'))) as ModuloZxing;
    const wasm = await readFile(
      desempaquetada(cargar.resolve('zxing-wasm/reader/zxing_reader.wasm')),
    );
    return await leerCodigos(z, wasm, await readFile(archivo));
  } catch {
    // Sin lector de códigos se sigue con el texto.
    return [];
  }
}

async function leer(t: TrabajoOcr): Promise<RespuestaOcr> {
  if (
    typeof t.archivoImagen !== 'string' ||
    typeof t.carpetaDatos !== 'string' ||
    t.carpetaDatos === '' ||
    !Array.isArray(t.idiomas) ||
    t.idiomas.length === 0
  ) {
    return { ok: false, error: 'trabajo no válido' };
  }
  const modo = t.modo !== undefined && MODOS_OCR.includes(t.modo) ? t.modo : 'texto';
  const modulo = (await import('tesseract.js')) as unknown as {
    createWorker?: typeof import('tesseract.js').createWorker;
    default?: { createWorker: typeof import('tesseract.js').createWorker };
  };
  const createWorker = modulo.createWorker ?? modulo.default?.createWorker;
  if (!createWorker) return { ok: false, error: 'tesseract.js no está disponible' };
  const worker = await createWorker(
    t.idiomas,
    1,
    {
      langPath: t.carpetaDatos,
      gzip: true,
      cacheMethod: 'none',
      workerPath: desempaquetada(cargar.resolve('tesseract.js/src/worker-script/node/index.js')),
      logger: () => undefined,
    },
    // Código / serial: sin diccionario, para que no «corrija» XK7Q a una palabra.
    modo === 'codigo' ? { ...CONFIG_SIN_DICCIONARIO } : undefined,
  );
  try {
    const l = await leerConPasadas(
      worker as unknown as Parameters<typeof leerConPasadas>[0],
      {
        original: t.archivoImagen,
        ...(typeof t.archivoProcesada === 'string' ? { procesada: t.archivoProcesada } : {}),
        ...(typeof t.archivoGris === 'string' ? { gris: t.archivoGris } : {}),
      },
      modo,
      typeof t.listaBlanca === 'string' && t.listaBlanca !== ''
        ? t.listaBlanca
        : LISTA_BLANCA_CODIGO,
    );
    const codigos = t.codigos === false ? [] : await codigosDe(t.archivoImagen);
    return {
      ok: true,
      texto: l.texto,
      confianza: l.confianza,
      palabras: l.palabras,
      codigos,
      pasada: `${l.pasada.variante} ${l.pasada.psm}`,
    };
  } finally {
    await worker.terminate().catch(() => undefined);
  }
}

puerto.once('message', (e) => {
  void leer(e.data as TrabajoOcr)
    .catch((err: unknown): RespuestaOcr => ({ ok: false, error: String(err).slice(0, 200) }))
    .then((r) => {
      puerto.postMessage(r);
    });
});
