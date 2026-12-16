import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import type { ModuloPdfJs } from './carga';

/**
 * pdf.js dentro de la ventana (P7): la compilación «legacy» (corre en cualquier Chromium) y su
 * hilo de trabajo como un archivo EMPAQUETADO (`worker-src 'self'`): nada se baja de la red. Se
 * carga la primera vez que se abre el editor (un trozo aparte).
 */
let modulo: Promise<ModuloPdfJs> | null = null;

export function pdfjsModulo(): Promise<ModuloPdfJs> {
  modulo ??= import('pdfjs-dist/legacy/build/pdf.mjs').then((m) => {
    m.GlobalWorkerOptions.workerSrc = workerUrl;
    return m as ModuloPdfJs;
  });
  return modulo;
}
