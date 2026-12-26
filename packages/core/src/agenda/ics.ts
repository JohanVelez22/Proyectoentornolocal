/**
 * iCalendar (.ics, RFC 5545) para importar y exportar eventos sin cuentas (Google, Outlook y Apple
 * lo leen y lo escriben). El lector es DEFENSIVO porque el archivo viene de fuera:
 *  - tamaño, líneas, anidamiento, longitud de línea y cantidad de eventos tienen tope;
 *  - solo se leen las propiedades conocidas; todo lo demás se ignora (incluidos los adjuntos y las
 *    direcciones: nunca se descarga nada, no hay ninguna petición de red aquí);
 *  - un evento mal formado se omite sin tumbar el resto;
 *  - las repeticiones (RRULE) se expanden con tope y solo las formas habituales (diaria, semanal con
 *    días, mensual o anual por día del mes o por «segundo martes»); lo demás deja solo la primera.
 * Es una función pura: ni lee archivos ni abre conexiones.
 */
import { ErrorWolf } from '../errores';
import { diasDelMes, instanteDeLocal, partesEnZona, zonaValida } from './fechas';
import { LIMITES_AGENDA, type Evento } from './tipos';

const MAX_LINEAS = 400_000;
const MAX_LARGO_LINEA = 8192;
const MAX_ANIDAMIENTO = 8;
const MAX_POR_SERIE = 400;
const MAX_CRUDOS = 60_000;
const MAX_ITERACIONES = 100_000;
const DIA_MS = 86_400_000;

export interface EventoIcs {
  uid: string | null;
  titulo: string;
  inicio: number;
  duracionMin: number;
  todoElDia: boolean;
  notas: string;
}

export interface ResultadoIcs {
  eventos: EventoIcs[];
  /** Eventos que no se pudieron leer (fecha ilegible, cancelados…). */
  omitidos: number;
  /** Se alcanzó el tope de eventos. */
  truncado: boolean;
}

export interface OpcionesIcs {
  /** Zona de las horas «flotantes» (sin zona) y de los eventos de todo el día. */
  zona: string;
  /** Las series se expanden solo dentro de esta ventana (instantes en ms). */
  ventana: { desde: number; hasta: number };
  /** También los eventos sueltos se recortan a la ventana (la vista de Google). */
  soloVentana?: boolean;
  /** Tope de tamaño (por omisión, el de un archivo que se importa). */
  maxBytes?: number;
}

// ---------------------------------------------------------------- líneas y propiedades

interface Propiedad {
  nombre: string;
  params: Record<string, string>;
  valor: string;
}

/** Desdobla las líneas (una línea que empieza con espacio o tabulador continúa la anterior). */
function lineasDesdobladas(texto: string): string[] {
  const crudas = texto.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  if (crudas.length > MAX_LINEAS * 2)
    throw new ErrorWolf('agenda.ics_invalido', 'Archivo no válido.');
  const salida: string[] = [];
  for (const l of crudas) {
    if ((l.startsWith(' ') || l.startsWith('\t')) && salida.length > 0) {
      const ult = salida.length - 1;
      if ((salida[ult] as string).length < MAX_LARGO_LINEA) salida[ult] += l.slice(1);
    } else if (l.length > 0) salida.push(l);
    if (salida.length > MAX_LINEAS)
      throw new ErrorWolf('agenda.ics_invalido', 'Archivo no válido.');
  }
  return salida.map((l) => (l.length > MAX_LARGO_LINEA ? l.slice(0, MAX_LARGO_LINEA) : l));
}

/** `NOMBRE;P=V;Q="a:b":valor` → partes; el primer `:` fuera de comillas separa el valor. */
function propiedadDe(linea: string): Propiedad | null {
  let comillas = false;
  let corte = -1;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i];
    if (c === '"') comillas = !comillas;
    else if (c === ':' && !comillas) {
      corte = i;
      break;
    }
  }
  if (corte <= 0) return null;
  const cabecera = linea.slice(0, corte);
  const valor = linea.slice(corte + 1);
  const trozos: string[] = [];
  let actual = '';
  comillas = false;
  for (const c of cabecera) {
    if (c === '"') comillas = !comillas;
    if (c === ';' && !comillas) {
      trozos.push(actual);
      actual = '';
    } else actual += c;
  }
  trozos.push(actual);
  const nombre = (trozos.shift() ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9-]{1,40}$/.test(nombre)) return null;
  const params: Record<string, string> = {};
  for (const t of trozos) {
    const i = t.indexOf('=');
    if (i <= 0) continue;
    params[t.slice(0, i).trim().toUpperCase()] = t
      .slice(i + 1)
      .replace(/^"|"$/g, '')
      .slice(0, 100);
  }
  return { nombre, params, valor };
}

