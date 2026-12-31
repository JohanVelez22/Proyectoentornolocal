import type { RouteLocationRaw } from 'vue-router';
import { destinoIa, type SeccionNav } from './rutas';

/**
 * Barra lateral agrupada: Trabajo, Entorno y Utilidades; Ajustes va aparte, al final.
 * PHP vive dentro de Servicios y Agentes dentro de IA (ver `ACCESOS_NAV`).
 */
export const GRUPOS_NAV = [
  { grupo: 'trabajo', secciones: ['inicio', 'proyectos'] },
  {
    grupo: 'entorno',
    secciones: ['servicios', 'basesDeDatos', 'correo', 'ia', 'tuneles', 'telegram', 'contenedores'],
  },
  {
    grupo: 'utilidades',
    secciones: ['herramientas', 'depuracion', 'doctor', 'confianza', 'registros'],
  },
] as const satisfies readonly { grupo: string; secciones: readonly SeccionNav[] }[];

export type GrupoNav = (typeof GRUPOS_NAV)[number]['grupo'];

/**
 * Grupos de la barra lateral con el perfil de uso (P5): solo las secciones de `visibles`
 * (`modulosVisibles(perfil, ajustes)` del núcleo), en el orden de siempre y sin grupos vacíos.
 * Ocultar una sección solo la quita de aquí: su ruta sigue y la paleta (Ctrl+K) llega a ella.
 */
export function gruposVisibles(
  visibles: readonly string[],
): { grupo: GrupoNav; secciones: SeccionNav[] }[] {
  return GRUPOS_NAV.map((g) => ({
    grupo: g.grupo,
    secciones: (g.secciones as readonly SeccionNav[]).filter((s) => visibles.includes(s)),
  })).filter((g) => g.secciones.length > 0);
}

/** Todas las pantallas en el orden de la barra lateral (la paleta Ctrl+K llega a todas). */
export const SECCIONES_NAV: readonly SeccionNav[] = [
  ...GRUPOS_NAV.flatMap((g) => g.secciones),
  'ajustes',
  'ayuda',
];

/**
 * Pestañas que antes eran pantalla: no están en la barra lateral, pero la paleta sigue
 * llevando a ellas con el nombre de siempre.
 */
export const ACCESOS_NAV: readonly { id: SeccionNav; destino: RouteLocationRaw }[] = [
  { id: 'php', destino: { name: 'servicios.php' } },
  { id: 'agentes', destino: destinoIa('agentes') },
  // Dominios no es una entrada fija del menú (el menú compacto cabe en 768 px); se llega desde
  // Túneles y desde la paleta (Ctrl+K), como PHP y Agentes.
  { id: 'dominios', destino: { name: 'dominios' } },
];
