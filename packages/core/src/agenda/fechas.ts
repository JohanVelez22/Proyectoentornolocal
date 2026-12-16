/**
 * Aritmética de fechas de la Agenda y del Reloj, sin dependencias: horas de pared en una zona IANA,
 * repeticiones (diaria, semanal, mensual) y la hora de pared que no existe (salto de primavera) o
 * que ocurre dos veces (retroceso de otoño).
 *
 * Una repetición «a las 09:00» conserva la HORA DE PARED de la zona del recordatorio: después del
 * cambio de horario sigue siendo a las 09:00, no una hora más temprano o tarde. Todo es puro: la
 * zona y el reloj llegan por parámetro (las pruebas fijan ambos).
 */

export const REPETICIONES = ['ninguna', 'diaria', 'semanal', 'mensual'] as const;
export type Repeticion = (typeof REPETICIONES)[number];

const DIA_MS = 86_400_000;

export interface PartesLocales {
  a: number;
  m: number;
  d: number;
  h: number;
  mi: number;
  s: number;
  /** 0 = domingo … 6 = sábado. */
  dow: number;
}

const formateadores = new Map<string, Intl.DateTimeFormat>();

/** ¿Es un nombre de zona IANA que este motor conoce? */
export function zonaValida(zona: string): boolean {
  if (typeof zona !== 'string' || zona.length === 0 || zona.length > 64) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zona });
    return true;
  } catch {
    return false;
  }
}

/** Zona horaria de este equipo (cae en UTC si el motor no la informa). */
export function zonaLocal(): string {
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return z && zonaValida(z) ? z : 'UTC';
  } catch {
    return 'UTC';
  }
}

function formateador(zona: string): Intl.DateTimeFormat {
  let f = formateadores.get(zona);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zona,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      weekday: 'short',
    });
    formateadores.set(zona, f);
  }
  return f;
}

const DIAS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Fecha y hora de pared de un instante en una zona. */
export function partesEnZona(ms: number, zona: string): PartesLocales {
  const r: Record<string, string> = {};
  for (const p of formateador(zona).formatToParts(new Date(ms))) r[p.type] = p.value;
  return {
    a: Number(r['year']),
    m: Number(r['month']),
    d: Number(r['day']),
    h: Number(r['hour']) % 24,
    mi: Number(r['minute']),
    s: Number(r['second']),
    dow: Math.max(0, DIAS.indexOf(r['weekday'] ?? '')),
  };
}

