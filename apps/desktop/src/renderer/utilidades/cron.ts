/**
 * Cron (P8): lee una expresión de cinco campos (la de crontab y la de Laravel), la explica por
 * partes, calcula las próximas ejecuciones en la hora local de una zona y arma la línea del
 * programador de Laravel. Puro y sin textos: la pantalla pone las palabras en cada idioma.
 *
 * Dialecto: el de cron clásico. `*`, listas `1,15`, rangos `1-5`, pasos (asterisco/5, `10-40/10` y
 * `5/15`); nombres en inglés de mes (JAN…DEC) y de día (SUN…SAT); 0 y 7 son domingo; y los atajos
 * `@hourly`, `@daily`, `@weekly`, `@monthly` y `@yearly`. No admite segundos ni la sintaxis de
 * Quartz (`?`, `L`, `W`, `#`): se dice con claridad en vez de adivinar.
 */

export const CAMPOS_CRON = ['minuto', 'hora', 'diaMes', 'mes', 'diaSemana'] as const;
export type CampoCron = (typeof CAMPOS_CRON)[number];

const LIMITES: Readonly<Record<CampoCron, readonly [number, number]>> = {
  minuto: [0, 59],
  hora: [0, 23],
  diaMes: [1, 31],
  mes: [1, 12],
  diaSemana: [0, 7],
};

const NOMBRES: Readonly<Partial<Record<CampoCron, readonly string[]>>> = {
  mes: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  diaSemana: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
};

const ATAJOS: Readonly<Record<string, string>> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

/** Tope de lo que se lee: una expresión real no pasa de unas decenas de caracteres. */
export const MAX_LARGO_CRON = 200;

export type CodigoErrorCron =
  'vacia' | 'larga' | 'campos' | 'reboot' | 'quartz' | 'valor' | 'fuera' | 'rango' | 'paso';

export interface ErrorCron {
  codigo: CodigoErrorCron;
  /** Campo con el problema (si es de un campo). */
  campo?: CampoCron;
  /** Trozo que no se entendió. */
  texto?: string;
  /** Cuántos campos se encontraron (`campos`). */
  cuantos?: number;
  /** Límites del campo (`fuera`). */
  minimo?: number;
  maximo?: number;
}

/** Un trozo de un campo, entre comas. */
export interface ParteCron {
  tipo: 'todos' | 'cada' | 'valor' | 'rango' | 'rangoCada';
  desde: number;
  hasta: number;
  paso: number;
}

export interface CampoAnalizado {
  campo: CampoCron;
  texto: string;
  partes: ParteCron[];
  /** Valores que cumple, ordenados y sin repetir (el día de la semana, de 0 a 6). */
  valores: number[];
  /** El campo empieza por `*`: no restringe (así lo decide cron al combinar los dos días). */
  libre: boolean;
}

export interface CronAnalizado {
  /** Los cinco campos, separados por un espacio (un atajo ya viene traducido). */
  expresion: string;
  /** Atajo escrito (`@daily`), o null. */
  atajo: string | null;
  campos: Record<CampoCron, CampoAnalizado>;
}

export type ResultadoCron = { ok: true; cron: CronAnalizado } | { ok: false; error: ErrorCron };

class Fallo extends Error {
  constructor(readonly error: ErrorCron) {
    super(error.codigo);
  }
}

function numero(texto: string, campo: CampoCron): number {
  if (/^\d{1,4}$/.test(texto)) return Number(texto);
  const i = NOMBRES[campo]?.indexOf(texto.toUpperCase()) ?? -1;
  if (i < 0) throw new Fallo({ codigo: 'valor', campo, texto });
  return campo === 'mes' ? i + 1 : i;
}

function enLimites(n: number, campo: CampoCron): number {
  const [minimo, maximo] = LIMITES[campo];
  if (n < minimo || n > maximo)
    throw new Fallo({ codigo: 'fuera', campo, texto: String(n), minimo, maximo });
  return n;
}

