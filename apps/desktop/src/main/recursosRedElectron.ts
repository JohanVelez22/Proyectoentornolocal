/**
 * Recursos de red SMB/Samba (ronda 1.0.2), parte de escritorio: la confirmación de AÑADIR una raíz
 * de red es NATIVA en el proceso principal, al margen del renderer. Es la barrera que pide la
 * revisión: aunque un renderer comprometido llamara a `archivosRed.agregar` por el IPC, el núcleo no
 * añade ninguna raíz —y por tanto no deja que `listar/crearCarpeta/renombrar/conectar` toquen la
 * red— sin este «sí» nativo (falla cerrado si el confirmador no está). El diálogo dice SIEMPRE qué
 * `\\host\recurso` se va a conectar, con Cancelar por defecto; si el host es una IP pública, avisa.
 */
import { BrowserWindow, dialog } from 'electron';

import { fijarConfirmadorRecursoRed, type DatosConfirmarRed } from '@pel/core';

import type { TextosMain } from './textos';

export function prepararRecursosRed(dialogo: {
  textos: () => TextosMain;
  ventana: () => BrowserWindow | null;
}): void {
  fijarConfirmadorRecursoRed(async (d: DatosConfirmarRed) => {
    const t = dialogo.textos();
    const lineas = [`${t.redConectarRecurso} ${d.raiz}`];
    if (d.publica) lineas.push('', t.redPublica);
    const win = dialogo.ventana();
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: t.redConectarTitulo,
      message: t.redConectarTitulo,
      detail: lineas.join('\n'),
      buttons: [t.redConectar, t.cancelar],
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