/** Texto de iCalendar: `\n`, `\,`, `\;` y `\\`; sin caracteres de control. */
function textoDe(v: string, max: number): string {
  // eslint-disable-next-line no-control-regex
  const limpio = v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  return limpio
    .replace(/\\([nN,;\\])/g, (_m, c: string) => (c === 'n' || c === 'N' ? '\n' : c))
    .slice(0, max);
}

// ---------------------------------------------------------------- fechas

interface FechaIcs {
  /** El instante (en `zona`, o UTC si llevaba Z). */
  ms: number;
  soloFecha: boolean;
  /** Partes de pared tal como venían escritas. */
  a: number;
  m: number;
  d: number;
  h: number;
  mi: number;
  s: number;
  /** Zona en que se interpretaron las partes de pared. */
  zona: string;
}

function fechaDe(
  valor: string,
  params: Record<string, string>,
  zonaPorOmision: string,
): FechaIcs | null {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?(Z)?$/.exec(
    valor.trim().toUpperCase(),
  );
  if (!m) return null;
  const a = Number(m[1]);
  const mes = Number(m[2]);
  const d = Number(m[3]);
  const soloFecha = m[4] === undefined;
  const h = Number(m[4] ?? 0);
  const mi = Number(m[5] ?? 0);
  const s = Number(m[6] ?? 0);
  if (a < 1970 || a > 2200 || mes < 1 || mes > 12 || d < 1 || d > diasDelMes(a, mes)) return null;
  if (h > 23 || mi > 59 || s > 60) return null;
  let zona = zonaPorOmision;
  if (m[7] === 'Z') zona = 'UTC';
  else if (params['TZID'] && zonaValida(params['TZID'])) zona = params['TZID'];
  // Un TZID que el motor no conoce (nombres de Windows) se trata como la hora de este equipo.
  const ms = instanteDeLocal(a, mes, d, h, mi, zona, Math.min(s, 59));
  return { ms, soloFecha, a, m: mes, d, h, mi, s, zona };
}

/** `P1DT2H30M`, `PT45M`, `P2W` → milisegundos (null si no es válida). */
function duracionMs(v: string): number | null {
  const m = /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(
    v.trim().toUpperCase(),
  );
  if (!m) return null;
  const n = (x: string | undefined): number => Number(x ?? 0);
  const ms =
    (n(m[2]) * 7 + n(m[3])) * DIA_MS + n(m[4]) * 3_600_000 + n(m[5]) * 60_000 + n(m[6]) * 1000;
  return m[1] === '-' ? null : ms;
}

// ---------------------------------------------------------------- repeticiones (RRULE)

interface Regla {
  freq: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  intervalo: number;
  cuenta: number | null;
  hasta: number | null;
  dias: number[];
  /** «Segundo martes» (n = 2), «último viernes» (n = -1) o todos los lunes del mes (n = 0). */
  ordinales: { n: number; dia: number }[];
  diasDelMes: number[];
}

const DIA_SEMANA: Record<string, number> = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