function parte(texto: string, campo: CampoCron): ParteCron {
  const [minimo, maximo] = LIMITES[campo];
  const trozos = texto.split('/');
  const base = trozos[0] ?? '';
  if (trozos.length > 2 || base === '') throw new Fallo({ codigo: 'valor', campo, texto });
  let paso = 1;
  if (trozos.length === 2) {
    const p = trozos[1] ?? '';
    if (!/^\d{1,4}$/.test(p) || Number(p) < 1 || Number(p) > maximo - minimo + 1)
      throw new Fallo({ codigo: 'paso', campo, texto });
    paso = Number(p);
  }
  const conPaso = trozos.length === 2;
  if (base === '*') {
    return { tipo: conPaso && paso > 1 ? 'cada' : 'todos', desde: minimo, hasta: maximo, paso };
  }
  const extremos = base.split('-');
  if (extremos.length > 2 || extremos.some((x) => x === ''))
    throw new Fallo({ codigo: 'valor', campo, texto });
  const desde = enLimites(numero(extremos[0] ?? '', campo), campo);
  if (extremos.length === 1) {
    // «5/15»: desde 5 hasta el final, de 15 en 15.
    return conPaso
      ? { tipo: 'rangoCada', desde, hasta: maximo, paso }
      : { tipo: 'valor', desde, hasta: desde, paso: 1 };
  }
  const hasta = enLimites(numero(extremos[1] ?? '', campo), campo);
  if (hasta < desde) throw new Fallo({ codigo: 'rango', campo, texto });
  return { tipo: conPaso && paso > 1 ? 'rangoCada' : 'rango', desde, hasta, paso };
}

function campoDe(texto: string, campo: CampoCron): CampoAnalizado {
  const partes = texto.split(',').map((t) => parte(t, campo));
  const valores = new Set<number>();
  for (const p of partes) {
    for (let n = p.desde; n <= p.hasta; n += p.paso) {
      valores.add(campo === 'diaSemana' && n === 7 ? 0 : n);
    }
  }
  return {
    campo,
    texto,
    partes,
    valores: [...valores].sort((a, b) => a - b),
    libre: texto.startsWith('*'),
  };
}

