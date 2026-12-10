import type { FilaVersion } from '../stores/versiones';

/** Lo que se muestra de una versión menor (8.4.x): el último parche y los anteriores plegados. */
export interface PartesRama {
  /** El último parche más cualquier otro que el usuario tenga a mano (instalado, encendido…). */
  visibles: FilaVersion[];
  /** Parches anteriores sin nada que hacer: van dentro del desplegable de la versión menor. */
  anteriores: FilaVersion[];
}

/** Lo instalado (arriba, destacado) y lo que solo se puede instalar (abajo, compacto). */
export function separarInstaladas(visibles: readonly FilaVersion[]): {
  instaladas: FilaVersion[];
  disponibles: FilaVersion[];
} {
  return {
    instaladas: visibles.filter((f) => f.instalada),
    disponibles: visibles.filter((f) => !f.instalada),
  };
}

/**
 * Una fila se queda a la vista aunque no sea el último parche si el usuario puede necesitarla:
 * instalada (para desinstalarla o encenderla), encendida, predeterminada, con actualización o
 * bloqueada. Los parches que solo se pueden instalar van al desplegable.
 */
export function quedaALaVista(f: FilaVersion): boolean {
  return f.instalada || f.encendida || f.predeterminada || f.bloqueada || !!f.actualizacion;
}

/**
 * Parte las versiones de una versión menor (de la más nueva a la más vieja, como las entrega el
 * núcleo): el último parche y lo que importa a la vista; el resto, plegado.
 */
export function partirRama(versiones: readonly FilaVersion[]): PartesRama {
  const visibles: FilaVersion[] = [];
  const anteriores: FilaVersion[] = [];
  // La compilación TS de PHP (`7.4.33-ts`) del mismo parche que la primera no es «anterior»: va
  // a la vista junto a la NTS.
  const primera = versiones[0] ? sinCompilacion(versiones[0].version) : null;
  versiones.forEach((f, i) =>
    (i === 0 || quedaALaVista(f) || sinCompilacion(f.version) === primera
      ? visibles
      : anteriores
    ).push(f),
  );
  return { visibles, anteriores };
}

/** Compilación de PHP de una versión de la tabla: `ts` con el sufijo `-ts`; si no, `nts`. */
export function compilacionPhp(version: string): 'ts' | 'nts' {
  return /^\d+\.\d+\.\d+-ts$/.test(version) ? 'ts' : 'nts';
}

/** El número sin el sufijo de compilación (`7.4.33-ts` → `7.4.33`). */
export function sinCompilacion(version: string): string {
  return version.replace(/^(\d+\.\d+\.\d+)-ts$/, '$1');
}

/** Días de aviso antes del fin de soporte de una serie (QA 0.2.2, R-03). */
export const AVISO_FIN_SOPORTE_DIAS = 90;

/**
 * Días que faltan para el fin de soporte si está cerca (dentro de `AVISO_FIN_SOPORTE_DIAS`); null
 * si no hay fecha, ya pasó o falta más. Cuenta días naturales completos desde `ahora`.
 */
export function finSoporteProximo(fin: string | null, ahora: number = Date.now()): number | null {
  if (!fin) return null;
  const t = Date.parse(fin);
  if (Number.isNaN(t) || t < ahora) return null;
  const dias = Math.ceil((t - ahora) / 86_400_000);
  return dias <= AVISO_FIN_SOPORTE_DIAS ? dias : null;
}
