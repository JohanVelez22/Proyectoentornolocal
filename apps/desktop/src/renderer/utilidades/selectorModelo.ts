import type { EstadoLobo } from '../../shared/api';

/**
 * Selector de modelo de IA (G1c), compartido por Lobo y, más adelante, por el Chat. Funciones puras:
 * qué hay elegido, qué se está usando de verdad y qué hay que decirle a la persona si no hay modelo.
 */
export type SeleccionModeloIa =
  | { tipo: 'auto' }
  | { tipo: 'local'; motor: 'ollama' | 'lmstudio'; modelo: string }
  | { tipo: 'proveedor'; id: string };

export const SELECCION_AUTO: SeleccionModeloIa = { tipo: 'auto' };

/** Valor de una opción del `<select>` (el nombre del modelo puede llevar «:», así que se parte con cuidado). */
export function valorOpcion(s: SeleccionModeloIa): string {
  if (s.tipo === 'auto') return 'auto';
  if (s.tipo === 'local') return `local:${s.motor}:${s.modelo}`;
  return `prov:${s.id}`;
}

export function leerOpcion(valor: string): SeleccionModeloIa {
  if (valor.startsWith('prov:')) return { tipo: 'proveedor', id: valor.slice(5) };
  const m = /^local:(ollama|lmstudio):(.+)$/.exec(valor);
  if (m) return { tipo: 'local', motor: m[1] as 'ollama' | 'lmstudio', modelo: m[2]! };
  return SELECCION_AUTO;
}

/** ¿La elección sigue existiendo en lo que hay ahora? Si no, vuelve a «Automático». */
export function seleccionVigente(s: SeleccionModeloIa, e: EstadoLobo | null): SeleccionModeloIa {
  if (!e) return s;
  if (s.tipo === 'local') {
    return (e.locales ?? []).some((l) => l.motor === s.motor && l.modelo === s.modelo)
      ? s
      : SELECCION_AUTO;
  }
  if (s.tipo === 'proveedor') {
    return e.proveedores.some((p) => p.id === s.id) ? s : SELECCION_AUTO;
  }
  return s;
}

export type ProblemaModelo = 'ollamaApagado' | 'sinModelos';

export interface UsoModelo {
  /** Lo que se usaría ahora (null si no hay con qué responder). */
  usando: { nombre: string; modelo: string | null; local: boolean } | null;
  /** Qué falta si no se puede usar un modelo local. */
  problema: ProblemaModelo | null;
}

export function usoDelModelo(s: SeleccionModeloIa, e: EstadoLobo | null): UsoModelo {
  if (!e) return { usando: null, problema: null };
  if (s.tipo === 'proveedor') {
    const p = e.proveedores.find((x) => x.id === s.id);
    return p
      ? { usando: { nombre: p.nombre, modelo: p.modelo, local: !p.sale }, problema: null }
      : { usando: null, problema: null };
  }
  if (s.tipo === 'local') {
    const l = (e.locales ?? []).find((x) => x.motor === s.motor && x.modelo === s.modelo);
    if (l) {
      return {
        usando: {
          nombre: l.motor === 'ollama' ? 'Ollama' : 'LM Studio',
          modelo: l.modelo,
          local: true,
        },
        problema: null,
      };
    }
  }
  // Automático (o un local que ya no está): el primero disponible.
  const primero = e.local.modelo
    ? (e.locales ?? []).find((l) => l.modelo === e.local.modelo)
    : undefined;
  if (e.local.disponible && e.local.modelo) {
    return {
      usando: {
        nombre: primero?.motor === 'lmstudio' ? 'LM Studio' : 'Ollama',
        modelo: e.local.modelo,
        local: true,
      },
      problema: null,
    };
  }
  return { usando: null, problema: e.ollama === 'apagado' ? 'ollamaApagado' : 'sinModelos' };
}

const CLAVE_ALMACEN = 'wolfcore.modeloIa.lobo';

/** La elección se recuerda por persona en este equipo (nunca nada secreto): sin almacén, «Automático». */
export function cargarSeleccion(almacen: Pick<Storage, 'getItem'> | null): SeleccionModeloIa {
  try {
    const crudo = almacen?.getItem(CLAVE_ALMACEN);
    if (!crudo) return SELECCION_AUTO;
    const o = JSON.parse(crudo) as Record<string, unknown>;
    if (
      o.tipo === 'local' &&
      (o.motor === 'ollama' || o.motor === 'lmstudio') &&
      typeof o.modelo === 'string'
    ) {
      return { tipo: 'local', motor: o.motor, modelo: o.modelo.slice(0, 128) };
    }
    if (o.tipo === 'proveedor' && typeof o.id === 'string')
      return { tipo: 'proveedor', id: o.id.slice(0, 40) };
  } catch {
    /* almacén ilegible: Automático */
  }
  return SELECCION_AUTO;
}

export function guardarSeleccion(
  almacen: Pick<Storage, 'setItem'> | null,
  s: SeleccionModeloIa,
): void {
  try {
    almacen?.setItem(CLAVE_ALMACEN, JSON.stringify(s));
  } catch {
    /* sin almacén: no se recuerda */
  }
}
