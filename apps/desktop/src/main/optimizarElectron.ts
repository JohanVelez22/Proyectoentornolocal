/**
 * Optimizar Windows, parte de escritorio (ronda 1.0.2): confirmación NATIVA en el proceso principal,
 * al margen del renderer. El núcleo no aplica NADA sin este «sí» nativo (falla cerrado si no está).
 * El diálogo LISTA todos los ajustes que se van a aplicar (por su etiqueta) y avisa si alguno pide
 * administrador. El renderer solo manda IDs; las etiquetas salen de los textos del proceso principal.
 */
import { BrowserWindow, dialog } from 'electron';

import type { DatosConfirmarOptimizar, Nucleo } from '@pel/core';

import type { TextosMain } from './textos';

/** Mapa ID de ajuste → clave de texto (plana) para listar en el diálogo nativo. */
const ETIQUETAS: Record<string, keyof TextosMain> = {
  'priv-advertising-id': 'optAjPublicidad',
  'priv-tailored': 'optAjExperiencias',
  'priv-start-track': 'optAjRegistroApps',
  'priv-contenido-sugerido': 'optAjContenido',
  'ui-transparencia': 'optAjTransparencia',
  'ui-animaciones': 'optAjAnimaciones',
  'svc-xbox': 'optAjXbox',
  'svc-mapas': 'optAjMapas',
  'energia-alto-rendimiento': 'optAjEnergia',
};

export function prepararOptimizar(
  nucleo: Nucleo,
  dialogo: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  nucleo.optimizacion.fijarConfirmador(async (d: DatosConfirmarOptimizar) => {
    const t = dialogo.textos();
    const lista = d.ids
      .map((id) => {
        const clave = ETIQUETAS[id];
        return `• ${clave ? t[clave] : id}`;
      })
      .join('\n');
    const admin = d.adminIds.length > 0 ? `\n\n${t.optConfirmarAdmin}` : '';
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: t.optConfirmarTitulo,
      message: t.optConfirmarTitulo,
      detail: `${t.optConfirmarMensaje}\n\n${lista}${admin}`,
      buttons: [t.optConfirmarPermitir, t.cancelar],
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
