/**
 * Teclado en el menú lateral (F42): cada entrada recibe el foco con Tab, se activa con Intro o
 * Espacio y se recorre con las flechas (arriba/abajo, Inicio y Fin). Naive UI pone `role="menuitem"`
 * en un contenedor sin `tabindex` y el clic en su contenido: aquí se añade lo que falta.
 */

import type { HTMLAttributes } from 'vue';

const ENTRADA = '[role="menuitem"][tabindex]';

/** Entradas navegables del mismo menú que `desde`, en el orden en que se ven. */
export function entradasDelMenu(desde: HTMLElement): HTMLElement[] {
  // Las flechas siguen de un menú al otro (el principal y el del pie) si comparten `data-menu-lateral`.
  const menu =
    desde.closest('[data-menu-lateral]') ?? desde.closest('.n-menu') ?? desde.parentElement;
  return menu ? [...menu.querySelectorAll<HTMLElement>(ENTRADA)] : [desde];
}

export function alTeclaEntrada(e: KeyboardEvent): void {
  const actual = e.currentTarget as HTMLElement | null;
  if (!actual || e.target !== actual || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    // El clic lo atiende el contenido de la entrada (así se actualiza la selección del menú).
    actual.querySelector<HTMLElement>('.n-menu-item-content')?.click();
    return;
  }
  const lista = entradasDelMenu(actual);
  const i = lista.indexOf(actual);
  let destino: HTMLElement | undefined;
  if (e.key === 'ArrowDown') destino = lista[Math.min(i + 1, lista.length - 1)];
  else if (e.key === 'ArrowUp') destino = lista[Math.max(i - 1, 0)];
  else if (e.key === 'Home') destino = lista[0];
  else if (e.key === 'End') destino = lista[lista.length - 1];
  if (!destino) return;
  e.preventDefault();
  destino.focus();
}

/** Lo que acepta `node-props` de Naive UI para una entrada del menú. */
export type PropsEntradaMenu = HTMLAttributes & Record<string, string | number | undefined>;

/** Atributos de cada entrada del menú: alcanzable con Tab, con su nombre y con las teclas de arriba. */
export function propsTeclado(etiqueta?: string): PropsEntradaMenu {
  // `onKeydown` es una función: el tipo de Naive UI (HTMLAttributes) la admite, el índice no.
  return {
    tabindex: 0,
    ...(etiqueta ? { 'aria-label': etiqueta } : {}),
    onKeydown: alTeclaEntrada,
  } as PropsEntradaMenu;
}
