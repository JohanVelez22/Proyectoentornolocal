import type { TextosMain } from './textos';

/** Lo que se le pasa al diálogo nativo (un subconjunto de `MessageBoxOptions`). */
export interface OpcionesDialogoActualizacion {
  type: 'warning';
  title: string;
  message: string;
  buttons: string[];
  defaultId: number;
  cancelId: number;
  noLink: true;
}

export interface DepsConfirmarActualizacion {
  mostrar(o: OpcionesDialogoActualizacion): Promise<{ response: number }>;
  textos(): TextosMain;
}

/**
 * Confirmación NATIVA del proceso principal antes de instalar una actualización: el `true` que
 * manda la ventana no basta (un renderer comprometido podría mandarlo). Por defecto, y al cerrar
 * el diálogo, se cancela. La versión que se muestra solo puede ser `x.y.z`.
 */
export function crearConfirmarActualizacion(
  d: DepsConfirmarActualizacion,
): (version: string) => Promise<boolean> {
  return async (version) => {
    const t = d.textos();
    const limpia = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(version) ? version : '?';
    try {
      const r = await d.mostrar({
        type: 'warning',
        title: t.actTitulo,
        message: t.actMensaje.replace('{version}', limpia),
        buttons: [t.cancelar, t.actInstalar],
        defaultId: 0,
        cancelId: 0,
        noLink: true,
      });
      return r.response === 1;
    } catch {
      return false;
    }
  };
}
