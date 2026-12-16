import { reactive } from 'vue';
import type { ModoOcr, PatronOcr } from '@pel/core';

/**
 * Historial de la imagen a texto: las últimas lecturas, SOLO en la memoria de esta sesión (no se
 * escribe nada en disco: el texto de una captura puede ser privado). Se puede borrar y desaparece
 * al cerrar la app. Sobrevive a cambiar de herramienta porque vive en el módulo.
 */
export interface EntradaHistorialOcr {
  id: number;
  fecha: Date;
  nombre: string;
  texto: string;
  confianza: number;
  modo: ModoOcr;
}

export const MAX_HISTORIAL_OCR = 10;
/** Caracteres que se guardan de cada lectura (el resto no cabe en un historial). */
const MAX_TEXTO_HISTORIAL = 20_000;

export const historialOcr = reactive<EntradaHistorialOcr[]>([]);
let siguiente = 1;

export function agregarHistorialOcr(e: Omit<EntradaHistorialOcr, 'id' | 'fecha'>): void {
  if (e.texto.trim() === '') return;
  historialOcr.unshift({
    ...e,
    texto: e.texto.slice(0, MAX_TEXTO_HISTORIAL),
    id: siguiente++,
    fecha: new Date(),
  });
  historialOcr.splice(MAX_HISTORIAL_OCR);
}

export function borrarHistorialOcr(): void {
  historialOcr.splice(0);
}

/** Primera línea con texto, recortada, para la lista. */
export function resumenOcr(texto: string, max = 60): string {
  const l =
    texto
      .split('\n')
      .find((x) => x.trim() !== '')
      ?.trim() ?? '';
  return l.length > max ? `${l.slice(0, max - 1)}…` : l;
}

/** Preferencias de la herramienta (comodidad de este equipo; si falla el almacenamiento, por omisión). */
export interface PreferenciasOcr {
  modo: ModoOcr;
  preprocesar: boolean;
  codigos: boolean;
  copiarAuto: boolean;
  listaBlanca: string;
  patron: PatronOcr;
  corregir: boolean;
}

export const PREFERENCIAS_OCR_DEFECTO: PreferenciasOcr = {
  modo: 'texto',
  preprocesar: true,
  codigos: true,
  copiarAuto: false,
  listaBlanca: 'A-Z0-9-',
  patron: 'alfanumerico',
  corregir: true,
};

const CLAVE = 'wolfcore.ocr.preferencias';
const MODOS: readonly string[] = ['texto', 'codigo', 'tabla', 'linea'];
const PATRONES: readonly string[] = ['alfanumerico', 'digitos', 'letras'];

export function leerPreferenciasOcr(): PreferenciasOcr {
  const p = { ...PREFERENCIAS_OCR_DEFECTO };
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(CLAVE) ?? 'null') as Partial<
      Record<keyof PreferenciasOcr, unknown>
    > | null;
    if (!v || typeof v !== 'object') return p;
    if (typeof v.modo === 'string' && MODOS.includes(v.modo)) p.modo = v.modo as ModoOcr;
    if (typeof v.patron === 'string' && PATRONES.includes(v.patron)) {
      p.patron = v.patron as PatronOcr;
    }
    for (const k of ['preprocesar', 'codigos', 'copiarAuto', 'corregir'] as const) {
      if (typeof v[k] === 'boolean') p[k] = v[k];
    }
    if (typeof v.listaBlanca === 'string' && v.listaBlanca.length <= 200) {
      p.listaBlanca = v.listaBlanca;
    }
  } catch {
    // almacenamiento no disponible o dañado: por omisión
  }
  return p;
}

export function guardarPreferenciasOcr(p: PreferenciasOcr): void {
  try {
    globalThis.localStorage?.setItem(CLAVE, JSON.stringify(p));
  } catch {
    // sin almacenamiento: no pasa nada
  }
}
