/**
 * Limpieza de disco (D37 ampliado, Bloque E), parte de escritorio: confirmación NATIVA en el
 * proceso principal, al margen del renderer. El núcleo NO borra ni vacía la Papelera sin este «sí»
 * nativo (falla cerrado si no está). El diálogo muestra el TAMAÑO de cada categoría y el total que
 * RECALCULA el núcleo (la Papelera se re-consulta con SHQueryRecycleBin justo antes), y avisa de que
 * vaciar la Papelera no se puede deshacer. Los NOMBRES de las categorías salen SIEMPRE de los textos
 * del proceso principal (`textos.ts`), resueltos por id; nunca del renderer: este diálogo es la
 * barrera por si el renderer estuviera comprometido (no podría etiquetar una caché como «Papelera»).
 */
import { BrowserWindow, dialog } from 'electron';

import type { CategoriaLimpieza, DatosConfirmarLimpieza, Nucleo } from '@pel/core';

import type { TextosMain } from './textos';

/** id de categoría → clave del nombre en los textos de main (el único origen de los nombres). */
const CLAVE_CATEGORIA: Record<CategoriaLimpieza, keyof TextosMain> = {
  temp: 'limpiezaCatTemp',
  'cache-chrome': 'limpiezaCatCacheChrome',
  'cache-edge': 'limpiezaCatCacheEdge',
  'cache-brave': 'limpiezaCatCacheBrave',
  'cache-firefox': 'limpiezaCatCacheFirefox',
  'wolfcore-descargas': 'limpiezaCatWolfcoreDescargas',
  'wolfcore-registros': 'limpiezaCatWolfcoreRegistros',
  prefetch: 'limpiezaCatPrefetch',
  papelera: 'limpiezaCatPapelera',
};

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
      .map(
        (c) =>
          `• ${t[CLAVE_CATEGORIA[c.categoria]]} — ${
            c.tamanoDesconocido === true ? t.limpiezaTamanoDesconocido : tamano(c.bytes)
          }`,
      )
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