/** null = una regla que no se sabe expandir (solo se mantiene la primera ocurrencia). */
function reglaDe(valor: string, zona: string, mesInicio: number): Regla | null {
  const p: Record<string, string> = {};
  for (const trozo of valor.split(';')) {
    const i = trozo.indexOf('=');
    if (i > 0)
      p[trozo.slice(0, i).trim().toUpperCase()] = trozo
        .slice(i + 1)
        .trim()
        .toUpperCase();
  }
  const freq = p['FREQ'];
  if (freq !== 'DAILY' && freq !== 'WEEKLY' && freq !== 'MONTHLY' && freq !== 'YEARLY') return null;
  // Cualquier modificador que no se entienda: no se inventa una serie distinta.
  for (const k of Object.keys(p)) {
    if (
      !['FREQ', 'INTERVAL', 'COUNT', 'UNTIL', 'BYDAY', 'BYMONTHDAY', 'BYMONTH', 'WKST'].includes(k)
    )
      return null;
  }
  const intervalo = p['INTERVAL'] ? Number(p['INTERVAL']) : 1;
  if (!Number.isInteger(intervalo) || intervalo < 1 || intervalo > 999) return null;
  let cuenta: number | null = null;
  if (p['COUNT']) {
    cuenta = Number(p['COUNT']);
    if (!Number.isInteger(cuenta) || cuenta < 1 || cuenta > 100_000) return null;
  }
  let hasta: number | null = null;
  if (p['UNTIL']) {
    const f = fechaDe(p['UNTIL'], {}, zona);
    if (!f) return null;
    // Un UNTIL de solo fecha incluye todo ese día.
    hasta = f.soloFecha ? f.ms + DIA_MS - 1 : f.ms;
  }
  const dias: number[] = [];
  const ordinales: Regla['ordinales'] = [];
  if (p['BYDAY']) {
    for (const x of p['BYDAY'].split(',')) {
      const m = /^([+-]?\d)?(SU|MO|TU|WE|TH|FR|SA)$/.exec(x);
      if (!m) return null;
      const n = Number(m[1] ?? 0);
      const dia = DIA_SEMANA[m[2] as string] as number;
      if (Math.abs(n) > 5) return null;
      if (freq === 'MONTHLY' || (freq === 'YEARLY' && p['BYMONTH'])) ordinales.push({ n, dia });
      else if (n === 0 && freq !== 'YEARLY') dias.push(dia);
      else return null;
    }
  }
  // «Cada año en noviembre»: solo si es el mes en que empieza la serie.
  if (p['BYMONTH'] && (freq !== 'YEARLY' || Number(p['BYMONTH']) !== mesInicio)) return null;
  const diasDelMes: number[] = [];
  if (p['BYMONTHDAY']) {
    if (ordinales.length > 0 || (freq !== 'MONTHLY' && !(freq === 'YEARLY' && p['BYMONTH'])))
      return null;
    for (const x of p['BYMONTHDAY'].split(',')) {
      const n = Number(x);
      if (!Number.isInteger(n) || n === 0 || Math.abs(n) > 31) return null;
      diasDelMes.push(n);
    }
  }
  return {
    freq,
    intervalo,
    cuenta,
    hasta,
    dias: [...new Set(dias)].sort(),
    ordinales,
    diasDelMes,
  };
}

/** Los días de ese mes que pide la regla, en orden (sin ordinales ni días, el de inicio). */
function diasDeRegla(regla: Regla, a: number, m: number, diaInicio: number): number[] {
  const total = diasDelMes(a, m);
  const dias = new Set<number>();
  if (regla.ordinales.length > 0) {
    const primero = new Date(Date.UTC(a, m - 1, 1)).getUTCDay();
    for (const { n, dia } of regla.ordinales) {
      const todos: number[] = [];
      for (let d = 1 + ((dia - primero + 7) % 7); d <= total; d += 7) todos.push(d);
      if (n === 0) for (const d of todos) dias.add(d);
      else dias.add(todos[n > 0 ? n - 1 : todos.length + n] ?? 0);
    }
  } else
    for (const n of regla.diasDelMes.length > 0 ? regla.diasDelMes : [diaInicio])
      dias.add(n > 0 ? n : total + 1 + n);
  return [...dias].filter((d) => d >= 1 && d <= total).sort((x, y) => x - y);
}

