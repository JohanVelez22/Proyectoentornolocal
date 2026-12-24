import { createWriteStream } from 'node:fs';
import { chmod, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import yauzl from 'yauzl';
import { ErrorWolf } from '../errores';

/** true si algún tramo de la ruta termina en ".asar" (sin distinguir mayúsculas). */
function esAsar(nombre: string): boolean {
  return nombre.split('/').some((tramo) => /\.asar$/i.test(tramo));
}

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
  await mkdir(raiz, { recursive: true });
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
          // Dentro de Electron, `fs` trata cualquier ruta con un tramo "*.asar" como un paquete y
          // escribirla falla ("Invalid package"). pgAdmin 4 (en el zip de PostgreSQL) trae varios,
          // así que para esas entradas se desactiva esa intercepción con `process.noAsar` solo
          // durante la escritura y se restaura en el `finally` (el zip-slip ya se comprobó arriba).
          const proc = process as { noAsar?: boolean };
          const asar = esAsar(nombre);
          const noAsarPrevio = proc.noAsar;
          if (asar) proc.noAsar = true;
          try {
            if (nombre.endsWith('/')) {
              await mkdir(final, { recursive: true });
            } else {
              await mkdir(path.dirname(final), { recursive: true });
              const lectura = await new Promise<NodeJS.ReadableStream>((res, rej) => {
                zip.openReadStream(entrada, (e, s) =>
                  e || !s ? rej(e ?? new Error('No se pudo leer la entrada')) : res(s),
                );
              });
              await pipeline(lectura, createWriteStream(final));
              // Unix: el permiso de ejecución viene en el zip y la escritura no lo conserva.
              if (path.sep === '/' && ((entrada.externalFileAttributes >>> 16) & 0o111) !== 0)
                await chmod(final, 0o755);
            }
          } finally {
            if (asar) proc.noAsar = noAsarPrevio;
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
