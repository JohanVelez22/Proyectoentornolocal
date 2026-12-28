/**
 * Aplicaciones de Windows (Bloque F), parte de escritorio: confirmación NATIVA en el proceso
 * principal, al margen del renderer. El núcleo NO desinstala nada sin este «sí» nativo (falla cerrado
 * si no está). El diálogo lista las apps a quitar y avisa de que NO hay «Deshacer»: se reinstalan
 * desde Microsoft Store. Los NOMBRES salen SIEMPRE del proceso principal (`NOMBRES_APPS` aquí, más los
 * textos de `textos.ts`), nunca del renderer: esta es la barrera por si el renderer estuviera
 * comprometido (no podría disfrazar una app por otra). «Cancelar» es lo que se elige por omisión.
 */
import { BrowserWindow, dialog } from 'electron';

import type { AppDesinstalableId, DatosConfirmarDesinstalar, Nucleo } from '@pel/core';

import type { TextosMain } from './textos';

/**
 * id → nombre visible de la app, DEFINIDO EN EL PROCESO PRINCIPAL (nunca en el renderer). Son los
 * nombres de la Microsoft Store, en su mayoría marcas iguales en todos los idiomas.
 */
const NOMBRES_APPS: Record<AppDesinstalableId, string> = {
  copilot: 'Microsoft Copilot',
  clipchamp: 'Clipchamp',
  todo: 'Microsoft To Do',
  solitaire: 'Microsoft Solitaire Collection',
  bingNews: 'Microsoft News',
  bingWeather: 'MSN Weather',
  bingSearch: 'Microsoft Bing',
  getHelp: 'Get Help',
  getStarted: 'Tips',
  people: 'People',
  feedbackHub: 'Feedback Hub',
  grooveMusic: 'Groove Music',
  peliculasTv: 'Movies & TV',
  teams: 'Microsoft Teams',
  powerAutomate: 'Power Automate',
  phoneLink: 'Phone Link',
  outlook: 'Outlook (new)',
};

export function prepararDesinstalarApps(
  nucleo: Nucleo,
  dialogo: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  nucleo.fijarConfirmadorDesinstalarApps(async (d: DatosConfirmarDesinstalar) => {
    const t = dialogo.textos();
    const lista = d.apps.map((a) => `• ${NOMBRES_APPS[a.id]}`).join('\n');
    const detalle = `${t.appWinConfIntro}\n\n${lista}\n\n${t.appWinNoSeDeshace}`;
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: t.appWinConfTitulo,
      message: t.appWinConfTitulo,
      detail: detalle,
      buttons: [t.appWinConfPermitir, t.cancelar],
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
