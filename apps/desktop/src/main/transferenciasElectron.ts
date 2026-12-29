/**
 * Copia de archivos entre los dos paneles (local ⇄ servidor, estilo WinSCP), parte de escritorio
 * (ronda 1.0.2): la confirmación es NATIVA en el proceso principal, al margen del renderer. Defensa
 * en profundidad: aunque un renderer comprometido llamara a `terminalRemota.copiarARemoto` o
 * `copiarALocal` por el IPC, el núcleo no transfiere nada sin este «sí» nativo (falla cerrado si no
 * está). El diálogo dice SIEMPRE el servidor, la carpeta de origen, la de destino y QUÉ archivos
 * salen (los primeros, y «y N más»), para que nadie suba por error una clave o un `.env` creyendo
 * que es lo que seleccionó. Avisa de lo que se sobrescribiría, de los enlaces que se omiten y de los
 * nombres con pinta de secreto. La bajada nunca pisa un archivo local (se guarda como «nombre (1)»).
 */
import { BrowserWindow, dialog } from 'electron';

import type { DatosConfirmarCopia, Nucleo } from '@pel/core';

import type { TextosMain } from './textos';

const MAX_LISTA = 10;

export function prepararTransferencias(
  nucleo: Nucleo,
  dialogo: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  nucleo.terminalRemota.fijarConfirmadorCopia(async (d: DatosConfirmarCopia) => {
    const t = dialogo.textos();
    const titulo = d.sentido === 'subir' ? t.transfSubirTitulo : t.transfBajarTitulo;
    const mostrados = d.nombres.slice(0, MAX_LISTA).join(', ');
    const resto =
      d.nombres.length > MAX_LISTA
        ? '\n' + t.transfYmas.replace('{n}', String(d.nombres.length - MAX_LISTA))
        : '';
    const lineas = [
      `${t.transfServidor} ${d.servidor}`,
      `${t.transfDesde} ${d.origen}`,
      `${t.transfACarpeta} ${d.destino}`,
      `${t.transfArchivos} (${d.cantidad})`,
      mostrados + resto,
    ];
    if (d.sobrescribir.length > 0)
      lineas.push('', t.transfSobrescribe.replace('{lista}', d.sobrescribir.join(', ')));
    if (d.enlaces.length > 0) lineas.push('', `${t.transfEnlaces} ${d.enlaces.join(', ')}`);
    if (d.sensibles.length > 0) lineas.push('', `${t.transfSensible} ${d.sensibles.join(', ')}`);
    const win = dialogo.ventana();
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: titulo,
      message: titulo,
      detail: lineas.join('\n'),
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
