import { createRequire } from 'node:module';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import yauzl from 'yauzl';
import { ErrorWolf } from '../errores';

/**
 * `original-fs` es el `fs` de Electron SIN la intercepción de paquetes .asar: con él una entrada
 * cuyo nombre lleve un tramo "*.asar" (pgAdmin 4, dentro del zip de PostgreSQL, trae varias) se
 * escribe como bytes normales. Así no hace falta el interruptor global `process.noAsar`, que se
 * quedaba activo durante los `await` del flujo y podía romper cualquier carga perezosa del propio
 * app.asar del proceso principal (por ejemplo al instalar PostgreSQL a la vez). Fuera de Electron
 * (Node, tests) `original-fs` no existe y se usa `node:fs`, que allí no intercepta nada.
 */
interface FsEscritura {
  createWriteStream: typeof import('node:fs').createWriteStream;
  promises: {
    mkdir: typeof import('node:fs/promises').mkdir;
    chmod: typeof import('node:fs/promises').chmod;
  };
}
const requerir = typeof require === 'function' ? require : createRequire(import.meta.url);
function cargarFs(): FsEscritura {
  try {
    return requerir('original-fs') as FsEscritura;
  } catch {
    return requerir('node:fs') as FsEscritura;
  }
}
const fs = cargarFs();

/**
 * Topes de un zip: holgados para que quepan el JDK, el SDK de .NET (decenas de miles de
 * archivos) o MongoDB, y suficientes para cortar una bomba de descompresión.
 */
export const MAX_ENTRADAS_ZIP = 150_000;
export const MAX_BYTES_ZIP = 8 * 1024 * 1024 * 1024;

export interface LimitesZip {
  maxEntradas?: number;
  /** Suma de los tamaños descomprimidos declarados. */
  maxBytes?: number;
}

/**
 * Extrae un zip en `destino`. Usa yauzl 3 directamente: extract-zip 2 (yauzl 2 + fd-slicer)
 * se queda colgado en Node 26 con entradas comprimidas grandes. Rechaza entradas con rutas
 * absolutas o que salen de `destino` (zip-slip).
 */
export async function extraerZip(
  archivo: string,
  destino: string,
  limites: LimitesZip = {},
): Promise<void> {
  const maxEntradas = limites.maxEntradas ?? MAX_ENTRADAS_ZIP;
  const maxBytes = limites.maxBytes ?? MAX_BYTES_ZIP;
  let entradas = 0;
  let bytes = 0;
  const raiz = path.resolve(destino);
  await fs.promises.mkdir(raiz, { recursive: true });
  const zip = await new Promise<yauzl.ZipFile>((resolve, reject) => {
    yauzl.open(archivo, { lazyEntries: true, autoClose: false }, (e, z) =>
      e || !z ? reject(e ?? new Error('No se pudo abrir el zip')) : resolve(z),
    );
  });
  try {
    await new Promise<void>((resolve, reject) => {
      let fallo = false;
      const abortar = (e: unknown): void => {
        if (fallo) return;
        fallo = true;
        reject(e instanceof Error ? e : new Error(String(e)));
      };
      zip.on('error', abortar);
      zip.on('end', () => {
        if (!fallo) resolve();
      });
      zip.on('entry', (entrada: yauzl.Entry) => {
        void (async () => {
          entradas++;
          bytes += entrada.uncompressedSize;
          if (entradas > maxEntradas || bytes > maxBytes) {
            throw new ErrorWolf(
              'instalador.zip_demasiado_grande',
              'El paquete descargado es demasiado grande o trae demasiados archivos',
            );
          }
          const nombre = entrada.fileName.replace(/\\/g, '/');
          if (path.isAbsolute(nombre) || /^[a-zA-Z]:/.test(nombre)) {
            throw new Error(`El zip contiene una ruta absoluta: ${entrada.fileName}`);
          }
          const final = path.resolve(raiz, nombre);
          const rel = path.relative(raiz, final);
          if (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel)) {
            throw new Error(`El zip contiene una ruta fuera del destino: ${entrada.fileName}`);
          }
          // El `fs` de Electron trata cualquier ruta con un tramo "*.asar" como un paquete y
          // escribirla falla ("Invalid package"); `original-fs` (arriba) la escribe como bytes
          // normales, sin tocar ningún interruptor global (el zip-slip ya se comprobó arriba).
          if (nombre.endsWith('/')) {
            await fs.promises.mkdir(final, { recursive: true });
          } else {
            await fs.promises.mkdir(path.dirname(final), { recursive: true });
            const lectura = await new Promise<NodeJS.ReadableStream>((res, rej) => {
              zip.openReadStream(entrada, (e, s) =>
                e || !s ? rej(e ?? new Error('No se pudo leer la entrada')) : res(s),
              );
            });
            await pipeline(lectura, fs.createWriteStream(final));
            // Unix: el permiso de ejecución viene en el zip y la escritura no lo conserva.
            if (path.sep === '/' && ((entrada.externalFileAttributes >>> 16) & 0o111) !== 0)
              await fs.promises.chmod(final, 0o755);
          }
          if (!fallo) zip.readEntry();
        })().catch(abortar);
      });
      zip.readEntry();
    });
  } finally {
    zip.close();
  }
}
