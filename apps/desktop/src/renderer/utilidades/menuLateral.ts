/**
 * Medidas del menú lateral. Son las mismas que los tokens `--wc-nav-*` de `estilos.css`
 * (`navegacion-plegado.test.ts` comprueba que coinciden).
 *
 * Los iconos van en una columna fija, centrada en el carril de 56 px: al plegar y desplegar no se
 * mueven ni en horizontal ni en vertical, solo cambia el ancho del lateral.
 */
export const ANCHO_MENU = 216;
export const ANCHO_MENU_PLEGADO = 56;
export const ICONO_MENU = 18;
/** Sangría de cada entrada y de los títulos de grupo: deja el icono centrado en el carril. */
export const SANGRIA_MENU = (ANCHO_MENU_PLEGADO - ICONO_MENU) / 2;

/** Atajo que pliega y despliega el menú, como se muestra en el globo del botón. */
export const ATAJO_PLEGAR_MENU = 'Ctrl+B';

/** Ctrl+B (o ⌘B) sin más modificadores: pliega o despliega el menú lateral. */
export function esAtajoPlegarMenu(e: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}): boolean {
  return (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'b';
}
