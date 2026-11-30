import { createRequire } from 'node:module';
import type { RespuestaOcr, TrabajoOcr } from '../../../../packages/core/src/herramientas/ocr';

/**
 * Entrada del proceso aparte de la imagen a texto (`utilityProcess`, G2d): recibe UN trabajo del
 * proceso principal (la imagen y los datos de idioma ya están en una carpeta temporal propia),
 * lee el texto con Tesseract.js (WASM) y contesta. Sin red: la carpeta de datos es siempre local
 * (si faltara, Tesseract.js bajaría el idioma de un CDN, así que aquí se exige antes) y la caché
 * está apagada. Cancelar es matar este proceso (lo hace el supervisor).
 *
 * Tesseract.js lanza su propio hilo de trabajo desde un archivo real: dentro del .asar eso no
 * funciona, así que `tesseract.js` y todas sus dependencias van en `asarUnpack` y se usa la ruta
 * `app.asar.unpacked` (lo vigila `test/empaquetado.test.ts`).
 */
const puerto = process.parentPort;

const cargar = typeof require === 'function' ? require : createRequire(import.meta.url);
const desempaquetada = (ruta: string): string => ruta.replace(/\.asar(?=[\\/])/, '.asar.unpacked');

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
  const modulo = (await import('tesseract.js')) as unknown as {
    createWorker?: typeof import('tesseract.js').createWorker;
    default?: { createWorker: typeof import('tesseract.js').createWorker };
  };
  const createWorker = modulo.createWorker ?? modulo.default?.createWorker;
  if (!createWorker) return { ok: false, error: 'tesseract.js no está disponible' };
  const worker = await createWorker(t.idiomas, 1, {
    langPath: t.carpetaDatos,
    gzip: true,
    cacheMethod: 'none',
    workerPath: desempaquetada(cargar.resolve('tesseract.js/src/worker-script/node/index.js')),
    logger: () => undefined,
  });
  try {
    const { data } = await worker.recognize(t.archivoImagen);
    return { ok: true, texto: data.text, confianza: data.confidence };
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
