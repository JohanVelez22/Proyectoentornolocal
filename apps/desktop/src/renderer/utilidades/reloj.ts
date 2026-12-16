/**
 * Lógica pura del Reloj (P10): el cronómetro (con vueltas y precisión de milisegundos), el formato
 * de los tiempos, la hora en otras zonas y cuánto falta para una alarma. Sin DOM ni temporizadores:
 * el reloj (`ahora`) llega por parámetro, así que las pruebas no esperan.
 */

export interface Vuelta {
  n: number;
  /** Tiempo de esta vuelta sola. */
  parcialMs: number;
  /** Tiempo total hasta esta vuelta. */
  totalMs: number;
}

export interface EstadoCronometro {
  /** Tiempo ya acumulado antes de la última vez que se inició. */
  acumuladoMs: number;
  /** Cuándo (reloj monótono) se inició la tanda en curso; null si está en pausa o a cero. */
  inicioMs: number | null;
  vueltas: Vuelta[];
}

export const MAX_VUELTAS = 999;

export const cronometroNuevo = (): EstadoCronometro => ({
  acumuladoMs: 0,
  inicioMs: null,
  vueltas: [],
});

export const corriendo = (e: EstadoCronometro): boolean => e.inicioMs !== null;

/** Tiempo medido hasta `ahora`. */
export function transcurrido(e: EstadoCronometro, ahora: number): number {
  return e.acumuladoMs + (e.inicioMs === null ? 0 : Math.max(0, ahora - e.inicioMs));
}

export function iniciar(e: EstadoCronometro, ahora: number): EstadoCronometro {
  return e.inicioMs === null ? { ...e, inicioMs: ahora } : e;
}

export function pausar(e: EstadoCronometro, ahora: number): EstadoCronometro {
  return e.inicioMs === null ? e : { ...e, acumuladoMs: transcurrido(e, ahora), inicioMs: null };
}

/** Marca una vuelta (solo en marcha; con 999 vueltas ya no admite más). */
export function marcarVuelta(e: EstadoCronometro, ahora: number): EstadoCronometro {
  if (e.inicioMs === null || e.vueltas.length >= MAX_VUELTAS) return e;
  const total = transcurrido(e, ahora);
  const previo = e.vueltas[e.vueltas.length - 1]?.totalMs ?? 0;
  return {
    ...e,
    vueltas: [...e.vueltas, { n: e.vueltas.length + 1, parcialMs: total - previo, totalMs: total }],
  };
}

export const reiniciar = (): EstadoCronometro => cronometroNuevo();

const dos = (n: number): string => String(n).padStart(2, '0');
const tres = (n: number): string => String(n).padStart(3, '0');

/** `mm:ss.mmm`, o `h:mm:ss.mmm` desde la primera hora. */
export function formatoCronometro(ms: number): string {
  const t = Math.max(0, Math.floor(ms));
  const milis = t % 1000;
  const s = Math.floor(t / 1000) % 60;
  const m = Math.floor(t / 60_000) % 60;
  const h = Math.floor(t / 3_600_000);
  return h > 0 ? `${h}:${dos(m)}:${dos(s)}.${tres(milis)}` : `${dos(m)}:${dos(s)}.${tres(milis)}`;
}

/** `h:mm:ss` o `mm:ss` (sin milésimas), para temporizadores. */
export function formatoTemporizador(ms: number): string {
  // Se redondea hacia arriba: con 0,4 s restantes se ve «00:01», no «00:00».
  const t = Math.max(0, Math.ceil(ms / 1000));
  const s = t % 60;
  const m = Math.floor(t / 60) % 60;
  const h = Math.floor(t / 3600);
  return h > 0 ? `${h}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}`;
}

/** Índices (base 0) de la mejor y la peor vuelta; null si hay menos de dos. */
export function extremos(vueltas: readonly Vuelta[]): { mejor: number; peor: number } | null {
  if (vueltas.length < 2) return null;
  let mejor = 0;
  let peor = 0;
  vueltas.forEach((v, i) => {
    if (v.parcialMs < (vueltas[mejor]?.parcialMs ?? Infinity)) mejor = i;
    if (v.parcialMs > (vueltas[peor]?.parcialMs ?? -Infinity)) peor = i;
  });
  return { mejor, peor };
}

/** Las vueltas como texto separado por tabuladores (se pega bien en una hoja de cálculo). */
export function textoDeVueltas(
  vueltas: readonly Vuelta[],
  cabecera: readonly [string, string, string],
): string {
  const filas = vueltas.map(
    (v) => `${v.n}\t${formatoCronometro(v.parcialMs)}\t${formatoCronometro(v.totalMs)}`,
  );
  return [cabecera.join('\t'), ...filas].join('\n');
}

/** Duración de un temporizador a partir de horas, minutos y segundos (null si no es válida). */
export function duracionDe(horas: number, minutos: number, segundos: number): number | null {
  const ms = ((horas * 60 + minutos) * 60 + segundos) * 1000;
  return Number.isFinite(ms) && ms >= 1000 && ms <= 24 * 3_600_000 ? Math.round(ms) : null;
}

/** La hora de pared de `zona` en ese instante, como minutos (sirve para restar dos zonas). */
function minutosDePared(ms: number, zona: string): number {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: zona,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(new Date(ms));
  const v: Record<string, number> = {};
  for (const x of p) if (x.type !== 'literal') v[x.type] = Number(x.value);
  return (
    Date.UTC(
      v['year'] ?? 0,
      (v['month'] ?? 1) - 1,
      v['day'] ?? 1,
      (v['hour'] ?? 0) % 24,
      v['minute'] ?? 0,
    ) / 60_000
  );
}

const zonaDelEquipo = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Desfase de una zona respecto de la de este equipo en minutos (positivo: va por delante). */
export function desfaseRespectoLocal(ms: number, zona: string): number {
  return Math.round(minutosDePared(ms, zona) - minutosDePared(ms, zonaDelEquipo()));
}

/**
 * Día de calendario de `zona` respecto del de este equipo en ese instante: -1 es ayer, 0 hoy y
 * 1 mañana. Se comparan las dos fechas de pared (antes se formateaba «mañana a mediodía de aquí»
 * en la otra zona, y con Tokio desde Bogotá salía «ayer»).
 */
export function diaRespectoLocal(ms: number, zona: string, local = zonaDelEquipo()): -1 | 0 | 1 {
  const dia = (z: string): number => Math.floor(minutosDePared(ms, z) / 1440);
  return Math.sign(dia(zona) - dia(local)) as -1 | 0 | 1;
}

/** `+2 h`, `-5 h 30 min`… */
export function textoDesfase(minutos: number): string {
  const signo = minutos < 0 ? '-' : '+';
  const a = Math.abs(minutos);
  const h = Math.floor(a / 60);
  const m = a % 60;
  return `${signo}${h > 0 ? `${h} h` : ''}${h > 0 && m > 0 ? ' ' : ''}${m > 0 ? `${m} min` : ''}`;
}

/** Cuánto falta hasta `cuando`, en las dos unidades mayores (`2 d 3 h`, `1 h 20 min`, `45 min`). */
export function faltaTexto(cuando: number, ahora: number): string {
  const min = Math.max(0, Math.ceil((cuando - ahora) / 60_000));
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  if (d > 0) return `${d} d${h > 0 ? ` ${h} h` : ''}`;
  if (h > 0) return `${h} h${m > 0 ? ` ${m} min` : ''}`;
  return `${m} min`;
}
