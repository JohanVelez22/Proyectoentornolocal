/**
 * Limpieza de disco (D37 ampliado, Bloque E), parte de escritorio: confirmación NATIVA en el
 * proceso principal, al margen del renderer. El núcleo NO borra ni vacía la Papelera sin este «sí»
 * nativo (falla cerrado si no está). El diálogo muestra el TAMAÑO de cada categoría y el total que
 * RECALCULA el núcleo (la Papelera se re-consulta con SHQueryRecycleBin justo antes), y avisa de que
 * vaciar la Papelera no se puede deshacer. Las etiquetas (nombres traducidos) son solo de
 * presentación: las envía el renderer; los tamaños y el aviso jamás vienen de él.
 */
import { BrowserWindow, dialog } from 'electron';

import type { CategoriaLimpieza, DatosConfirmarLimpieza, Nucleo } from '@pel/core';

import type { TextosMain } from './textos';

/** Nombres traducidos de cada categoría para el diálogo actual (presentación). Los pone el IPC. */
let etiquetas: Partial<Record<CategoriaLimpieza, string>> = {};

/** El IPC fija aquí las etiquetas del intento en curso, justo antes de pedir la limpieza. */
export function fijarEtiquetasLimpieza(
  e: Partial<Record<CategoriaLimpieza, string>> | undefined,
): void {
  etiquetas = e ?? {};
}

/** Tamaño legible, con unidades universales (no necesitan traducción). */
function tamano(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export function prepararLimpieza(
  nucleo: Nucleo,
  dialogo: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  nucleo.fijarConfirmadorLimpieza(async (d: DatosConfirmarLimpieza) => {
    const t = dialogo.textos();
    const lista = d.categorias
      .map((c) => `• ${etiquetas[c.categoria] ?? c.categoria} — ${tamano(c.bytes)}`)
      .join('\n');
    const aviso = d.hayPapelera ? `\n\n${t.limpiezaNoSeDeshace}` : '';
    const detalle = `${t.limpiezaConfIntro}\n\n${lista}\n\n${t.limpiezaConfTotal}: ${tamano(
      d.totalBytes,
    )}${aviso}`;
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: t.limpiezaConfTitulo,
      message: t.limpiezaConfTitulo,
      detail: detalle,
      buttons: [t.limpiezaConfPermitir, t.cancelar],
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
