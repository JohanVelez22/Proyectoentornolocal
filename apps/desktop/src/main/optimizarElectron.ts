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
  'priv-background-apps': 'optAjAppsSegundoPlano',
  'priv-lockscreen-ads': 'optAjAnunciosBloqueo',
  'rend-gamedvr': 'optAjGameDvr',
  'com-extensiones': 'optAjExtensiones',
  'svc-xbox': 'optAjXbox',
  'svc-mapas': 'optAjMapas',
  'svc-telemetria': 'optAjTelemetriaSvc',
  'svc-fax': 'optAjFax',
  'svc-sysmain': 'optAjSysmain',
  'energia-alto-rendimiento': 'optAjEnergia',
  'rend-arranque-rapido': 'optAjArranqueRapido',
  'rend-hibernacion': 'optAjHibernacion',
  'rend-ultimo-acceso': 'optAjUltimoAcceso',
  'hklm-telemetria': 'optAjPolTelemetria',
  'hklm-copilot': 'optAjCopilot',
  'hklm-recall': 'optAjRecall',
  'priv-busqueda-web': 'optAjBusquedaWeb',
  'hklm-widgets': 'optAjWidgets',
  'hklm-edge-telemetria': 'optAjEdgeTelemetria',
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
    // Si el lote lleva directivas HKLM, avisa de «administrado por su organización» (Configuración/Edge).
    const hklm = d.tocaHklm ? `\n\n${t.optConfirmarHklm}` : '';
    const esDeshacer = d.accion === 'deshacer';
    const titulo = esDeshacer ? t.optDeshacerTitulo : t.optConfirmarTitulo;
    const mensaje = esDeshacer ? t.optDeshacerMensaje : t.optConfirmarMensaje;
    // Solo al aplicar con punto: avisa de que habrá DOS avisos de permiso (punto + cambios).
    const punto = !esDeshacer && d.crearPunto ? `\n\n${t.optConfirmarPunto}` : '';
    const permitir = esDeshacer ? t.optDeshacerPermitir : t.optConfirmarPermitir;
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: titulo,
      message: titulo,
      detail: `${mensaje}\n\n${lista}${admin}${hklm}${punto}`,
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
