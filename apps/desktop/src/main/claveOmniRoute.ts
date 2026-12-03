import { randomBytes } from 'node:crypto';
import { ErrorWolf } from '@pel/core';
import type { AlmacenSecretos } from './secretos';

/**
 * Clave del OmniRoute que arranca WolfCore Dev (siempre con `REQUIRE_API_KEY=true`).
 *
 * - Se genera UNA vez (32 bytes aleatorios de `crypto`) y se guarda cifrada con safeStorage en el
 *   almacén de secretos (`omniroute`), igual que las claves de los proveedores. Las siguientes
 *   veces se reutiliza la guardada.
 * - Nunca va a config.json, a una URL, a los argumentos de un proceso ni a los registros: el núcleo
 *   la pasa solo por entorno (`OMNIROUTE_API_KEY`) y la copia al proveedor por `ia:<id>`.
 * - Sin cifrado disponible no hay clave (y no se arranca OmniRoute sin ella).
 */

export const ID_SECRETO_OMNIROUTE = 'omniroute' as const;

/** `sk-` delante: el registro mostrado la enmascara también por su forma. */
export const generarClaveOmniRoute = (): string =>
  `sk-wolfcore-${randomBytes(32).toString('base64url')}`;

const sinCifrado = (): ErrorWolf =>
  new ErrorWolf(
    'secretos.sin_cifrado',
    'El cifrado del sistema no está disponible: no se puede guardar la clave de OmniRoute.',
  );

/**
 * Devuelve la función que da la clave: la guardada o, si no hay, una nueva que se guarda antes de
 * devolverla. Dos llamadas a la vez comparten la misma generación (nunca se crean dos claves).
 */
export function crearClaveOmniRoute(
  secretos: Pick<AlmacenSecretos, 'leer' | 'guardar' | 'disponible'>,
  generar: () => string = generarClaveOmniRoute,
): () => Promise<string> {
  let enCurso: Promise<string> | null = null;
  const obtener = async (): Promise<string> => {
    if (!secretos.disponible()) throw sinCifrado();
    let guardada: string | null;
    try {
      guardada = await secretos.leer(ID_SECRETO_OMNIROUTE);
    } catch {
      // Ilegible (otro usuario de Windows, llavero cambiado): se reemplaza por una nueva. El
      // OmniRoute que la usaba también la recibe solo de aquí, así que no queda nada colgado.
      guardada = null;
    }
    if (guardada) return guardada;
    const nueva = generar();
    try {
      await secretos.guardar(ID_SECRETO_OMNIROUTE, nueva);
    } catch {
      throw sinCifrado();
    }
    return nueva;
  };
  return () => {
    enCurso ??= obtener().finally(() => {
      enCurso = null;
    });
    return enCurso;
  };
}
