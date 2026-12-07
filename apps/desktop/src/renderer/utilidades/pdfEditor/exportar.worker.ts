import * as PDFLib from 'pdf-lib';
import { construirPdf, ErrorEditorPdf, type EntradaExportar } from './exportar';

/**
 * Hilo aparte para armar el PDF con pdf-lib (P7): pdf-lib es síncrono por dentro y un PDF raro
 * puede tardar mucho; así la ventana no se congela y, si pasa el plazo, se termina el hilo.
 * Sin acceso a Node ni a la red; recibe bytes y devuelve bytes.
 */
export type RespuestaExportar =
  | { ok: true; bytes: Uint8Array; avisos: string[]; paginas: number }
  | { ok: false; codigo: string; mensaje: string; datos?: Record<string, string | number> };

const hilo = self as unknown as {
  onmessage: ((e: MessageEvent<EntradaExportar>) => void) | null;
  postMessage: (m: RespuestaExportar, transfer?: Transferable[]) => void;
};

hilo.onmessage = (ev) => {
  void construirPdf(PDFLib, ev.data).then(
    (r) => hilo.postMessage({ ok: true, ...r }, [r.bytes.buffer]),
    (e: unknown) => {
      const err = e instanceof ErrorEditorPdf ? e : null;
      hilo.postMessage({
        ok: false,
        codigo: err?.codigo ?? 'pdfeditor.corrupto',
        mensaje: err?.message ?? 'The PDF could not be built.',
        ...(err?.datos ? { datos: err.datos } : {}),
      });
    },
  );
};