/** Lee la expresión; si algo no se entiende, dice qué y en qué campo. */
export function analizarCron(entrada: string): ResultadoCron {
  const limpio = entrada.trim().replace(/\s+/g, ' ');
  if (limpio === '') return { ok: false, error: { codigo: 'vacia' } };
  if (limpio.length > MAX_LARGO_CRON) return { ok: false, error: { codigo: 'larga' } };
  let atajo: string | null = null;
  let expresion = limpio;
  if (limpio.startsWith('@')) {
    const clave = limpio.toLowerCase();
    if (clave === '@reboot') return { ok: false, error: { codigo: 'reboot' } };
    const traducido = Object.hasOwn(ATAJOS, clave) ? ATAJOS[clave] : undefined;
    if (!traducido) return { ok: false, error: { codigo: 'valor', texto: limpio } };
    atajo = clave;
    expresion = traducido;
  }
  const trozos = expresion.split(' ');
  if (trozos.length !== 5)
    return { ok: false, error: { codigo: 'campos', cuantos: trozos.length } };
  try {
    const campos = {} as Record<CampoCron, CampoAnalizado>;
    CAMPOS_CRON.forEach((campo, i) => {
      const texto = trozos[i] ?? '';
      if (/[?#]/.test(texto) || /^(L|LW|L-\d+|\d+[LW])$/i.test(texto))
        throw new Fallo({ codigo: 'quartz', campo, texto });
      campos[campo] = campoDe(texto, campo);
    });
    return { ok: true, cron: { expresion, atajo, campos } };
  } catch (e) {
    if (e instanceof Fallo) return { ok: false, error: e.error };
    throw e;
  }
}

/** Forma corriente de la expresión, para decirla en una frase (o `general` si no es ninguna). */
export type ResumenCron =
  | { tipo: 'cadaMinuto' }
  | { tipo: 'cadaNMinutos'; n: number }
  | { tipo: 'cadaHora'; minuto: number }
  | { tipo: 'cadaNHoras'; n: number; minuto: number }
  | { tipo: 'diario'; hora: number; minuto: number }
  | { tipo: 'semanal'; dias: number[]; hora: number; minuto: number }
  | { tipo: 'mensual'; dia: number; hora: number; minuto: number }
  | { tipo: 'anual'; mes: number; dia: number; hora: number; minuto: number }
  | { tipo: 'general' };

const unico = (c: CampoAnalizado): number | null =>
  c.partes.length === 1 && c.partes[0]?.tipo === 'valor' ? (c.valores[0] ?? null) : null;
const esTodos = (c: CampoAnalizado): boolean => c.texto === '*';
const pasoDe = (c: CampoAnalizado): number | null =>
  c.partes.length === 1 && c.partes[0]?.tipo === 'cada' ? c.partes[0].paso : null;

export function resumirCron(cron: CronAnalizado): ResumenCron {
  const { minuto, hora, diaMes, mes, diaSemana } = cron.campos;
  const m = unico(minuto);
  const h = unico(hora);
  const d = unico(diaMes);
  const fechaLibre = esTodos(diaMes) && esTodos(mes) && esTodos(diaSemana);
  if (fechaLibre && esTodos(hora)) {
    if (esTodos(minuto)) return { tipo: 'cadaMinuto' };
    const n = pasoDe(minuto);
    if (n !== null) return { tipo: 'cadaNMinutos', n };
    if (m !== null) return { tipo: 'cadaHora', minuto: m };
  }
  if (m === null) return { tipo: 'general' };
  const nHoras = pasoDe(hora);
  if (fechaLibre && nHoras !== null) return { tipo: 'cadaNHoras', n: nHoras, minuto: m };
  if (h === null) return { tipo: 'general' };
  if (fechaLibre) return { tipo: 'diario', hora: h, minuto: m };
  if (esTodos(diaMes) && esTodos(mes))
    return { tipo: 'semanal', dias: diaSemana.valores, hora: h, minuto: m };
  if (d !== null && esTodos(diaSemana)) {
    if (esTodos(mes)) return { tipo: 'mensual', dia: d, hora: h, minuto: m };
    const elMes = unico(mes);
    if (elMes !== null) return { tipo: 'anual', mes: elMes, dia: d, hora: h, minuto: m };
  }
  return { tipo: 'general' };
}

/**
 * Lo que la frase del resumen callaría y conviene decir aparte:
 * - «cada N minutos/horas» con un N que no divide a 60 (o a 24): cron no cuenta de corrido, vuelve
 *   a empezar en cada hora (o día). Un paso de 45 en el minuto son los minutos 0 y 45, no «cada 45 minutos».
 * - un día 29, 30 o 31 de cada mes: los meses que no lo tienen se saltan.
 */
export type NotaCron =
  | { tipo: 'reinicioHora'; minutos: number[] }
  | { tipo: 'reinicioDia'; horas: number[]; minuto: number }
  | { tipo: 'mesesSinDia'; dia: number };

export function notasCron(cron: CronAnalizado): NotaCron[] {
  const r = resumirCron(cron);
  if (r.tipo === 'cadaNMinutos' && 60 % r.n !== 0)
    return [{ tipo: 'reinicioHora', minutos: [...cron.campos.minuto.valores] }];
  if (r.tipo === 'cadaNHoras' && 24 % r.n !== 0)
    return [{ tipo: 'reinicioDia', horas: [...cron.campos.hora.valores], minuto: r.minuto }];
  if (r.tipo === 'mensual' && r.dia >= 29) return [{ tipo: 'mesesSinDia', dia: r.dia }];
  return [];
}

/**
 * Cron mira los dos días de forma especial: si se restringen el día del mes Y el de la semana,
 * basta con que se cumpla uno de los dos.
 */
export const diasAlternativos = (cron: CronAnalizado): boolean =>
  !cron.campos.diaMes.libre && !cron.campos.diaSemana.libre;

// --- Próximas ejecuciones -----------------------------------------------------------------------

interface Reloj {
  ano: number;
  mes: number;
  dia: number;
  hora: number;
  minuto: number;
}

const formatos = new Map<string, Intl.DateTimeFormat>();

function relojEn(ms: number, zona: string): Reloj {
  let f = formatos.get(zona);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zona,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    });
    formatos.set(zona, f);
  }
  const r: Record<string, number> = {};
  for (const p of f.formatToParts(ms)) if (p.type !== 'literal') r[p.type] = Number(p.value);
  return {
    ano: r.year ?? 0,
    mes: r.month ?? 0,
    dia: r.day ?? 0,
    hora: (r.hour ?? 0) % 24,
    minuto: r.minute ?? 0,
  };
}

const MINUTO = 60_000;
const DIA = 86_400_000;
const comoUtc = (r: Reloj): number => Date.UTC(r.ano, r.mes - 1, r.dia, r.hora, r.minuto);
/** Diferencia entre la hora de la zona y UTC en ese instante, en milisegundos. */
const desfase = (ms: number, zona: string): number =>
  comoUtc(relojEn(ms, zona)) - Math.floor(ms / MINUTO) * MINUTO;

/** Instante de una hora local de la zona, o null si esa hora no existe (salto de primavera). */
function instanteDe(r: Reloj, zona: string): number | null {
  const pared = comoUtc(r);
  for (const candidato of [pared - desfase(pared, zona), pared - desfase(pared - DIA / 2, zona)]) {
    const otro = pared - desfase(candidato, zona);
    for (const t of [candidato, otro]) {
      if (comoUtc(relojEn(t, zona)) === pared) return t;
    }
  }
  return null;
}

