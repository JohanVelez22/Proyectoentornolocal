/**
 * Formato de las unidades (estilo de partición GPT/MBR/RAW del disco y sistema de archivos del
 * volumen) para «Salud de los discos» y «Uso del disco». Funciones puras: el núcleo da la lista
 * (`FormatoUnidad`) y aquí se busca por disco o por unidad. Si no hay dato, no se muestra nada.
 */
import type { EstiloParticion, FormatoUnidad } from '@pel/core';

export const NOMBRE_ESTILO: Record<EstiloParticion, string> = {
  gpt: 'GPT',
  mbr: 'MBR',
  raw: 'RAW',
};

/** Letra `C:` de una ruta (`C:\`, `c:`); null si no la tiene. */
const letraDe = (ruta: string): string | null => {
  const m = /^([A-Za-z]):/.exec(ruta.trim());
  return m ? `${m[1]!.toUpperCase()}:` : null;
};

/** Formato de una unidad por su ruta o letra (`C:\` o `C:`); null si no se conoce. */
export function formatoDeUnidad(
  formatos: readonly FormatoUnidad[],
  ruta: string,
): FormatoUnidad | null {
  const l = letraDe(ruta);
  return l ? (formatos.find((f) => f.unidad === l) ?? null) : null;
}

/**
 * Estilo de partición de un disco físico: el de sus unidades (todas comparten disco), o el de las
 * letras que ya trae el disco si el número no vino. Null si no se sabe.
 */
export function estiloDeDisco(
  formatos: readonly FormatoUnidad[],
  disco: { numero: number; unidades: readonly string[] },
): EstiloParticion | null {
  const propios = formatos.filter(
    (f) => f.disco === disco.numero || (f.disco === null && disco.unidades.includes(f.unidad)),
  );
  return propios.find((f) => f.estiloParticion !== null)?.estiloParticion ?? null;
}

/**
 * Lista de unidades de un disco con su sistema de archivos y etiqueta:
 * `C: (NTFS · Windows)  D: (exFAT)`. Sin formato conocido, solo la letra.
 */
export function unidadesConFormato(
  formatos: readonly FormatoUnidad[],
  unidades: readonly string[],
): string {
  return unidades
    .map((u) => {
      const f = formatoDeUnidad(formatos, u);
      const partes = [f?.sistemaArchivos, f?.etiqueta].filter(
        (x): x is string => typeof x === 'string' && x !== '',
      );
      return partes.length > 0 ? `${u} (${partes.join(' · ')})` : u;
    })
    .join(' ');
}
