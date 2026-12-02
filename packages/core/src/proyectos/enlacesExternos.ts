import type { Dirent } from 'node:fs';
import { readdir, realpath } from 'node:fs/promises';
import path from 'node:path';

/**
 * Enlaces (uniones, enlaces simbólicos y otros puntos de análisis) dentro de una carpeta cuyo
 * destino real queda FUERA de ella (G5c, M2). Windows Sandbox sigue las uniones de una carpeta
 * mapeada, así que lo que apunten también sería visible dentro.
 *
 * Recorre el árbol sin seguir ningún enlace, con tope de entradas y de tiempo: si se pasa, el
 * resultado sale `completo: false` y quien llama no debe dar por buena la carpeta.
 */
export interface EnlaceExterno {
  /** Ruta del enlace relativa a la carpeta. */
  ruta: string;
  /** Destino real (o null si el enlace está roto: no es visible, pero se informa). */
  destino: string | null;
}

export interface ResultadoEnlaces {
  externos: EnlaceExterno[];
  completo: boolean;
  /** Entradas revisadas. */
  entradas: number;
}

export interface OpcionesEnlaces {
  maxEntradas?: number;
  maxMs?: number;
  /** Cuántos enlaces externos se devuelven como mucho (la lista se muestra entera al usuario). */
  maxExternos?: number;
  ahora?: () => number;
}

export const MAX_ENTRADAS_ENLACES = 100_000;
export const MAX_MS_ENLACES = 4_000;

/** ¿`destino` está dentro de `raiz` (o es ella)? Sin distinguir mayúsculas en Windows (path.relative). */
export function dentroDe(raiz: string, destino: string): boolean {
  const rel = path.relative(raiz, destino);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

export async function enlacesFueraDe(
  raiz: string,
  o: OpcionesEnlaces = {},
): Promise<ResultadoEnlaces> {
  const maxEntradas = o.maxEntradas ?? MAX_ENTRADAS_ENLACES;
  const maxMs = o.maxMs ?? MAX_MS_ENLACES;
  const maxExternos = o.maxExternos ?? 200;
  const ahora = o.ahora ?? Date.now;
  const inicio = ahora();
  const externos: EnlaceExterno[] = [];
  const pendientes = [raiz];
  let entradas = 0;
  while (pendientes.length > 0) {
    const dir = pendientes.pop()!;
    let lista: Dirent[];
    try {
      lista = await readdir(dir, { withFileTypes: true });
    } catch {
      // Una carpeta sin permiso de lectura no se puede recorrer, pero tampoco la verá el Sandbox
      // más allá de lo que Windows deje: se sigue con el resto.
      continue;
    }
    for (const e of lista) {
      entradas++;
      if (entradas > maxEntradas || ahora() - inicio > maxMs) {
        return { externos, completo: false, entradas };
      }
      const completa = path.join(dir, e.name);
      if (e.isSymbolicLink()) {
        let destino: string | null = null;
        try {
          destino = await realpath(completa);
        } catch {
          destino = null;
        }
        if (destino === null || !dentroDe(raiz, destino)) {
          if (externos.length >= maxExternos) return { externos, completo: false, entradas };
          externos.push({ ruta: path.relative(raiz, completa), destino });
        }
        continue; // Nunca se entra en un enlace.
      }
      if (e.isDirectory()) pendientes.push(completa);
    }
  }
  return { externos, completo: true, entradas };
}
