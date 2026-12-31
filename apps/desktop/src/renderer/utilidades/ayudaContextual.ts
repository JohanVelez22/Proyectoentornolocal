import type { RouteLocationRaw } from 'vue-router';

/**
 * Ayuda contextual (G1): a qué capítulo del manual lleva F1, el botón de ayuda de la cabecera y el
 * enlace «Más en el manual →» de cada pantalla. La clave es el nombre de la ruta.
 */
export const CAPITULO_DE_PANTALLA: Readonly<Record<string, string>> = {
  inicio: '02-panel-y-servicios',
  proyectos: '04-proyectos-y-sitios',
  servicios: '02-panel-y-servicios',
  'servicios.sinInstalar': '03-versiones',
  'servicios.versiones': '03-versiones',
  'servicios.php': '02-panel-y-servicios',
  basesDeDatos: '05-bases-de-datos',
  correo: '08-correo-de-prueba',
  ia: '11-agentes-ia',
  tuneles: '07-tuneles-y-compartir',
  // Dominios comparte el capítulo de túneles (publicar y dominios propios).
  dominios: '07-tuneles-y-compartir',
  telegram: '13-perfiles-y-ajustes',
  // Contenedores no tiene capítulo propio: va al de herramientas.
  contenedores: '10-herramientas',
  herramientas: '10-herramientas',
  depuracion: '14-doctor-y-problemas',
  doctor: '14-doctor-y-problemas',
  confianza: '14-doctor-y-problemas',
  registros: '14-doctor-y-problemas',
  ajustes: '13-perfiles-y-ajustes',
};

/** Capítulo (sin extensión) del manual para una pantalla, o null si no tiene (Ayuda misma). */
export function capituloDe(nombreRuta: string): string | null {
  return CAPITULO_DE_PANTALLA[nombreRuta] ?? null;
}

/** Destino de «ayuda sobre esta pantalla»: su capítulo, o el índice si no tiene. */
export function destinoAyuda(nombreRuta: string): RouteLocationRaw {
  const capitulo = capituloDe(nombreRuta);
  return capitulo ? { name: 'ayuda', params: { capitulo } } : { name: 'ayuda' };
}
