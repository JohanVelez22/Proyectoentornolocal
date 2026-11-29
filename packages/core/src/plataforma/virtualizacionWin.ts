import path from 'node:path';

/**
 * Proceso virtualizado (paquete MSIX): las escrituras en `%LOCALAPPDATA%` van a una copia aislada
 * en `%LOCALAPPDATA%\Packages\<paquete>\LocalCache\Local\…`. Pasa, por ejemplo, con la app lanzada
 * desde la terminal de la app de Claude. Los datos que WolfCore Dev guarda así no están donde se
 * espera y se pierden al reinstalar el paquete.
 */
export interface EntornoVirtualizado {
  /** ESTE proceso corre aislado (tiene identidad de paquete). */
  virtualizado: boolean;
  /** Nombre completo del paquete si este proceso tiene identidad de paquete. */
  paquete: string | null;
  /**
   * Carpeta de datos que existe dentro de la copia aislada de algún paquete: puede ser de una
   * ejecución anterior; no implica que este proceso corra aislado.
   */
  copiaAislada: string | null;
}

export const ENTORNO_REAL: EntornoVirtualizado = {
  virtualizado: false,
  paquete: null,
  copiaAislada: null,
};

/** Lo que necesita la detección: solo lecturas (nunca escribe ni crea nada). */
export interface DepsVirtualizacion {
  /** Nombre del paquete del proceso actual, o null si no es de un paquete. */
  identidadPaquete(): string | null;
  /** `%LOCALAPPDATA%` (la ruta real, sin virtualizar). */
  carpetaLocal(): string;
  /** Subcarpetas de `dir` (vacío si no existe). */
  listar(dir: string): Promise<string[]>;
  existe(ruta: string): Promise<boolean>;
}

/** Detecta si el proceso corre virtualizado: identidad de paquete o una copia aislada de los datos. */
export async function detectarVirtualizacion(
  d: DepsVirtualizacion,
  carpetaDatos: string,
): Promise<EntornoVirtualizado> {
  const paquete = d.identidadPaquete();
  const nombre = path.win32.basename(carpetaDatos);
  let copiaAislada: string | null = null;
  try {
    const raiz = path.win32.join(d.carpetaLocal(), 'Packages');
    for (const p of await d.listar(raiz)) {
      const candidata = path.win32.join(raiz, p, 'LocalCache', 'Local', nombre);
      if (await d.existe(candidata)) {
        copiaAislada = candidata;
        break;
      }
    }
  } catch {
    // sin poder mirar, solo cuenta la identidad del paquete
  }
  return { virtualizado: paquete !== null, paquete, copiaAislada };
}
