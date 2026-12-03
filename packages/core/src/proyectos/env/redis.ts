import { leerEnv } from './leer';

/** Variable que se propone al «Conectar a Redis». */
export const CLAVE_REDIS_URL = 'REDIS_URL';

/** URL del Redis de WolfCore Dev: solo escucha en 127.0.0.1 y no tiene clave (ver `contenidoRedis`). */
export function urlRedis(puerto: number): string {
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error('Puerto de Redis no válido.');
  }
  return `redis://127.0.0.1:${puerto}`;
}

/**
 * Qué haría «Conectar a Redis» con este `.env`:
 * - `nueva`: no hay `REDIS_URL`; se agrega al final.
 * - `igual`: ya apunta al Redis de WolfCore Dev; no hay nada que escribir.
 * - `distinta`: ya existe con otro valor; se cambiaría en su línea (nunca se duplica) solo si el
 *   usuario lo pide. El valor actual NO sale de aquí: puede llevar una clave.
 */
export type EstadoPropuestaRedis = 'nueva' | 'igual' | 'distinta';

export interface PropuestaRedis {
  estado: EstadoPropuestaRedis;
  puerto: number;
  /** `redis://127.0.0.1:<puerto>`: la que se propone (sin clave: el Redis de WolfCore Dev no la usa). */
  url: string;
  /** Lo que se cargaría en el gestor de `.env` (vista previa antes de escribir). Vacío si `igual`. */
  variables: Record<string, string>;
}

/** Puro: decide la propuesta a partir del texto del `.env` (null = no existe) y del puerto. */
export function propuestaRedis(textoEnv: string | null, puerto: number): PropuestaRedis {
  const url = urlRedis(puerto);
  // La última definición es la que vale (y la que el gestor cambia al guardar).
  const actual = leerEnv(textoEnv ?? '').findLast(
    (l) => l.tipo === 'variable' && l.clave === CLAVE_REDIS_URL,
  );
  if (actual && actual.valor === url) return { estado: 'igual', puerto, url, variables: {} };
  return {
    estado: actual ? 'distinta' : 'nueva',
    puerto,
    url,
    variables: { [CLAVE_REDIS_URL]: url },
  };
}