/** Todas las ocurrencias de la serie (instantes) que caen en la ventana, con tope. */
function expandir(
  inicio: FechaIcs,
  regla: Regla,
  ventana: { desde: number; hasta: number },
): number[] {
  const { zona } = inicio;
  const fin = Math.min(ventana.hasta, regla.hasta ?? Infinity);
  const salida: number[] = [];
  let contadas = 0;
  const instante = (a: number, m: number, d: number): number =>
    inicio.soloFecha
      ? instanteDeLocal(a, m, d, 0, 0, zona)
      : instanteDeLocal(a, m, d, inicio.h, inicio.mi, zona, Math.min(inicio.s, 59));
  const base = Date.UTC(inicio.a, inicio.m - 1, inicio.d);
  /** Devuelve true cuando hay que dejar de generar. */
  const anotar = (t: number): boolean => {
    if (t < inicio.ms) return false;
    contadas++;
    if (regla.cuenta !== null && contadas > regla.cuenta) return true;
    if (t > fin) return true;
    if (t >= ventana.desde && salida.length < MAX_POR_SERIE) salida.push(t);
    return salida.length >= MAX_POR_SERIE;
  };
  for (let k = 0; k < MAX_ITERACIONES; k++) {
    if (regla.freq === 'DAILY') {
      const f = new Date(base + k * regla.intervalo * DIA_MS);
      const toca = regla.dias.length === 0 || regla.dias.includes(f.getUTCDay());
      if (toca && anotar(instante(f.getUTCFullYear(), f.getUTCMonth() + 1, f.getUTCDate()))) break;
    } else if (regla.freq === 'WEEKLY') {
      const dias = regla.dias.length > 0 ? regla.dias : [new Date(base).getUTCDay()];
      // La semana empieza el lunes.
      const lunes = base - ((new Date(base).getUTCDay() + 6) % 7) * DIA_MS;
      let parar = false;
      for (const dia of [...dias].sort((x, y) => ((x + 6) % 7) - ((y + 6) % 7))) {
        const f = new Date(lunes + (k * regla.intervalo * 7 + ((dia + 6) % 7)) * DIA_MS);
        if (anotar(instante(f.getUTCFullYear(), f.getUTCMonth() + 1, f.getUTCDate()))) parar = true;
        if (parar) break;
      }
      if (parar) break;
    } else {
      // Un mes sin ese día (31 de abril, 29 de febrero) se salta.
      const total =
        inicio.a * 12 + (inicio.m - 1) + k * regla.intervalo * (regla.freq === 'YEARLY' ? 12 : 1);
      const a = Math.floor(total / 12);
      const m = (total % 12) + 1;
      if (diasDeRegla(regla, a, m, inicio.d).some((d) => anotar(instante(a, m, d)))) break;
    }
    if (pasadoDeFin(k, regla, inicio, fin)) break;
  }
  return salida;
}

/** Corta el bucle cuando ya se pasó de `fin` por mucho (las reglas con INTERVAL grande). */
function pasadoDeFin(k: number, regla: Regla, inicio: FechaIcs, fin: number): boolean {
  const paso =
    regla.freq === 'DAILY' ? 1 : regla.freq === 'WEEKLY' ? 7 : regla.freq === 'MONTHLY' ? 28 : 365;
  return inicio.ms + k * regla.intervalo * paso * DIA_MS > fin + 400 * DIA_MS;
}

// ---------------------------------------------------------------- análisis

interface Borrador {
  props: Propiedad[];
}

function una(b: Borrador, nombre: string): Propiedad | undefined {
  return b.props.find((p) => p.nombre === nombre);
}

/**
 * Lee un `.ics` y devuelve sus eventos. Lanza `agenda.ics_grande` si pasa del límite y
 * `agenda.ics_invalido` si no parece un calendario.
 */
