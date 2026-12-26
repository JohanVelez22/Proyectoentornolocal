/**
 * Copia de archivos entre los dos paneles (local ⇄ servidor, estilo WinSCP), parte de escritorio
 * (ronda 1.0.2): la confirmación es NATIVA en el proceso principal, al margen del renderer. Defensa
 * en profundidad: aunque un renderer comprometido llamara a `terminalRemota.copiarARemoto` o
 * `copiarALocal` por el IPC, el núcleo no transfiere nada sin este «sí» nativo (falla cerrado si no
 * está). El diálogo muestra cuántos archivos van y a qué carpeta, y la lista de lo que se
 * sobrescribiría. La bajada nunca pisa un archivo local (se guarda como «nombre (1).ext»).
 */
import { BrowserWindow, dialog } from 'electron';

import type { DatosConfirmarCopia, Nucleo } from '@pel/core';

import type { TextosMain } from './textos';

export function prepararTransferencias(
  nucleo: Nucleo,
  dialogo: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  nucleo.terminalRemota.fijarConfirmadorCopia(async (d: DatosConfirmarCopia) => {
    const t = dialogo.textos();
    const titulo = d.sentido === 'subir' ? t.transfSubirTitulo : t.transfBajarTitulo;
    let detail = t.transfMensaje
      .replace('{cantidad}', String(d.cantidad))
      .replace('{destino}', d.destino);
    if (d.sobrescribir.length > 0)
      detail += '\n\n' + t.transfSobrescribe.replace('{lista}', d.sobrescribir.join(', '));
    const win = dialogo.ventana();
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: titulo,
      message: titulo,
      detail,
      buttons: [t.transfCopiar, t.cancelar],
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
