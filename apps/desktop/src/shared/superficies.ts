/**
 * Superficies de la interfaz por tema (D2): escalonadas suaves, sin blanco puro ni negro puro, para
 * que la vista descanse. Una sola fuente para el tema de Naive UI (`renderer/tema.ts`), las
 * variables `--wc-superficie-*` de `estilos.css` (una prueba comprueba que coinciden) y el fondo de
 * la ventana mientras carga (`main/presentacion.ts`).
 *
 *  - pagina: fondo de la pantalla y de la cabecera.
 *  - lateral: barra lateral, un paso por encima de la página.
 *  - tarjeta: tarjetas y paneles.
 *  - elevada: cajones, diálogos, menús y globos flotantes.
 *  - hundida: pozos dentro de una tarjeta (código, listas con desplazamiento).
 *  - borde: borde de tarjetas y superficies elevadas.
 */
export const SUPERFICIES = {
  claro: {
    pagina: '#f5f6f8',
    lateral: '#f9fafb',
    tarjeta: '#fcfcfd',
    elevada: '#fdfdfe',
    hundida: '#f0f2f5',
    borde: '#e1e4ea',
    texto: '#1d2129',
    textoSecundario: '#4f5661',
  },
  oscuro: {
    pagina: '#14151a',
    lateral: '#17181e',
    tarjeta: '#1b1c23',
    elevada: '#1e2028',
    hundida: '#101115',
    borde: '#2c2e37',
    texto: '#e3e5ea',
    textoSecundario: '#a9aeb8',
  },
} as const;

export type TemaSuperficies = keyof typeof SUPERFICIES;