export function analizarIcs(texto: string, o: OpcionesIcs): ResultadoIcs {
  if (typeof texto !== 'string') throw new ErrorWolf('agenda.ics_invalido', 'Archivo no válido.');
  const maxBytes = o.maxBytes ?? LIMITES_AGENDA.icsBytes;
  if (texto.length > maxBytes || Buffer.byteLength(texto, 'utf8') > maxBytes) {
    throw new ErrorWolf('agenda.ics_grande', 'El archivo es demasiado grande.', {
      maximo: Math.round(maxBytes / 1024 / 1024),
    });
  }
  const lineas = lineasDesdobladas(texto);
  if (!lineas.some((l) => l.trim().toUpperCase() === 'BEGIN:VCALENDAR')) {
    throw new ErrorWolf('agenda.ics_invalido', 'El archivo no es un calendario iCalendar.');
  }
  const eventosCrudos: Borrador[] = [];
  const pila: string[] = [];
  let actual: Borrador | null = null;
  let omitidos = 0;
  let truncado = false;
  for (const l of lineas) {
    const p = propiedadDe(l);
    if (!p) continue;
    if (p.nombre === 'BEGIN') {
      const nombre = p.valor.trim().toUpperCase();
      if (pila.length >= MAX_ANIDAMIENTO)
        throw new ErrorWolf('agenda.ics_invalido', 'Archivo no válido.');
      pila.push(nombre);
      if (nombre === 'VEVENT' && pila.length === 2 && pila[0] === 'VCALENDAR') {
        actual = { props: [] };
      }
      continue;
    }
    if (p.nombre === 'END') {
      const nombre = p.valor.trim().toUpperCase();
      if (pila[pila.length - 1] === nombre) pila.pop();
      if (nombre === 'VEVENT' && actual && pila.length === 1) {
        if (eventosCrudos.length < MAX_CRUDOS) eventosCrudos.push(actual);
        else truncado = true;
        actual = null;
      }
      continue;
    }
    // Solo las propiedades del propio VEVENT (no las de un VALARM anidado).
    if (actual && pila.length === 2 && pila[1] === 'VEVENT') actual.props.push(p);
  }

  // Las instancias modificadas de una serie (RECURRENCE-ID) reemplazan a la ocurrencia original.
  const excluidas = new Map<string, Set<number>>();
  for (const b of eventosCrudos) {
    const rid = una(b, 'RECURRENCE-ID');
    const uid = una(b, 'UID')?.valor;
    if (!rid || !uid) continue;
    const f = fechaDe(rid.valor, rid.params, o.zona);
    if (!f) continue;
    const s = excluidas.get(uid) ?? new Set<number>();
    s.add(f.ms);
    excluidas.set(uid, s);
  }

  const eventos: EventoIcs[] = [];
  const agregar = (e: EventoIcs): void => {
    if (eventos.length >= LIMITES_AGENDA.eventos) truncado = true;
    else eventos.push(e);
  };

  for (const b of eventosCrudos) {
    const estado = una(b, 'STATUS')?.valor.trim().toUpperCase();
    const ini = una(b, 'DTSTART');
    const f = ini ? fechaDe(ini.valor, ini.params, o.zona) : null;
    if (estado === 'CANCELLED' || !f) {
      omitidos++;
      continue;
    }
    const uid = una(b, 'UID') ? textoDe(una(b, 'UID')?.valor ?? '', 256) || null : null;
    const sumario = textoDe(una(b, 'SUMMARY')?.valor ?? '', LIMITES_AGENDA.titulo).trim();
    const descripcion = textoDe(una(b, 'DESCRIPTION')?.valor ?? '', LIMITES_AGENDA.notasEvento);
    const lugar = textoDe(una(b, 'LOCATION')?.valor ?? '', 300).trim();
    const notas = [lugar, descripcion]
      .filter(Boolean)
      .join('\n')
      .slice(0, LIMITES_AGENDA.notasEvento);
    const titulo = sumario || '(sin título)';

    // Duración: DTEND, DURATION o la que corresponde por omisión.
    let duracion: number;
    const fin = una(b, 'DTEND');
    const dur = una(b, 'DURATION');
    const ff = fin ? fechaDe(fin.valor, fin.params, o.zona) : null;
    if (ff && ff.ms >= f.ms) duracion = ff.ms - f.ms;
    else if (dur && duracionMs(dur.valor) !== null) duracion = duracionMs(dur.valor) as number;
    else duracion = f.soloFecha ? DIA_MS : 0;
    // Todo el día: días enteros (en el calendario la hora de pared importa, no el desfase).
    let duracionMin = Math.round(duracion / 60_000);
    if (f.soloFecha) duracionMin = Math.max(1, Math.round(duracion / DIA_MS)) * 1440;
    duracionMin = Math.min(duracionMin, LIMITES_AGENDA.duracionMin);

    const base = { uid, titulo, duracionMin, todoElDia: f.soloFecha, notas };
    const rr = una(b, 'RRULE');
    const esInstancia = una(b, 'RECURRENCE-ID') !== undefined;
    const regla = rr && !esInstancia ? reglaDe(rr.valor, f.zona, f.m) : null;
    if (rr && !esInstancia && regla) {
      const exdates = new Set<number>(uid ? (excluidas.get(uid) ?? []) : []);
      for (const x of b.props.filter((p) => p.nombre === 'EXDATE')) {
        for (const v of x.valor.split(',')) {
          const e = fechaDe(v, x.params, f.zona);
          if (e) exdates.add(e.ms);
        }
      }
      for (const t of expandir(f, regla, o.ventana)) {
        if (!exdates.has(t)) agregar({ ...base, inicio: t });
      }
      continue;
    }
    // Suelto, instancia modificada o serie que no se sabe expandir (solo la primera).
    if (o.soloVentana && (f.ms + duracionMin * 60_000 < o.ventana.desde || f.ms > o.ventana.hasta))
      continue;
    agregar({ ...base, inicio: f.ms });
  }
  return { eventos, omitidos, truncado };
}

