/**
 * Plantillas propias de «Crear scripts»: las reglas puras (nombres, cuerpos por familia, la
 * versión que toca a cada extensión y el esqueleto de una plantilla nueva). Sin Node: también las
 * usa la ventana (se exportan en `cliente.ts`).
 *
 * Una plantilla propia guarda un cuerpo por FAMILIA, no por extensión: `.bat` y `.cmd` comparten
 * el de `batch`; `.ps1` usa `powershell`; `.sh` y `.command` comparten el de `posix`.
 */

import { familiaDe, MAX_BYTES_SCRIPT, type FamiliaScript, type TipoScript } from './tipos';

export const FAMILIAS_SCRIPT = [
  'batch',
  'powershell',
  'posix',
] as const satisfies readonly FamiliaScript[];

export const esFamiliaScript = (v: unknown): v is FamiliaScript =>
  typeof v === 'string' && (FAMILIAS_SCRIPT as readonly string[]).includes(v);

export const LIMITES_PROPIAS = {
  /** Largo del nombre (caracteres). */
  nombre: 80,
  /** Largo de la descripción (caracteres). */
  descripcion: 300,
  /** Cuántas plantillas propias como mucho. */
  maximo: 100,
  /** Lo que pueden ocupar entre todas (bytes de sus cuerpos). */
  bytesTotal: 8 * 1024 * 1024,
  /** Tamaño máximo del archivo que se importa. */
  bytesImportar: 4 * 1024 * 1024,
} as const;

/** Las familias más parecidas a cada una, para empezar desde otra versión si falta la suya. */
const CERCANAS: Readonly<Record<FamiliaScript, readonly FamiliaScript[]>> = {
  batch: ['powershell', 'posix'],
  powershell: ['batch', 'posix'],
  posix: ['powershell', 'batch'],
};

const bytesUtf8 = (s: string): number => new TextEncoder().encode(s).length;

// eslint-disable-next-line no-control-regex -- un nombre o una descripción nunca llevan controles
const CONTROLES = /[\x00-\x1f\x7f\u2028\u2029]/;

/** Nombre de una plantilla: una línea, sin controles, de 1 a 80 caracteres (o null si no sirve). */
export function limpiarNombrePropia(v: unknown): string | null {
  if (typeof v !== 'string' || CONTROLES.test(v)) return null;
  const t = v.replace(/\s+/g, ' ').trim();
  return t.length >= 1 && t.length <= LIMITES_PROPIAS.nombre ? t : null;
}

/** Descripción: una línea, sin controles, hasta 300 caracteres (vacía vale). */
export function limpiarDescripcionPropia(v: unknown): string | null {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string' || CONTROLES.test(v)) return null;
  const t = v.replace(/\s+/g, ' ').trim();
  return t.length <= LIMITES_PROPIAS.descripcion ? t : null;
}

/** El cuerpo de un script: texto no vacío, sin `\0`, de hasta 512 KB. */
export const cuerpoValidoPropia = (v: unknown): v is string =>
  typeof v === 'string' &&
  v.trim() !== '' &&
  !v.includes('\0') &&
  v.length <= MAX_BYTES_SCRIPT &&
  bytesUtf8(v) <= MAX_BYTES_SCRIPT;

/** Bytes que ocupan los cuerpos de una plantilla. */
export const bytesCuerpos = (cuerpos: Partial<Record<FamiliaScript, string>>): number =>
  FAMILIAS_SCRIPT.reduce((a, f) => a + (cuerpos[f] ? bytesUtf8(cuerpos[f]) : 0), 0);

/**
 * Un nombre que no choque con los que ya hay (sin distinguir mayúsculas): «Copia», «Copia (2)»,
 * «Copia (3)»… recortando la base si hace falta para no pasar de 80 caracteres.
 */
export function nombreLibrePropia(nombre: string, ocupados: Iterable<string>): string {
  const usados = new Set([...ocupados].map((n) => n.toLocaleLowerCase()));
  if (!usados.has(nombre.toLocaleLowerCase())) return nombre;
  const base = nombre.replace(/\s\(\d{1,3}\)$/, '');
  for (let i = 2; i < 1000; i++) {
    const sufijo = ` (${i})`;
    const candidato = `${base.slice(0, LIMITES_PROPIAS.nombre - sufijo.length).trimEnd()}${sufijo}`;
    if (!usados.has(candidato.toLocaleLowerCase())) return candidato;
  }
  return `${base.slice(0, LIMITES_PROPIAS.nombre - 8)} (${Date.now() % 100000})`;
}

export type CuerpoParaTipo =
  /** La plantilla tiene versión para esta familia. */
  | { exacto: true; familia: FamiliaScript; contenido: string }
  /** No la tiene: este es el cuerpo de la familia más cercana (hay que adaptarlo). */
  | { exacto: false; familia: FamiliaScript; desde: FamiliaScript; contenido: string };

/**
 * El cuerpo que toca a un tipo de script: el de su familia si existe; si no, el de la más
 * parecida (`exacto: false`) para que la persona lo adapte o se lo pida a la IA. Null si la
 * plantilla no tiene ningún cuerpo.
 */
export function cuerpoParaTipo(
  plantilla: { cuerpos: Partial<Record<FamiliaScript, string>> },
  tipo: TipoScript,
): CuerpoParaTipo | null {
  const familia = familiaDe(tipo);
  const propio = plantilla.cuerpos[familia];
  if (propio) return { exacto: true, familia, contenido: propio };
  for (const otra of CERCANAS[familia]) {
    const c = plantilla.cuerpos[otra];
    if (c) return { exacto: false, familia, desde: otra, contenido: c };
  }
  return null;
}

/** Tipos de script de una familia (para decir «versiones: .bat/.cmd, .sh»). */
export const TIPOS_DE_FAMILIA: Readonly<Record<FamiliaScript, readonly TipoScript[]>> = {
  batch: ['bat', 'cmd'],
  powershell: ['ps1'],
  posix: ['sh', 'command'],
};

/**
 * Esqueleto para empezar una plantilla en blanco: la cabecera que cada shell necesita, un
 * comentario y una línea que saluda. `comentario` y `saludo` los da la ventana en su idioma.
 */
export function esqueletoScript(tipo: TipoScript, comentario: string, saludo: string): string {
  const linea = (s: string): string => s.replace(/[\r\n]+/g, ' ').slice(0, 200);
  const c = linea(comentario);
  const s = linea(saludo);
  switch (familiaDe(tipo)) {
    case 'batch':
      return `@echo off\nREM ${c}\nsetlocal\n\necho ${s.replace(/[&|<>^%]/g, '')}\n\nendlocal\n`;
    case 'powershell':
      return `# ${c}\n$ErrorActionPreference = 'Stop'\n\nWrite-Host '${s.replace(/'/g, "''")}'\n`;
    default:
      return `#!/bin/bash\n# ${c}\nset -euo pipefail\n\necho '${s.replace(/'/g, "'\\''")}'\n`;
  }
}
