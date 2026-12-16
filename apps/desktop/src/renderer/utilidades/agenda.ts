/**
 * Cálculos puros de la Agenda (P10): la cuadrícula del mes, la semana y el día, qué eventos caen en
 * cada día, la conversión entre los campos de fecha y hora del formulario y un instante, y el
 * filtro de notas. Sin red y sin DOM: se prueban en `agenda-ui.test.ts`.
 *
 * Las fechas son de este equipo (la zona del navegador); los días se cuentan de medianoche a
 * medianoche en esa zona, también cuando un cambio de horario hace un día de 23 o 25 horas.
 */

export interface EventoVista {
  id: string;
  titulo: string;
  inicio: number;
  duracionMin: number;
  todoElDia: boolean;
}

const MIN_MS = 60_000;

/** Medianoche local del día de `ms`. */
export function inicioDelDia(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Medianoche local `n` días después (o antes, con `n` negativo) de la de `ms`. */
export function sumarDias(ms: number, n: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
}

/** Primer día del mes de `ms`, a medianoche local. */
export function inicioDelMes(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

/** El mes `n` meses después (o antes) del de `ms`, en su día 1. */
export function sumarMeses(ms: number, n: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth() + n, 1).getTime();
}

/** Primer día de la semana del locale: 1 = lunes … 7 = domingo (lunes si el motor no lo dice). */
export function primerDiaSemana(locale: string): number {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const f = l.getWeekInfo?.().firstDay ?? l.weekInfo?.firstDay;
    return typeof f === 'number' && f >= 1 && f <= 7 ? f : 1;
  } catch {
    return 1;
  }
}

/** Inicio de la semana (a medianoche) que contiene `ms`; `primer`: 1 = lunes … 7 = domingo. */
export function inicioDeSemana(ms: number, primer: number): number {
  const dia = new Date(ms).getDay() || 7; // 1 = lunes … 7 = domingo
  const atras = (dia - primer + 7) % 7;
  return sumarDias(inicioDelDia(ms), -atras);
}

/** Los 7 días (medianoche) de la semana que contiene `ms`. */
export function diasDeSemana(ms: number, primer: number): number[] {
  const inicio = inicioDeSemana(ms, primer);
  return Array.from({ length: 7 }, (_, i) => sumarDias(inicio, i));
}

/** La cuadrícula del mes: 6 semanas (42 días) desde la semana que contiene el día 1. */
export function cuadriculaDelMes(ms: number, primer: number): number[] {
  const inicio = inicioDeSemana(inicioDelMes(ms), primer);
  return Array.from({ length: 42 }, (_, i) => sumarDias(inicio, i));
}

export const mismoDia = (a: number, b: number): boolean => inicioDelDia(a) === inicioDelDia(b);

export const mismoMes = (a: number, b: number): boolean => {
  const x = new Date(a);
  const y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth();
};

/** Fin (exclusivo) de un evento: un evento sin duración «ocupa» solo su instante. */
export function finDeEvento(e: Pick<EventoVista, 'inicio' | 'duracionMin'>): number {
  return e.inicio + e.duracionMin * MIN_MS;
}

/**
 * Eventos que caen en el día que empieza en `dia` (medianoche local): los que empiezan ese día y
 * los de varios días que lo atraviesan. Primero los de todo el día, luego por hora.
 */
export function eventosDelDia<T extends EventoVista>(eventos: readonly T[], dia: number): T[] {
  const fin = sumarDias(dia, 1);
  return eventos
    .filter((e) => {
      const f = finDeEvento(e);
      // Con duración, el último instante (exclusivo) no cuenta: 00:00 de mañana ya es mañana.
      return e.inicio < fin && (f > dia || (e.duracionMin === 0 && e.inicio >= dia));
    })
    .sort(
      (a, b) =>
        Number(b.todoElDia) - Number(a.todoElDia) ||
        a.inicio - b.inicio ||
        a.id.localeCompare(b.id),
    );
}

// ---------------------------------------------------------------- formulario

const dos = (n: number): string => String(n).padStart(2, '0');

/** `YYYY-MM-DD` local, para un `<input type="date">`. */
export function aCampoFecha(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getFullYear()).padStart(4, '0')}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

