import { ErrorEditorPdf, type EntradaExportar, type SalidaExportar } from './exportar';
import type { RespuestaExportar } from './exportar.worker';

/**
 * Arma el PDF en un hilo aparte con plazo (`pdfeditor.plazo` si se pasa; el hilo se termina).
 * `crear` permite a las pruebas poner un hilo falso.
 */
export function exportarEnHilo(
  entrada: EntradaExportar,
  plazoMs: number,
  crear: () => Worker = () =>
    new Worker(new URL('./exportar.worker.ts', import.meta.url), { type: 'module' }),
): Promise<SalidaExportar> {
  return new Promise((resolver, rechazar) => {
    const w = crear();
    const fin = (): void => {
      clearTimeout(reloj);
      w.terminate();
    };
    const reloj = setTimeout(() => {
      fin();
      rechazar(new ErrorEditorPdf('pdfeditor.plazo', 'Building the PDF took too long.'));
    }, plazoMs);
    w.onmessage = (ev: MessageEvent<RespuestaExportar>) => {
      fin();
      const r = ev.data;
      if (r.ok) {
        resolver({
          bytes: r.bytes,
          avisos: r.avisos as SalidaExportar['avisos'],
          paginas: r.paginas,
        });
      } else {
        rechazar(new ErrorEditorPdf(r.codigo, r.mensaje, r.datos));
      }
    };
    w.onerror = () => {
      fin();
      rechazar(new ErrorEditorPdf('pdfeditor.corrupto', 'The PDF could not be built.'));
    };
    // Los bytes se COPIAN (no se transfieren): la ventana conserva los suyos para pdf.js.
    w.postMessage(entrada);
  });
}
