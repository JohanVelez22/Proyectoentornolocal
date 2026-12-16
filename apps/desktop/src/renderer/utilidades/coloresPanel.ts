/**
 * Colores de los paneles del chat (el lobo flotante y la pestaña Chat de IA). Son referencias a las
 * variables CSS del tema activo, que App.vue cambia en `<html>` con cada tema: el panel cambia al
 * instante, sin leer ni copiar colores al abrirse. El esquema de los controles nativos (lista,
 * casilla) lo hereda de `:root` (`color-scheme` según `data-tema`).
 */
export const COLORES_PANEL_TEMA: Readonly<Record<string, string>> = Object.freeze({
  '--lobo-fondo': 'var(--wc-superficie-pagina)',
  '--lobo-texto': 'var(--wc-texto-principal)',
});
