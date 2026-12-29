/**
 * Desactivar «datos reales» de un sitio (ronda 1.0.2), parte de escritorio: es la ÚNICA puerta que
 * permite luego exponer el sitio (ver packages/core/src/sitios/exposicion.ts), así que la
 * confirmación es NATIVA en el proceso principal, al margen del renderer. Aunque un renderer
 * comprometido llamara a guardar el sitio con `datosReales:false` por el IPC, el núcleo no quita la
 * marca sin este «sí» nativo (falla cerrado si el confirmador no está). El diálogo avisa de que el
 * sitio tiene datos de clientes, con Cancelar por defecto.
 */
import { BrowserWindow, dialog } from 'electron';

import { fijarConfirmadorDatosReales, type DatosDesactivarDatosReales } from '@pel/core';

import type { TextosMain } from './textos';

export function prepararDatosReales(dialogo: {
  textos: () => TextosMain;
  ventana: () => BrowserWindow | null;
}): void {
  fijarConfirmadorDatosReales(async (d: DatosDesactivarDatosReales) => {
    const t = dialogo.textos();
    const win = dialogo.ventana();
    const borrar = d.accion === 'borrar';
    const titulo = borrar ? t.datosRealesBorrarTitulo : t.datosRealesQuitarTitulo;
    const aviso = (borrar ? t.datosRealesBorrarAviso : t.datosRealesQuitarAviso).replace(
      '{nombre}',
      d.nombre,
    );
    const confirmar = borrar ? t.datosRealesBorrar : t.datosRealesQuitar;
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: titulo,
      message: titulo,
      detail: aviso,
      buttons: [confirmar, t.cancelar],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    };
    const r = win
      ? await dialog.showMessageBox(win, opciones)
      : await dialog.showMessageBox(opciones);
    return r.response === 0;
  });
}