// ---------------------------------------------------------------- generación

const escapar = (v: string): string =>
  v
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');

/** Pliega una línea a 75 octetos (UTF-8) como pide el RFC, sin partir un carácter. */
function plegar(linea: string): string {
  const partes: string[] = [];
  let actual = '';
  let bytes = 0;
  let limite = 75;
  for (const c of linea) {
    const n = Buffer.byteLength(c, 'utf8');
    if (bytes + n > limite) {
      partes.push(actual);
      actual = '';
      bytes = 0;
      limite = 74; // la continuación empieza con un espacio
    }
    actual += c;
    bytes += n;
  }
  partes.push(actual);
  return partes.join('\r\n ');
}

const dos = (n: number): string => String(n).padStart(2, '0');
const compactaUtc = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${dos(d.getUTCMonth() + 1)}${dos(d.getUTCDate())}T${dos(d.getUTCHours())}${dos(d.getUTCMinutes())}${dos(d.getUTCSeconds())}Z`;
};
const compactaFecha = (ms: number, zona: string): string => {
  const p = partesEnZona(ms, zona);
  return `${String(p.a).padStart(4, '0')}${dos(p.m)}${dos(p.d)}`;
};

/** El calendario como texto `.ics` (líneas separadas por CRLF). */
export function generarIcs(
  eventos: readonly Pick<
    Evento,
    'id' | 'titulo' | 'inicio' | 'duracionMin' | 'todoElDia' | 'notas' | 'uidIcs'
  >[],
  o: { ahora: number; zona: string },
): string {
  const l: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WolfCore Dev//Agenda//ES',
    'CALSCALE:GREGORIAN',
  ];
  // Varios eventos con el mismo UID son ocurrencias de una serie: cada una lleva su RECURRENCE-ID;
  // sin él, Google y Outlook se quedan solo con una.
  const veces = new Map<string, number>();
  for (const e of eventos) if (e.uidIcs) veces.set(e.uidIcs, (veces.get(e.uidIcs) ?? 0) + 1);
  for (const e of eventos) {
    l.push('BEGIN:VEVENT');
    l.push(`UID:${escapar(e.uidIcs ?? `${e.id}@wolfcore.local`)}`);
    l.push(`DTSTAMP:${compactaUtc(o.ahora)}`);
    const deSerie = e.uidIcs !== null && (veces.get(e.uidIcs) ?? 0) > 1;
    if (deSerie)
      l.push(
        e.todoElDia
          ? `RECURRENCE-ID;VALUE=DATE:${compactaFecha(e.inicio, o.zona)}`
          : `RECURRENCE-ID:${compactaUtc(e.inicio)}`,
      );
    if (e.todoElDia) {
      const dias = Math.max(1, Math.round(e.duracionMin / 1440));
      const p = partesEnZona(e.inicio, o.zona);
      const fin = new Date(Date.UTC(p.a, p.m - 1, p.d + dias));
      l.push(`DTSTART;VALUE=DATE:${compactaFecha(e.inicio, o.zona)}`);
      l.push(
        `DTEND;VALUE=DATE:${fin.getUTCFullYear()}${dos(fin.getUTCMonth() + 1)}${dos(fin.getUTCDate())}`,
      );
    } else {
      l.push(`DTSTART:${compactaUtc(e.inicio)}`);
      l.push(`DTEND:${compactaUtc(e.inicio + e.duracionMin * 60_000)}`);
    }
    l.push(`SUMMARY:${escapar(e.titulo)}`);
    if (e.notas) l.push(`DESCRIPTION:${escapar(e.notas)}`);
    l.push('END:VEVENT');
  }
  l.push('END:VCALENDAR');
  return l.map(plegar).join('\r\n') + '\r\n';
}