/** Minutos que la zona adelanta respecto de UTC en ese instante (puede ser negativo). */
function desfaseMs(ms: number, zona: string): number {
  const p = partesEnZona(ms, zona);
  return Date.UTC(p.a, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000;
}

/**
 * Instante de una hora de pared en la zona. Si esa hora no existe (salto de primavera) se toma la
 * siguiente que sí existe; si ocurre dos veces (retroceso de otoño) se toma la primera.
 */
export function instanteDeLocal(
  a: number,
  m: number,
  d: number,
  h: number,
  mi: number,
  zona: string,
  s = 0,
): number {
  const supuesto = Date.UTC(a, m - 1, d, h, mi, s);
  const antes = supuesto - desfaseMs(supuesto - DIA_MS, zona);
  const despues = supuesto - desfaseMs(supuesto + DIA_MS, zona);
  const coincide = (t: number): boolean => {
    const p = partesEnZona(t, zona);
    return p.a === a && p.m === m && p.d === d && p.h === h && p.mi === mi;
  };
  const validos = [antes, despues].filter(coincide);
  if (validos.length > 0) return Math.min(...validos);
  // La hora no existe: con el desfase de antes del salto cae en la hora siguiente que sí existe.
  return antes;
}

/** Último día del mes `m` (1 a 12) del año `a`. */
export function diasDelMes(a: number, m: number): number {
  return new Date(Date.UTC(a, m, 0)).getUTCDate();
}

/** La ocurrencia número `k` (0 = la primera) de una repetición que empieza en `inicio`. */
export function ocurrencia(inicio: number, repetir: Repeticion, k: number, zona: string): number {
  if (repetir === 'ninguna' || k === 0) return inicio;
  const p = partesEnZona(inicio, zona);
  if (repetir === 'mensual') {
    const total = p.a * 12 + (p.m - 1) + k;
    const a = Math.floor(total / 12);
    const m = (total % 12) + 1;
    // El día se recorta al largo del mes (31 de enero → 28 de febrero) pero siempre se parte del
    // día original: 31 de enero, 28 de febrero, 31 de marzo.
    const d = Math.min(p.d, diasDelMes(a, m));
    return instanteDeLocal(a, m, d, p.h, p.mi, zona, p.s);
  }
  const paso = repetir === 'diaria' ? k : 7 * k;
  const base = new Date(Date.UTC(p.a, p.m - 1, p.d + paso));
  return instanteDeLocal(
    base.getUTCFullYear(),
    base.getUTCMonth() + 1,
    base.getUTCDate(),
    p.h,
    p.mi,
    zona,
    p.s,
  );
}

const MAX_BUSQUEDA = 20_000;

/**
 * Primera ocurrencia ESTRICTAMENTE posterior a `despuesDe`, o null si no hay (sin repetición y
 * ya pasó). Nunca recorre más de `MAX_BUSQUEDA` pasos.
 */
export function proximaOcurrencia(
  inicio: number,
  repetir: Repeticion,
  zona: string,
  despuesDe: number,
): number | null {
  if (repetir === 'ninguna') return inicio > despuesDe ? inicio : null;
  if (inicio > despuesDe) return inicio;
  const dias = (despuesDe - inicio) / DIA_MS;
  // El mes se cuenta LARGO (31 días): así el estimado nunca pasa de la ocurrencia que toca. Con 28,
  // una serie mensual de tres años o más empezaba ya en el futuro y se saltaba meses.
  const unidad = repetir === 'diaria' ? 1 : repetir === 'semanal' ? 7 : 31;
  // Un punto de partida un poco antes del estimado; después se avanza de uno en uno.
  let k = Math.max(0, Math.floor(dias / unidad) - 2);
  for (let i = 0; i < MAX_BUSQUEDA; i++, k++) {
    const t = ocurrencia(inicio, repetir, k, zona);
    if (t > despuesDe) return t;
  }
  return null;
}

/** Cuántas ocurrencias (incluida la primera) caen en `[inicio, hasta]`, con un tope. */
export function ocurrenciasHasta(
  inicio: number,
  repetir: Repeticion,
  zona: string,
  hasta: number,
  tope: number,
): number[] {
  const r: number[] = [];
  for (let k = 0; r.length < tope; k++) {
    const t = ocurrencia(inicio, repetir, k, zona);
    if (t > hasta) break;
    r.push(t);
    if (repetir === 'ninguna') break;
  }
  return r;
}

/** El texto sin la marca de orden de bytes (BOM) del principio, si la trae. */
export function sinBom(texto: string): string {
  return texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto;
}

/** `HH:MM` → minutos desde la medianoche, o null si no es una hora válida. */
export function minutosDeHora(hora: string): number | null {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hora);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/**
 * Próximo disparo de una alarma de hora fija: la primera hora de pared `hora` posterior a
 * `despuesDe` en un día de la semana de `dias` (0 = domingo; vacío = cualquier día).
 */
export function proximaAlarma(
  hora: string,
  dias: readonly number[],
  zona: string,
  despuesDe: number,
): number | null {
  const min = minutosDeHora(hora);
  if (min === null) return null;
  const hoy = partesEnZona(despuesDe, zona);
  for (let i = 0; i <= 8; i++) {
    const f = new Date(Date.UTC(hoy.a, hoy.m - 1, hoy.d + i));
    if (dias.length > 0 && !dias.includes(f.getUTCDay())) continue;
    const t = instanteDeLocal(
      f.getUTCFullYear(),
      f.getUTCMonth() + 1,
      f.getUTCDate(),
      Math.floor(min / 60),
      min % 60,
      zona,
    );
    if (t > despuesDe) return t;
  }
  return null;
}