export interface EjecucionCron {
  fecha: Date;
  /** Ese día cambia la hora en la zona: una hora puede faltar o repetirse. */
  cambioHorario: boolean;
}

/** Zona horaria del equipo. */
export const zonaLocal = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Años hacia delante que se revisan: cubre un 29 de febrero (cada 4, o 8 al pasar un siglo). */
const ANOS_DE_BUSQUEDA = 9;

/**
 * Próximas ejecuciones después de `desde`, en la hora de pared de `zona`. Un día con cambio de
 * horario se recorre minuto a minuto: la hora que no existe no se ejecuta y la que se repite, dos
 * veces, que es lo que ve un cron que compara el reloj cada minuto. Devuelve menos de `cuantas`
 * (o ninguna) si la fecha no existe, como un 31 de febrero.
 */
export function proximasEjecuciones(
  cron: CronAnalizado,
  desde: Date,
  cuantas = 5,
  zona: string = zonaLocal(),
): EjecucionCron[] {
  const { minuto, hora, diaMes, mes, diaSemana } = cron.campos;
  const alternativos = diasAlternativos(cron);
  const inicio = Math.floor(desde.getTime() / MINUTO) * MINUTO + MINUTO;
  const primero = relojEn(inicio, zona);
  const res: EjecucionCron[] = [];
  const limite = Date.UTC(primero.ano + ANOS_DE_BUSQUEDA, primero.mes - 1, primero.dia);
  // El calendario se recorre como fechas puras (en UTC), sin pasar por la zona.
  for (
    let dia = Date.UTC(primero.ano, primero.mes - 1, primero.dia);
    dia <= limite && res.length < cuantas;
    dia += DIA
  ) {
    const f = new Date(dia);
    const [a, m, d] = [f.getUTCFullYear(), f.getUTCMonth() + 1, f.getUTCDate()];
    if (!mes.valores.includes(m)) continue;
    const porMes = diaMes.valores.includes(d);
    const porSemana = diaSemana.valores.includes(f.getUTCDay());
    if (!(alternativos ? porMes || porSemana : porMes && porSemana)) continue;

    const mediodia = instanteDe({ ano: a, mes: m, dia: d, hora: 12, minuto: 0 }, zona);
    const cambioHorario =
      mediodia !== null &&
      (desfase(mediodia, zona) !== desfase(mediodia - DIA, zona) ||
        desfase(mediodia, zona) !== desfase(mediodia + DIA / 2 - MINUTO, zona));
    if (cambioHorario && mediodia !== null) {
      for (let t = mediodia - DIA; t < mediodia + DIA && res.length < cuantas; t += MINUTO) {
        if (t < inicio) continue;
        const r = relojEn(t, zona);
        if (r.dia !== d || r.mes !== m) continue;
        if (hora.valores.includes(r.hora) && minuto.valores.includes(r.minuto))
          res.push({ fecha: new Date(t), cambioHorario });
      }
      continue;
    }
    for (const h of hora.valores) {
      if (res.length >= cuantas) break;
      for (const mi of minuto.valores) {
        if (res.length >= cuantas) break;
        const t = instanteDe({ ano: a, mes: m, dia: d, hora: h, minuto: mi }, zona);
        if (t !== null && t >= inicio) res.push({ fecha: new Date(t), cambioHorario });
      }
    }
  }
  return res;
}

// --- Laravel ------------------------------------------------------------------------------------

const MINUTOS_LARAVEL: Readonly<Record<number, string>> = {
  2: 'everyTwoMinutes',
  3: 'everyThreeMinutes',
  4: 'everyFourMinutes',
  5: 'everyFiveMinutes',
  10: 'everyTenMinutes',
  15: 'everyFifteenMinutes',
  30: 'everyThirtyMinutes',
};
const HORAS_LARAVEL: Readonly<Record<number, string>> = {
  2: 'everyTwoHours',
  3: 'everyThreeHours',
  4: 'everyFourHours',
  6: 'everySixHours',
};

const dos = (n: number): string => String(n).padStart(2, '0');
export const horaTexto = (hora: number, minuto: number): string => `${dos(hora)}:${dos(minuto)}`;

/**
 * Método del programador de Laravel que equivale a la expresión (`dailyAt('13:00')`), o null si
 * no hay uno directo: entonces se usa `cron('…')`, que vale siempre.
 */
