/**
 * P4b: cálculos puros de la sección de Ajustes (sin DOM; se prueban en `p4-ui.test.ts`).
 */
import type { CategoriaCorreo } from '@pel/core';

/** Casillas de los avisos por correo, en su orden (las mismas categorías del núcleo). */
export const CATEGORIAS_CORREO_UI = [
  'alarmas',
  'version',
  'repos',
] as const satisfies readonly CategoriaCorreo[];

/** Cada cuánto se puede mirar el remoto de los repositorios (30 minutos es el mínimo). */
export const MINUTOS_REMOTOS = [30, 60, 120, 240] as const;

/** ¿Tiene forma de dirección de correo? (la misma regla que valida el proceso principal). */
export function correoValido(texto: string): boolean {
  const t = texto.trim();
  return t.length <= 254 && /^[^\s@<>,;]{1,64}@[^\s@<>,;]{1,189}$/.test(t);
}
