import type { AvisoPerfil } from '../perfiles/tipos';

/**
 * Lo que se pidió en un respaldo y no entró, con su motivo. Lo comparten el respaldo en la nube y
 * las copias de seguridad: la ventana y el centro de avisos dicen qué faltó, por qué y cómo
 * resolverlo. Solo nombres de instancias, bases y proyectos: nunca rutas ni el texto de un error.
 */
export const MOTIVOS_FALTANTE = [
  /** La instancia está apagada: sus bases no se pueden volcar. */
  'instancia_apagada',
  /** La instancia está encendida pero no entregó la lista de sus bases. */
  'sin_lista',
  /** El volcado de esa base falló. */
  'volcado_fallo',
  /** No se pudo saber qué instancias y bases hay. */
  'inventario_fallo',
  /** Se pidió la CA y este equipo no tiene una. */
  'sin_ca',
  /** La carpeta del proyecto no se pudo leer. */
  'proyecto_ilegible',
  /** La configuración no se pudo exportar. */
  'config_fallo',
] as const;
export type MotivoFaltante = (typeof MOTIVOS_FALTANTE)[number];

export interface FaltanteRespaldo {
  motivo: MotivoFaltante;
  instancia?: string;
  base?: string;
  proyecto?: string;
}

/** Tope de faltantes que se guardan y se muestran (el resto se cuenta). */
export const MAX_FALTANTES = 50;

const corto = (v: unknown): string => (typeof v === 'string' ? v.slice(0, 128) : '');

/** Los avisos de exportar un perfil que significan «falta algo de lo pedido». */
export function faltantesDeAvisos(avisos: readonly AvisoPerfil[]): FaltanteRespaldo[] {
  const r: FaltanteRespaldo[] = [];
  for (const a of avisos) {
    if (a.codigo === 'base_no_incluida') {
      r.push({
        motivo: 'volcado_fallo',
        instancia: corto(a.datos?.['instancia']),
        base: corto(a.datos?.['base']),
      });
    } else if (a.codigo === 'instancia_no_incluida') {
      r.push({
        motivo: a.datos?.['motivo'] === 'sin_lista' ? 'sin_lista' : 'instancia_apagada',
        instancia: corto(a.datos?.['instancia']),
      });
    } else if (a.codigo === 'sin_ca') r.push({ motivo: 'sin_ca' });
  }
  return r;
}

/** Nombre corto de un faltante: `tienda (mysql@8.4)`, `mysql@8.4`, el proyecto, o nada. */
export function nombreFaltante(f: FaltanteRespaldo): string {
  if (f.base) return f.instancia ? `${f.base} (${f.instancia})` : f.base;
  return f.instancia ?? f.proyecto ?? '';
}

/**
 * Datos cortos para el centro de avisos: cuántos faltan, sus nombres (recortados) y el motivo del
 * primero, que decide el consejo que se muestra.
 */
export function datosAvisoFaltantes(f: readonly FaltanteRespaldo[]): {
  n: number;
  lista: string;
  motivo: MotivoFaltante;
  primero: string;
} {
  const nombres = f.map(nombreFaltante).filter((x) => x !== '');
  let lista = '';
  for (const n of nombres) {
    const siguiente = lista ? `${lista}, ${n}` : n.slice(0, 56);
    if (siguiente.length > 56) {
      lista += '…';
      break;
    }
    lista = siguiente;
  }
  return {
    n: f.length,
    lista: lista || '—',
    motivo: f[0]?.motivo ?? 'volcado_fallo',
    primero: f[0] ? nombreFaltante(f[0]).slice(0, 60) : '',
  };
}

const texto = (v: unknown): v is string => typeof v === 'string' && v.length <= 128;

/** Faltantes leídos de un archivo de estado (uno editado a mano no rompe nada). */
export function leerFaltantes(x: unknown): FaltanteRespaldo[] {
  if (!Array.isArray(x)) return [];
  const r: FaltanteRespaldo[] = [];
  for (const e of x.slice(0, MAX_FALTANTES)) {
    if (typeof e !== 'object' || e === null) continue;
    const o = e as Record<string, unknown>;
    if (!MOTIVOS_FALTANTE.includes(o['motivo'] as MotivoFaltante)) continue;
    r.push({
      motivo: o['motivo'] as MotivoFaltante,
      ...(texto(o['instancia']) ? { instancia: o['instancia'] } : {}),
      ...(texto(o['base']) ? { base: o['base'] } : {}),
      ...(texto(o['proyecto']) ? { proyecto: o['proyecto'] } : {}),
    });
  }
  return r;
}
