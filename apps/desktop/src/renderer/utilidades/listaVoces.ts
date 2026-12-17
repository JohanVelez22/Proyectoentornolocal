import type { EstadoProveedorVoz, EstadoVoz, VozNube, VozWindows } from '@pel/core';
import { PREFIJO_NEURONAL, PREFIJO_WINDOWS, PREFIJOS_PROVEEDOR_VOZ } from './colaLecturaNeuronal';

/**
 * La lista única de voces (P4a): las neuronales locales (Kokoro y Piper), las de Windows sin
 * descarga y las de los proveedores de voz (Azure AI Speech y ElevenLabs), todas con la misma forma
 * para IA › Voz y para Herramientas › Texto a voz. Solo lógica pura: quien la usa trae los datos.
 */
export type ProveedorLista = 'local' | 'windows' | 'azure' | 'elevenlabs';
export const PROVEEDORES_LISTA: readonly ProveedorLista[] = [
  'local',
  'windows',
  'azure',
  'elevenlabs',
];

/** Qué le falta a una voz para sonar (`null` = lista). */
export type FaltaVoz = 'programa' | 'descarga' | 'configurar' | null;

export interface FilaVoz {
  /** Valor con que se guarda como voz de lectura (`neuronal:…`, `windows:…`, `azure:…`, `eleven:…`). */
  clave: string;
  /** Id de la voz para su proveedor. */
  id: string;
  proveedor: ProveedorLista;
  /** El texto sale del equipo con esta voz. */
  nube: boolean;
  nombre: string;
  /** BCP 47 (`es-CO`); `*` = varios idiomas. */
  idioma: string;
  /** Las dos letras del idioma (`es`); `*` = varios idiomas. */
  base: string;
  genero: 'f' | 'm' | null;
  /** Motor o familia (`Kokoro`, `Piper`, `SAPI`, `OneCore`), para el detalle de la fila. */
  motor: string | null;
  recomendada: boolean;
  falta: FaltaVoz;
}

export interface DatosListaVoces {
  /** Estado de Herramientas › Texto a voz (null si aún no se cargó o falló). */
  local: EstadoVoz | null;
  windows: readonly VozWindows[];
  /** Estado de cada proveedor de voz. */
  proveedores: readonly EstadoProveedorVoz[];
  /** Voces ya pedidas al proveedor (solo con el proveedor listo). */
  vocesNube: Partial<Record<'azure' | 'elevenlabs', readonly VozNube[]>>;
}

/** Nombre propio de cada motor de voz local. */
export const NOMBRE_MOTOR_VOZ = {
  kokoro: 'Kokoro',
  supertonic: 'Supertonic',
  piper: 'Piper',
} as const;

const baseDe = (idioma: string): string =>
  idioma === '*' ? '*' : (idioma.toLowerCase().split(/[-_]/)[0] ?? '');

const genero = (g: string | null | undefined): 'f' | 'm' | null =>
  g === 'f' || g === 'm' ? g : g === 'femenino' ? 'f' : g === 'masculino' ? 'm' : null;

/** Todas las voces, sin filtrar ni ordenar. */
export function construirListaVoces(d: DatosListaVoces): FilaVoz[] {
  const filas: FilaVoz[] = [];
  const motorListo = d.local?.motor.instalado === true;
  for (const v of d.local?.voces ?? []) {
    filas.push({
      clave: `${PREFIJO_NEURONAL}${v.id}`,
      id: v.id,
      proveedor: 'local',
      nube: false,
      nombre: v.nombre,
      idioma: v.idioma.replace('_', '-'),
      base: baseDe(v.idioma),
      genero: genero(v.genero),
      motor: NOMBRE_MOTOR_VOZ[v.tipo],
      recomendada: v.recomendada === true,
      falta: !motorListo ? 'programa' : v.instalado ? null : 'descarga',
    });
  }
  for (const v of d.windows) {
    filas.push({
      clave: `${PREFIJO_WINDOWS}${v.id}`,
      id: v.id,
      proveedor: 'windows',
      nube: false,
      nombre: v.nombre,
      idioma: v.idioma,
      base: baseDe(v.idioma),
      genero: v.genero,
      motor: v.origen === 'onecore' ? 'OneCore' : 'SAPI',
      recomendada: false,
      falta: null,
    });
  }
  for (const p of d.proveedores) {
    // Listo: las voces del servicio (si ya se pidieron); si no, las que se enseñan antes.
    const suyas = (p.listo ? d.vocesNube[p.id] : undefined) ?? p.destacadas;
    for (const v of suyas) {
      filas.push({
        clave: `${PREFIJOS_PROVEEDOR_VOZ[p.id]}${v.id}`,
        id: v.id,
        proveedor: p.id,
        nube: true,
        nombre: v.nombre,
        idioma: v.idioma,
        base: baseDe(v.idioma),
        genero: v.genero,
        motor: null,
        recomendada: v.recomendada,
        falta: p.listo ? null : 'configurar',
      });
    }
  }
  return filas;
}

export interface FiltroVoces {
  /** `*` = todos. */
  proveedor: ProveedorLista | '*';
  /** Dos letras; `*` = todos. Las voces de varios idiomas pasan siempre. */
  idioma: string;
  origen: 'local' | 'nube' | '*';
}

export function filtrarVoces(filas: readonly FilaVoz[], f: FiltroVoces): FilaVoz[] {
  return filas.filter(
    (v) =>
      (f.proveedor === '*' || v.proveedor === f.proveedor) &&
      (f.idioma === '*' || v.base === '*' || v.base === f.idioma) &&
      (f.origen === '*' || (f.origen === 'nube') === v.nube),
  );
}

/**
 * Orden de la lista: primero las recomendadas, luego las que ya suenan, luego por proveedor (lo
 * local antes que la nube), por idioma y por nombre.
 */
export function ordenarVoces(filas: readonly FilaVoz[]): FilaVoz[] {
  const p = (v: FilaVoz): number => PROVEEDORES_LISTA.indexOf(v.proveedor);
  return [...filas].sort(
    (a, b) =>
      Number(b.recomendada) - Number(a.recomendada) ||
      Number(a.falta !== null) - Number(b.falta !== null) ||
      p(a) - p(b) ||
      a.idioma.localeCompare(b.idioma) ||
      a.nombre.localeCompare(b.nombre),
  );
}

/** Idiomas (dos letras) que tienen alguna voz en la lista, sin repetir y sin el comodín. */
export function idiomasDeVoces(filas: readonly FilaVoz[]): string[] {
  return [...new Set(filas.map((v) => v.base).filter((b) => b !== '*' && b !== ''))].sort();
}

/** La voz guardada sigue pudiendo sonar (está en la lista y no le falta nada). */
export function vozListaParaUsar(filas: readonly FilaVoz[], clave: string): boolean {
  return filas.some((v) => v.clave === clave && v.falta === null);
}