export function metodoLaravel(cron: CronAnalizado): string | null {
  const r = resumirCron(cron);
  switch (r.tipo) {
    case 'cadaMinuto':
      return 'everyMinute()';
    case 'cadaNMinutos':
      return MINUTOS_LARAVEL[r.n] ? `${MINUTOS_LARAVEL[r.n]}()` : null;
    case 'cadaHora':
      return r.minuto === 0 ? 'hourly()' : `hourlyAt(${r.minuto})`;
    case 'cadaNHoras':
      return HORAS_LARAVEL[r.n] ? `${HORAS_LARAVEL[r.n]}(${r.minuto === 0 ? '' : r.minuto})` : null;
    case 'diario':
      return r.hora === 0 && r.minuto === 0
        ? 'daily()'
        : `dailyAt('${horaTexto(r.hora, r.minuto)}')`;
    case 'semanal': {
      const [dia] = r.dias;
      if (r.dias.length !== 1 || dia === undefined) return null;
      return dia === 0 && r.hora === 0 && r.minuto === 0
        ? 'weekly()'
        : `weeklyOn(${dia}, '${horaTexto(r.hora, r.minuto)}')`;
    }
    case 'mensual':
      return r.dia === 1 && r.hora === 0 && r.minuto === 0
        ? 'monthly()'
        : `monthlyOn(${r.dia}, '${horaTexto(r.hora, r.minuto)}')`;
    case 'anual':
      return r.hora === 0 && r.minuto === 0 && r.dia === 1 && r.mes === 1
        ? 'yearly()'
        : `yearlyOn(${r.mes}, ${r.dia}, '${horaTexto(r.hora, r.minuto)}')`;
    default:
      return null;
  }
}

/** Orden de ejemplo de las líneas: la que trae Laravel de fábrica. */
export const ORDEN_LARAVEL = 'inspire';

/** Líneas para `routes/console.php`: la de `cron()` siempre y, si existe, la del método directo. */
export function lineasLaravel(cron: CronAnalizado): { cron: string; metodo: string | null } {
  const base = `Schedule::command('${ORDEN_LARAVEL}')`;
  const metodo = metodoLaravel(cron);
  return {
    cron: `${base}->cron('${cron.expresion}');`,
    metodo: metodo ? `${base}->${metodo};` : null,
  };
}

// --- Armar con opciones -------------------------------------------------------------------------

export type OpcionesCron =
  | { tipo: 'minutos'; cada: number }
  | { tipo: 'horas'; cada: number; minuto: number }
  | { tipo: 'diario'; hora: number; minuto: number }
  | { tipo: 'semanal'; dias: readonly number[]; hora: number; minuto: number }
  | { tipo: 'mensual'; dia: number; hora: number; minuto: number };

const acotar = (n: number, minimo: number, maximo: number): number =>
  Math.min(maximo, Math.max(minimo, Math.trunc(Number.isFinite(n) ? n : minimo)));

/** Días de la semana como lista compacta: `1-5` si son seguidos, `1,3,5` si no. */
function diasCompactos(dias: readonly number[]): string {
  const orden = [...new Set(dias.map((d) => acotar(d, 0, 6)))].sort((a, b) => a - b);
  if (orden.length === 0 || orden.length === 7) return '*';
  const seguidos = orden.every((d, i) => i === 0 || d === (orden[i - 1] ?? 0) + 1);
  return seguidos && orden.length > 2 ? `${orden[0]}-${orden.at(-1)}` : orden.join(',');
}

/** Expresión para las opciones guiadas (los números fuera de rango se acotan). */
export function armarCron(o: OpcionesCron): string {
  if (o.tipo === 'minutos') {
    const n = acotar(o.cada, 1, 59);
    return n === 1 ? '* * * * *' : `*/${n} * * * *`;
  }
  const minuto = acotar(o.minuto, 0, 59);
  if (o.tipo === 'horas') {
    const n = acotar(o.cada, 1, 23);
    return n === 1 ? `${minuto} * * * *` : `${minuto} */${n} * * *`;
  }
  const hora = acotar(o.hora, 0, 23);
  if (o.tipo === 'diario') return `${minuto} ${hora} * * *`;
  if (o.tipo === 'semanal') return `${minuto} ${hora} * * ${diasCompactos(o.dias)}`;
  return `${minuto} ${hora} ${acotar(o.dia, 1, 31)} * *`;
}

/** Ejemplos corrientes, de más a menos frecuente. */
export const EJEMPLOS_CRON = [
  '* * * * *',
  '*/5 * * * *',
  '0 * * * *',
  '0 3 * * *',
  '30 8 * * 1-5',
  '0 0 * * 0',
  '0 0 1 * *',
  '0 0 1 1 *',
] as const;
