import type { ConfigCopias } from './tipos';

/**
 * Cuándo toca una copia programada (hora local). Sin estado ni temporizadores: el servicio lo
 * consulta al abrir la app y en cada vuelta de su temporizador.
 */
type Programa = Pick<ConfigCopias, 'frecuencia' | 'hora' | 'dia'>;

export const HORA_VALIDA = /^([01]\d|2[0-3]):([0-5]\d)$/;

function horaMinuto(hora: string): [number, number] {
  const m = HORA_VALIDA.exec(hora);
  return m ? [Number(m[1]), Number(m[2])] : [13, 0];
}

/** La franja más reciente que ya pasó (o es ahora), o null si es manual. */
export function ultimaFranja(p: Programa, ahora: Date): Date | null {
  if (p.frecuencia === 'manual') return null;
  const [h, m] = horaMinuto(p.hora);
  const f = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), h, m, 0, 0);
  if (p.frecuencia === 'diaria') {
    if (f.getTime() > ahora.getTime()) f.setDate(f.getDate() - 1);
    return f;
  }
  const atras = (f.getDay() - p.dia + 7) % 7;
  f.setDate(f.getDate() - atras);
  if (f.getTime() > ahora.getTime()) f.setDate(f.getDate() - 7);
  return f;
}

/** La próxima franja estrictamente posterior a `ahora`, o null si es manual. */
export function proximaFranja(p: Programa, ahora: Date): Date | null {
  const u = ultimaFranja(p, ahora);
  if (!u) return null;
  const f = new Date(u);
  f.setDate(f.getDate() + (p.frecuencia === 'diaria' ? 1 : 7));
  return f;
}

/**
 * ¿Hay una copia pendiente? Sí si la última franja pasó después del último intento y después de
 * que se eligió el programa (`desde`): una franja de antes de programarlo no cuenta, y una que
 * pasó con la app cerrada se copia al abrir.
 */
export function copiaPendiente(
  p: Programa,
  ultimoIntento: Date | null,
  desde: Date | null,
  ahora: Date,
): boolean {
  const u = ultimaFranja(p, ahora);
  if (!u) return false;
  const limite = Math.max(ultimoIntento?.getTime() ?? 0, desde?.getTime() ?? 0);
  return u.getTime() > limite;
}
