import { enmascararSecretos } from '@pel/core';
import { rellenar } from './equipo';

/**
 * Errores con ayuda (ronda del 15 dic): la pregunta que se deja ESCRITA (nunca enviada) en el panel
 * de Zen-Pas cuando la persona pide ayuda con un error. Antes de escribirla se quita lo que no
 * hace falta para entender el fallo y no debe salir del equipo si el modelo está en la nube:
 *  - claves, tokens y contraseñas (los mismos patrones que usa el núcleo en sus registros);
 *  - el nombre de usuario dentro de una ruta personal (`C:\Users\ana\…` → `C:\Users\…\…`).
 * El resto de la ruta se conserva: suele ser lo que explica el error.
 */

/** Rutas personales de Windows, macOS y Linux: se conserva todo menos el nombre de la persona. */
const RUTAS_PERSONALES: readonly (readonly [RegExp, string])[] = [
  [/\b([A-Za-z]:[\\/]+(?:Users|Usuarios|Documents and Settings)[\\/]+)[^\\/\s"'<>|:*?]+/g, '$1…'],
  [/(\/(?:home|Users)\/)[^/\s"'<>]+/g, '$1…'],
];

export interface PreguntaAyuda {
  /** La pregunta lista para dejar en el panel. */
  texto: string;
  /** Se ocultó alguna clave o un nombre de usuario (la interfaz lo dice). */
  ocultado: boolean;
}

/** Quita claves y nombres de usuario de un texto de error. */
export function sinDatosPersonales(texto: string): string {
  let t = enmascararSecretos(texto);
  for (const [patron, reemplazo] of RUTAS_PERSONALES) t = t.replace(patron, reemplazo);
  return t;
}

/** Tope del error dentro de la pregunta: una traza entera no ayuda y llena el panel. */
export const MAX_ERROR_PREGUNTA = 600;

/**
 * Arma la pregunta con `plantilla` (`{herramienta}` y `{error}`). El error se limpia y se recorta;
 * el nombre de la pantalla o la herramienta va tal cual (lo pone la interfaz, no la persona).
 */
export function prepararPregunta(
  plantilla: string,
  datos: { herramienta: string; error: string },
): PreguntaAyuda {
  const limpio = sinDatosPersonales(datos.error).replace(/\s+/g, ' ').trim();
  const corto =
    limpio.length > MAX_ERROR_PREGUNTA ? `${limpio.slice(0, MAX_ERROR_PREGUNTA)}…` : limpio;
  return {
    texto: rellenar(plantilla, { herramienta: datos.herramienta, error: corto }),
    ocultado: limpio !== datos.error.replace(/\s+/g, ' ').trim(),
  };
}