/** `HH:MM` local, para un `<input type="time">`. */
export function aCampoHora(ms: number): string {
  const d = new Date(ms);
  return `${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

/** Instante de los campos de fecha y hora, o null si no son una fecha real (31 de febrero…). */
export function desdeCampos(fecha: string, hora: string): number | null {
  const f = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  const h = /^(\d{2}):(\d{2})$/.exec(hora);
  if (!f || !h) return null;
  const [a, m, d, hh, mi] = [f[1], f[2], f[3], h[1], h[2]].map(Number) as [
    number,
    number,
    number,
    number,
    number,
  ];
  if (a < 1970 || a > 2200 || hh > 23 || mi > 59) return null;
  const t = new Date(a, m - 1, d, hh, mi);
  // `new Date` corrige el 31 de febrero en silencio: se descarta lo que no es el mismo día.
  return t.getFullYear() === a && t.getMonth() === m - 1 && t.getDate() === d ? t.getTime() : null;
}

// ---------------------------------------------------------------- notas

export interface NotaVista {
  id: string;
  titulo: string;
  cuerpo: string;
  etiquetas: string[];
  fijada: boolean;
  proyectoId: string | null;
  modificado: number;
}

/** Sin tildes ni mayúsculas, para buscar. */
export const normalizar = (s: string): string =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** El título de la nota o, si no tiene, la primera línea con texto del cuerpo. */
export function tituloDeNota(n: Pick<NotaVista, 'titulo' | 'cuerpo'>, vacio: string): string {
  if (n.titulo.trim()) return n.titulo.trim();
  const linea = n.cuerpo
    .split('\n')
    .map((l) => l.replace(/^[#>*\-\s]+/, '').trim())
    .find(Boolean);
  return linea ? linea.slice(0, 80) : vacio;
}

/**
 * Notas que coinciden con la búsqueda (en título, texto y etiquetas, sin tildes ni mayúsculas) y
 * con la etiqueta elegida. Las ancladas van primero; dentro de cada grupo, la más reciente arriba.
 */
export function filtrarNotas<T extends NotaVista>(
  notas: readonly T[],
  filtro: { consulta: string; etiqueta: string | null },
): T[] {
  const q = normalizar(filtro.consulta.trim());
  return notas
    .filter((n) => {
      if (filtro.etiqueta !== null && !n.etiquetas.includes(filtro.etiqueta)) return false;
      if (!q) return true;
      return normalizar([n.titulo, n.cuerpo, ...n.etiquetas].join('\n')).includes(q);
    })
    .sort((a, b) => Number(b.fijada) - Number(a.fijada) || b.modificado - a.modificado);
}

/** Etiquetas en uso, con cuántas notas tiene cada una, por orden alfabético. */
export function etiquetasEnUso(
  notas: readonly NotaVista[],
): { etiqueta: string; cuenta: number }[] {
  const m = new Map<string, number>();
  for (const n of notas) for (const e of n.etiquetas) m.set(e, (m.get(e) ?? 0) + 1);
  return [...m.entries()]
    .map(([etiqueta, cuenta]) => ({ etiqueta, cuenta }))
    .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta));
}

/** Una etiqueta limpia (sin espacios de más ni la almohadilla de adelante), o null si queda vacía. */
export function limpiarEtiqueta(e: string): string | null {
  const t = e.trim().replace(/^#+/, '').trim().slice(0, 40);
  return t.length > 0 ? t : null;
}

// ---------------------------------------------------------------- duración

/** Duraciones que ofrece el formulario, en minutos (0 = sin duración). */
export const DURACIONES_MIN = [0, 15, 30, 45, 60, 90, 120, 180, 240, 480] as const;

/**
 * Inicio que se propone para un evento nuevo en el día `dia` (medianoche local, en ms): las 9:00,
 * salvo que sea hoy y ya hayan pasado; entonces la siguiente hora en punto (QA 0.2.2, H-19). Si la
 * siguiente hora en punto ya es mañana, las 23:00 de hoy.
 */
export function inicioPropuesto(dia: number, ahora: number = Date.now()): number {
  const nueve = dia + 9 * 3_600_000;
  const finDia = new Date(dia);
  finDia.setDate(finDia.getDate() + 1);
  if (ahora < dia || ahora >= finDia.getTime() || ahora < nueve) return nueve;
  const siguiente = new Date(ahora);
  siguiente.setMinutes(0, 0, 0);
  siguiente.setHours(siguiente.getHours() + 1);
  return siguiente.getTime() < finDia.getTime()
    ? siguiente.getTime()
    : finDia.getTime() - 3_600_000;
}
