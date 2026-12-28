/**
 * Gestor de «Programas de inicio» (Optimizar Windows, Bloque D), parte de escritorio: confirmación
 * NATIVA en el proceso principal, al margen del renderer. El núcleo NO escribe nada sin este «sí»
 * nativo (falla cerrado si no está). El diálogo LISTA los nombres que resuelve el núcleo contra la
 * enumeración viva (no texto del renderer) y avisa si alguno es un controlador OEM.
 */
import { BrowserWindow, dialog } from 'electron';

import type { DatosConfirmarInicio, Nucleo } from '@pel/core';

import type { TextosMain } from './textos';

export function prepararInicio(
  nucleo: Nucleo,
  dialogo: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  nucleo.inicio.fijarConfirmador(async (d: DatosConfirmarInicio) => {
    const t = dialogo.textos();
    const titulo =
      d.accion === 'deshacer'
        ? t.inicioDeshacerTitulo
        : d.accion === 'habilitar'
          ? t.inicioHabilitarTitulo
          : t.inicioDeshabilitarTitulo;
    const mensaje =
      d.accion === 'deshacer'
        ? t.inicioDeshacerMensaje
        : d.accion === 'habilitar'
          ? t.inicioHabilitarMensaje
          : t.inicioDeshabilitarMensaje;
    const permitir =
      d.accion === 'deshacer'
        ? t.inicioPermitirDeshacer
        : d.accion === 'habilitar'
          ? t.inicioPermitirHabilitar
          : t.inicioPermitirDeshabilitar;
    const lista = d.nombres.map((n) => `• ${n}`).join('\n');
    // Solo al deshabilitar o deshacer tiene sentido avisar del controlador (al habilitar no afecta).
    const oem = d.hayOem && d.accion !== 'habilitar' ? `\n\n${t.inicioOemAviso}` : '';
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: titulo,
      message: titulo,
      detail: `${mensaje}\n\n${lista}${oem}`,
      buttons: [permitir, t.cancelar],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    };
    const win = dialogo.ventana();
    const r = win
      ? await dialog.showMessageBox(win, opciones)
      : await dialog.showMessageBox(opciones);
    return r.response === 0;
  });
}
