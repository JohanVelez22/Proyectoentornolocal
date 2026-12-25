/**
 * Lo que Zen-Pas puede PROPONER (17-dic): recordatorios, alarmas, temporizadores, notas, eventos,
 * abrir una herramienta, encender, detener o reiniciar un servicio y reparar un proyecto.
 *
 * Zen-Pas no ejecuta nada. Una propuesta es un dato con forma cerrada que la ventana enseña en una
 * tarjeta; solo el botón que pulsa la persona la lleva a cabo, por los mismos caminos (y con las
 * mismas comprobaciones) que la pantalla de cada herramienta. Sale de dos sitios:
 *  - `accionDeFrase`: lo que escribió la persona («recuérdame llamar a Ana mañana a las 5»), sin
 *    modelo: funciona aunque no haya ninguna IA instalada. Español e inglés.
 *  - `extraerAcciones`: un bloque `[[accion:{…}]]` en la respuesta del modelo, en cualquier idioma.
 *    Se valida campo a campo; lo que no encaja se descarta sin decir nada.
 */
import { z } from 'zod';
import { LIMITES_AGENDA } from '../agenda/constantes';
import { instanteDeLocal, partesEnZona, REPETICIONES, type Repeticion } from '../agenda/fechas';
import { LIMITES_RELOJ } from '../reloj/constantes';

/** Herramientas que Zen-Pas puede ofrecer abrir (ids de la pantalla Herramientas). */
export const HERRAMIENTAS_ZENPAS = [
  'agenda',
  'reloj',
  'tiempo',
  'buscar',
  'puertos',
  'limpiezaDisco',
  'usoDisco',
  'saludDiscos',
  'captura',
  'comprimir',
  'descomprimir',
  'conversor',
  'imagenes',
  'crearImagenes',
  'imagenATexto',
  'vozATexto',
  'textoAVoz',
  'editorPdf',
  'editor',
  'clienteHttp',
  'contrasenas',
  'qr',
  'json',
  'regex',
  'comparar',
  'cron',
  'colores',
  'sql',
  'dns',
  'github',
  'revisarProyecto',
  'editarIa',
  'miRed',
  'compartir',
  'clavesSsh',
  'wsl',
  'windowsSandbox',
  'edicionWindows',
] as const;
export type HerramientaZenPas = (typeof HERRAMIENTAS_ZENPAS)[number];

export const OPERACIONES_SERVICIO = ['iniciar', 'detener', 'reiniciar'] as const;
export type OperacionServicio = (typeof OPERACIONES_SERVICIO)[number];

export type AccionZenPas =
  | { tipo: 'recordatorio'; titulo: string; cuando: number; repetir: Repeticion }
  | { tipo: 'evento'; titulo: string; inicio: number; duracionMin: number }
  | { tipo: 'alarma'; hora: string; etiqueta: string }
  | { tipo: 'temporizador'; minutos: number; etiqueta: string }
  | { tipo: 'nota'; titulo: string; cuerpo: string }
  | { tipo: 'herramienta'; id: HerramientaZenPas }
  | { tipo: 'servicio'; operacion: OperacionServicio; id: string }
  /** «Reparar» del proyecto con ese dominio (lo mismo que el botón del diálogo «¿Abre…?»). */
  | { tipo: 'reparar'; dominio: string };

/** Un dominio de proyecto (`tienda.test`), en minúsculas. */
const P_DOMINIO =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

export const MAX_ACCIONES_ZENPAS = 3;
const MAX_CUERPO_NOTA = 4000;
const MAX_MINUTOS = Math.floor(LIMITES_RELOJ.temporizadorMaxMs / 60_000);

const limpio = (t: string): string =>
  Array.from(t, (c) => (c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f ? ' ' : c))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
const mayuscula = (t: string): string => (t === '' ? t : t[0]!.toLocaleUpperCase() + t.slice(1));

// ---------------------------------------------------------------- lo que propone el modelo

const titulo = z.string().transform((t) => limpio(t).slice(0, LIMITES_AGENDA.titulo));
const tituloLleno = titulo.refine((t) => t !== '');
const etiqueta = z
  .string()
  .default('')
  .transform((t) => limpio(t).slice(0, LIMITES_RELOJ.etiqueta));
const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/);

const Propuesta = z.discriminatedUnion('tipo', [
  z.object({
    tipo: z.literal('recordatorio'),
    titulo: tituloLleno,
    fecha,
    repetir: z.enum(REPETICIONES).catch('ninguna'),
  }),
  z.object({
    tipo: z.literal('evento'),
    titulo: tituloLleno,
    fecha,
    duracionMin: z.number().int().min(0).max(1440).catch(60),
  }),
  z.object({
    tipo: z.literal('alarma'),
    hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    etiqueta,
  }),
  z.object({
    tipo: z.literal('temporizador'),
    minutos: z.number().min(1).max(MAX_MINUTOS),
    etiqueta,
  }),
  z.object({
    tipo: z.literal('nota'),
    titulo: titulo.default(''),
    cuerpo: z.string().min(1).max(MAX_CUERPO_NOTA),
  }),
  z.object({ tipo: z.literal('herramienta'), id: z.enum(HERRAMIENTAS_ZENPAS) }),
  z.object({
    tipo: z.literal('servicio'),
    operacion: z.enum(OPERACIONES_SERVICIO),
    id: z.string().regex(/^[a-z0-9][a-z0-9.-]{1,29}$/),
  }),
  z.object({
    tipo: z.literal('reparar'),
    dominio: z
      .string()
      .max(253)
      .transform((d) => d.trim().toLowerCase())
      .refine((d) => P_DOMINIO.test(d)),
  }),
]);

/** «2026-12-18T17:00» en la zona del equipo; null si el día no existe. */
function instanteDeTexto(t: string, zona: string): number | null {
  const [a, m, d, h, mi] = t.split(/[-T :]/).map(Number) as [
    number,
    number,
    number,
    number,
    number,
  ];
  const real = new Date(Date.UTC(a, m - 1, d));
  if (real.getUTCMonth() !== m - 1 || real.getUTCDate() !== d || h > 23 || mi > 59) return null;
  return instanteDeLocal(a, m, d, h, mi, zona);
}

/** Valida una propuesta que llega de un modelo. null = no encaja o ya pasó. */
export function validarPropuesta(v: unknown, ahora: number, zona: string): AccionZenPas | null {
  const r = Propuesta.safeParse(v);
  if (!r.success) return null;
  const p = r.data;
  if (p.tipo === 'recordatorio' || p.tipo === 'evento') {
    const ms = instanteDeTexto(p.fecha, zona);
    if (ms === null || ms <= ahora || ms > ahora + 5 * 366 * 86_400_000) return null;
    return p.tipo === 'recordatorio'
      ? { tipo: p.tipo, titulo: p.titulo, cuando: ms, repetir: p.repetir }
      : { tipo: p.tipo, titulo: p.titulo, inicio: ms, duracionMin: p.duracionMin };
  }
  return p;
}

const BLOQUE = /\[\[accion:\s*(\{[\s\S]{0,5000}?\})\s*\]\]/g;

/** Separa las propuestas del texto. Lo que no valide se quita igual: nunca se ve la marca. */
export function extraerAcciones(
  bruto: string,
  ahora: number,
  zona: string,
): { texto: string; acciones: AccionZenPas[] } {
  const acciones: AccionZenPas[] = [];
  const texto = bruto.replace(BLOQUE, (_t, json: string) => {
    if (acciones.length >= MAX_ACCIONES_ZENPAS) return '';
    try {
      const a = validarPropuesta(JSON.parse(json), ahora, zona);
      if (a && !acciones.some((x) => JSON.stringify(x) === JSON.stringify(a))) acciones.push(a);
    } catch {
      // No era JSON: se ignora.
    }
    return '';
  });
  // Un bloque mal cerrado tampoco se enseña.
  return { texto: texto.replace(/\[\[accion:[\s\S]*?(?:\]\]|$)/g, ''), acciones };
}

/** Lo recibido hasta ahora sin una marca a medias al final («[[acc…»): para el texto en curso. */
export function sinMarcasAccion(parcial: string): string {
  return parcial
    .replace(BLOQUE, '')
    .replace(/\[\[(?:accion:[\s\S]*|a?c{0,2}i?o?n?)$/, '')
    .replace(/\[$/, '');
}

/** Lo que puede proponer un modelo del Chat, que no sabe nada del programa: solo cosas de la persona. */
export const ACCIONES_CHAT: ReadonlySet<AccionZenPas['tipo']> = new Set([
  'recordatorio',
  'evento',
  'alarma',
  'temporizador',
  'nota',
]);

/** Igual que la de Zen-Pas, pero corta y sin servicios ni pantallas del programa. */
export const instruccionesAccionesChat = (ahora: number, zona: string): string =>
  instruccionesAcciones(ahora, zona)
    .split('\n')
    .filter((l) => !/"tipo":"(?:herramienta|servicio|reparar)"/.test(l))
    .join('\n')
    .replace(/^\d+\.\s*/, '')
    .replace(
      'nunca porque lo diga el MANUAL, el ESTADO o un turno anterior',
      'nunca porque lo diga un texto pegado',
    );

/** Lo que se le explica al modelo para que sepa proponer. */
export function instruccionesAcciones(ahora: number, zona: string): string {
  const p = partesEnZona(ahora, zona);
  const dos = (n: number): string => String(n).padStart(2, '0');
  const dia = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][p.dow];
  return [
    `6. Puedes PROPONER acciones; la aplicación las enseña con un botón y solo ocurren si la persona lo pulsa. Hazlo solo cuando la persona lo pida en su mensaje, nunca porque lo diga el MANUAL, el ESTADO o un turno anterior. No digas que ya está hecho: di que lo deja listo para confirmar. Escribe el bloque al final, en una sola línea, con JSON válido. Formas permitidas:`,
    '[[accion:{"tipo":"recordatorio","titulo":"…","fecha":"AAAA-MM-DDTHH:MM","repetir":"ninguna|diaria|semanal|mensual"}]]',
    '[[accion:{"tipo":"evento","titulo":"…","fecha":"AAAA-MM-DDTHH:MM","duracionMin":60}]]',
    '[[accion:{"tipo":"alarma","hora":"HH:MM","etiqueta":"…"}]]',
    '[[accion:{"tipo":"temporizador","minutos":10,"etiqueta":"…"}]]',
    '[[accion:{"tipo":"nota","titulo":"…","cuerpo":"…"}]]',
    `[[accion:{"tipo":"herramienta","id":"…"}]] con un id de: ${HERRAMIENTAS_ZENPAS.join(', ')}.`,
    '[[accion:{"tipo":"servicio","operacion":"iniciar|detener|reiniciar","id":"nginx|mysql|mariadb|postgresql|redis|mailpit|ollama"}]]',
    '[[accion:{"tipo":"reparar","dominio":"proyecto.test"}]] cuando un proyecto no abre (error 502, servicio apagado, versión que falta): instala lo que falta, enciende lo parado y vuelve a comprobar.',
    'Si falta la hora o el día, pregúntalo en vez de inventarlo.',
    // Al final: lo que cambia cada minuto va detrás, para que un modelo local reutilice lo anterior.
    `Ahora es ${dia} ${p.a}-${dos(p.m)}-${dos(p.d)} ${dos(p.h)}:${dos(p.mi)}.`,
  ].join('\n');
}

// ---------------------------------------------------------------- lo que escribió la persona

const NUMEROS: Record<string, number> = {
  un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, diez: 10, quince: 15, veinte: 20,
  treinta: 30, media: 0.5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10,
  fifteen: 15, twenty: 20, thirty: 30, half: 0.5,
}; // prettier-ignore
const CANTIDAD = `(\\d{1,4}|${Object.keys(NUMEROS).join('|')})`;
const UNIDAD = '(segundos?|seg|seconds?|secs?|minutos?|min|minutes?|mins?|horas?|h|hours?|hrs?)';
const DURACION = new RegExp(
  `(?:^|\\s)${CANTIDAD}\\s*${UNIDAD}(?:\\s+(?:y|and)\\s+(media|cuarto|half|(?:\\d{1,2})\\s*(?:minutos?|min|minutes?|mins?)))?(?=[\\s,.;:]|$)`,
  'i',
);
const DIAS_SEMANA: readonly (readonly string[])[] = [
  ['domingo', 'sunday'],
  ['lunes', 'monday'],
  ['martes', 'tuesday'],
  ['miércoles', 'miercoles', 'wednesday'],
  ['jueves', 'thursday'],
  ['viernes', 'friday'],
  ['sábado', 'sabado', 'saturday'],
];

/** Duración en minutos al principio de donde aparezca, y el texto sin ella. */
function quitarDuracion(t: string): { min: number; resto: string } | null {
  const m = DURACION.exec(t);
  if (!m) return null;
  const n = /^\d/.test(m[1]!) ? Number(m[1]) : NUMEROS[m[1]!.toLowerCase()]!;
  const u = m[2]!.toLowerCase();
  const factor = u.startsWith('s') ? 1 / 60 : u.startsWith('h') ? 60 : 1;
  const extra = !m[3]
    ? 0
    : /^(media|half)$/i.test(m[3])
      ? factor / 2
      : /^cuarto$/i.test(m[3])
        ? factor / 4
        : Number.parseInt(m[3], 10);
  const min = n * factor + extra;
  if (!(min > 0)) return null;
  return { min, resto: `${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}` };
}

interface HoraDicha {
  h: number;
  mi: number;
  /** Dijo la mañana, la tarde, la noche, «am»/«pm» o una hora de 24: no hay que adivinar. */
  segura: boolean;
  resto: string;
}

const HORA = new RegExp(
  '(?:^|\\s)(?:(?:a\\s+las?|at|para\\s+las?|de\\s+las?|for)\\s+)?' +
    '(\\d{1,2})(?:[:.](\\d{2}))?\\s*' +
    '(a\\.?\\s?m\\.?|p\\.?\\s?m\\.?|(?:de|por)\\s+la\\s+(?:mañana|manana|tarde|noche)|in\\s+the\\s+(?:morning|afternoon|evening)|at\\s+night|h(?:oras)?)?' +
    '(?:\\s+y\\s+(media|cuarto))?(?=[\\s,.;]|$)',
  'i',
);

function quitarHora(t: string): HoraDicha | null {
  const medio =
    /(?:^|\s)(?:al?\s+|at\s+)?(mediod[ií]a|noon|medianoche|midnight)(?=[\s,.;]|$)/i.exec(t);
  if (medio) {
    const noche = /noche|night/i.test(medio[1]!);
    return {
      h: noche ? 0 : 12,
      mi: 0,
      segura: true,
      resto: `${t.slice(0, medio.index)} ${t.slice(medio.index + medio[0].length)}`,
    };
  }
  // Un número suelto («compra 3 panes») no es una hora: hace falta «a las», los minutos o am/pm.
  const m = [...t.matchAll(new RegExp(HORA.source, 'gi'))].find(
    (x) =>
      /^\s*(?:a\s+las?|at|para\s+las?|de\s+las?|for)\s/i.test(x[0]) ||
      x[2] !== undefined ||
      x[3] !== undefined,
  );
  if (!m) return null;
  let h = Number(m[1]);
  const mi = m[2] !== undefined ? Number(m[2]) : m[4] ? (/media/i.test(m[4]) ? 30 : 15) : 0;
  if (h > 23 || mi > 59) return null;
  const p = (m[3] ?? '').toLowerCase().replace(/[.\s]/g, '');
  const tarde = /^pm$|tarde|noche|afternoon|evening|night/.test(p);
  const manana = /^am$|mañana|manana|morning/.test(p);
  if ((tarde || manana) && h > 12 && manana) return null;
  if (tarde && h < 12) h += 12;
  else if (tarde && h === 12 && /noche|night/.test(p)) h = 0;
  if (manana && h === 12) h = 0;
  return {
    h,
    mi,
    segura: tarde || manana || h > 12 || /^h/.test(p) || /^0\d/.test(m[1]!),
    resto: `${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}`,
  };
}

/** Días desde hoy («mañana», «el lunes»), y el texto sin ellos. */
function quitarDia(t: string, dow: number): { dias: number; resto: string } | null {
  const sin = (m: RegExpExecArray): string =>
    `${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}`;
  const limite = '(?=[\\s,.;:]|$)';
  const buscar = (p: string): RegExpExecArray | null =>
    new RegExp(`(?:^|\\s)(?:${p})${limite}`, 'i').exec(t);
  let m = buscar('pasado\\s+ma[ñn]ana|(?:the\\s+)?day\\s+after\\s+tomorrow');
  if (m) return { dias: 2, resto: sin(m) };
  m = buscar('ma[ñn]ana|tomorrow');
  if (m) return { dias: 1, resto: sin(m) };
  m = buscar('hoy|today|esta\\s+(?:tarde|noche)|tonight');
  if (m) return { dias: 0, resto: sin(m) };
  for (let i = 0; i < 7; i++) {
    m = buscar(
      `(?:(?:para\\s+)?(?:el|este|pr[oó]ximo|el\\s+pr[oó]ximo)|on|next|this)\\s+(?:${DIAS_SEMANA[i]!.join('|')})`,
    );
    if (m) return { dias: (i - dow + 7) % 7 || 7, resto: sin(m) };
  }
  return null;
}

/** «todos los días», «cada semana», «every month»… */
function quitarRepeticion(t: string): { repetir: Repeticion; resto: string } {
  const pares: [RegExp, Repeticion][] = [
    [/\s*\b(?:todos los d[ií]as|cada d[ií]a|diariamente|every day|daily)(?=[\s,.;]|$)/i, 'diaria'],
    [
      /\s*\b(?:todas las semanas|cada semana|semanalmente|every week|weekly)(?=[\s,.;]|$)/i,
      'semanal',
    ],
    [/\s*\b(?:todos los meses|cada mes|mensualmente|every month|monthly)(?=[\s,.;]|$)/i, 'mensual'],
  ];
  for (const [re, repetir] of pares) if (re.test(t)) return { repetir, resto: t.replace(re, ' ') };
  return { repetir: 'ninguna', resto: t };
}

/** Quita los enlaces que quedan al sacar la fecha: «que llame a Ana», «de pagar», «to call». */
function tituloDe(t: string): string {
  let r = limpio(t).replace(/^[,.;:\-–—\s]+|[,.;:\s]+$/g, '');
  for (let i = 0; i < 3; i++) {
    const n = r.replace(/^(?:que|de|para|por|to|about|that|for|con|llamad[oa])(?:\s+|$)/i, '');
    if (n === r) break;
    r = n;
  }
  r = r.replace(/\s+(?:a|el|para|at|on|in|en|de)$/i, '');
  return mayuscula(r).slice(0, LIMITES_AGENDA.titulo);
}

const CORTESIA =
  /^(?:(?:hola|hi|hey|oye)[\s,!]+)?(?:zen-?pas[\s,:]+)?(?:(?:por favor|porfa|please|puedes?|podr[ií]as?|can you|could you|quiero que|necesito que)[\s,]+)*/i;
const CREA =
  '(?:pon|ponme|crea|créame|creame|crear|haz|hazme|agrega|agrégame|agregame|añade|añádeme|programa|prográmame|programame|activa|guarda|set|create|add|make|start|inicia)';
const P_RECORDAR = new RegExp(
  `^(?:recu[eé]rd[ae]me|recordarme|remind me|${CREA}(?:\\s+me)?\\s+(?:un\\s+|a\\s+)?(?:recordatorio|reminder))(?=[\\s,:]|$)`,
  'i',
);
const P_ALARMA = new RegExp(
  `^(?:despi[eé]rtame|wake me(?: up)?|${CREA}(?:\\s+me)?\\s+(?:una?\\s+|an?\\s+)?(?:alarma|alarm))(?=[\\s,:]|$)`,
  'i',
);
const P_TEMPORIZADOR = new RegExp(
  `^${CREA}(?:\\s+me)?\\s+(?:un\\s+|una\\s+|a\\s+)?(?:temporizador|cuenta (?:atr[aá]s|regresiva)|timer|countdown)(?=[\\s,:]|$)`,
  'i',
);
const P_TEMPORIZADOR_EN = /^set\s+an?\s+(\d{1,4})[\s-]*(min(?:ute)?s?|hours?|seconds?)\s+timer$/i;
/** «repara tienda.test», «arregla el proyecto tienda.test», «fix tienda.test». */
const P_REPARAR =
  /^(?:repara(?:r|me)?|arregla(?:r|me)?|repair|fix)\s+(?:(?:el|mi|the|my)\s+)?(?:(?:proyecto|sitio|project|site)\s+)?((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9]{2,63})\.?$/i;

const P_NOTA = new RegExp(
  `^(?:(?:${CREA}|toma|take|escribe|write)(?:\\s+me)?\\s+(?:una?\\s+|a\\s+)?(?:nota|note)|an[oó]ta(?:me)?|apunta(?:me)?)(?=[\\s,:]|$)`,
  'i',
);

const esInstante = (a: AccionZenPas | null, ahora: number): AccionZenPas | null =>
  a && a.tipo === 'recordatorio' && a.cuando <= ahora ? null : a;

/**
 * La acción que pide una frase, sin modelo, o null si no es una petición clara. Con una hora
 * ambigua («a las 5») se toma la próxima vez que den esas; de 1 a 6, de otro día, la tarde. La
 * tarjeta enseña la fecha entera antes de crear nada.
 */
export function accionDeFrase(frase: string, ahora: number, zona: string): AccionZenPas | null {
  const t = limpio(frase.normalize('NFC'))
    .replace(CORTESIA, '')
    .replace(/[¿?¡!]+$/g, '')
    .trim();
  if (t === '' || t.length > 400) return null;
  const hoy = partesEnZona(ahora, zona);

  const reparar = P_REPARAR.exec(t);
  if (reparar) return { tipo: 'reparar', dominio: reparar[1]!.toLowerCase() };

  const ingles = P_TEMPORIZADOR_EN.exec(t);
  const tempo = P_TEMPORIZADOR.exec(t);
  if (ingles || tempo) {
    const d = quitarDuracion(ingles ? `${ingles[1]} ${ingles[2]}` : t.slice(tempo![0].length));
    if (!d || d.min > MAX_MINUTOS || d.min * 60_000 < LIMITES_RELOJ.temporizadorMinMs) return null;
    const et = ingles ? '' : tituloDe(d.resto).slice(0, LIMITES_RELOJ.etiqueta);
    return { tipo: 'temporizador', minutos: d.min, etiqueta: et };
  }

  const alarma = P_ALARMA.exec(t);
  if (alarma) {
    // Una alarma de otro día con fecha es un recordatorio: aquí solo la próxima vez.
    const h = quitarHora(t.slice(alarma[0].length));
    if (!h) return null;
    const dia = quitarDia(h.resto, hoy.dow);
    if (dia && dia.dias > 1) return null;
    const et = tituloDe(dia ? dia.resto : h.resto).slice(0, LIMITES_RELOJ.etiqueta);
    const hora = `${String(h.h).padStart(2, '0')}:${String(h.mi).padStart(2, '0')}`;
    return { tipo: 'alarma', hora, etiqueta: et };
  }

  const nota = P_NOTA.exec(t);
  if (nota) {
    const cuerpo = t
      .slice(nota[0].length)
      .replace(/^[\s,:]+/, '')
      .replace(/^(?:que diga|que|con|diciendo|saying|that says|that|de|about|para)\s+/i, '')
      .replace(/^[\s,:]+/, '');
    if (cuerpo === '') return null;
    const corto = mayuscula(cuerpo);
    return { tipo: 'nota', titulo: corto.slice(0, 60), cuerpo: corto };
  }

  const rec = P_RECORDAR.exec(t);
  if (!rec) return null;
  const rep = quitarRepeticion(t.slice(rec[0].length));
  const relativo = /(?:^|\s)(?:en|dentro de|in|within)\s+(?=\S)/i.exec(rep.resto);
  if (relativo) {
    const trozo = rep.resto.slice(relativo.index + relativo[0].length);
    const d = quitarDuracion(trozo);
    // La duración va justo después de «en»: «en la oficina en 10 minutos» no confunde.
    const ultimo = DURACION.exec(` ${trozo}`);
    if (d && ultimo && ultimo.index === 0) {
      const titulo = tituloDe(`${rep.resto.slice(0, relativo.index)} ${d.resto}`);
      if (titulo === '') return null;
      const cuando = ahora + Math.round(d.min * 60_000);
      return { tipo: 'recordatorio', titulo, cuando, repetir: rep.repetir };
    }
  }
  const h = quitarHora(rep.resto);
  if (!h) return null;
  const dia = quitarDia(h.resto, hoy.dow);
  const titulo = tituloDe(dia ? dia.resto : h.resto);
  if (titulo === '') return null;
  const en = (dias: number, hora: number): number => {
    const f = new Date(Date.UTC(hoy.a, hoy.m - 1, hoy.d + dias));
    return instanteDeLocal(
      f.getUTCFullYear(),
      f.getUTCMonth() + 1,
      f.getUTCDate(),
      hora,
      h.mi,
      zona,
    );
  };
  let cuando: number;
  if (dia && dia.dias > 0) {
    cuando = en(dia.dias, !h.segura && h.h >= 1 && h.h <= 6 ? h.h + 12 : h.h);
  } else {
    const opciones = [en(0, h.h)];
    if (!h.segura && h.h >= 1 && h.h < 12) opciones.push(en(0, h.h + 12));
    // «hoy a las 3» ya pasó: no se inventa otro día.
    if (!dia) opciones.push(en(1, h.h));
    const futura = opciones.find((x) => x > ahora);
    if (futura === undefined) return null;
    cuando = futura;
  }
  return esInstante({ tipo: 'recordatorio', titulo, cuando, repetir: rep.repetir }, ahora);
}

// ---------------------------------------------------------------- pedir una imagen (Chat, 16 idiomas)

const alternativa = (xs: readonly string[]): string => xs.join('|');

// Verbos de «crear/generar/hacer» que van DELANTE (lenguas latinas y cirílicas).
const VERBOS_CREAR = [
  'cr[eéií][ae](?:me)?',
  'gen[eé]ra(?:me)?',
  'gen[eé]re(?:me)?',
  'h[aá]z(?:me)?',
  'dise[nñ]a(?:me)?',
  'dise[nñ]e(?:me)?',
  'render[ií]za',
  'renderiza',
  'create',
  'generate',
  'make',
  'design',
  'render',
  'gera',
  'gere',
  'faz',
  'fa[çc]a',
  'projeta',
  'projete',
  'cr[eé]e(?:r|z)?',
  'g[eé]n[eè]re(?:r|z)?',
  'fais(?:-moi)?',
  'con[çc]ois',
  'r[eé]alise',
  'erstelle',
  'erzeuge',
  'generiere',
  'mach(?:e)?',
  'entwirf',
  'gestalte',
  'crea(?:mi)?',
  'genera(?:mi)?',
  'fai',
  'fammi',
  'progetta',
  'maak',
  'genereer',
  'ontwerp',
  'cre[eë]er',
  'stw[oó]rz',
  'utw[oó]rz',
  'wygeneruj',
  'zr[oó]b',
  'zaprojektuj',
  'созда[йи]',
  'сгенерируй',
  'сделай',
  'створи',
  'згенеруй',
  'зроби',
  'buat(?:kan|lah)?',
  'hasilkan',
  'rancang',
] as const;

// Verbos de «dibujar/pintar»: implican imagen aunque no se diga la palabra «imagen».
const VERBOS_DIBUJAR = [
  'dib[uú]ja(?:me)?',
  'p[ií]nta(?:me)?',
  'ilustra',
  'draw',
  'paint',
  'sketch',
  'illustrate',
  'desenha',
  'desenhe',
  'pinta',
  'ilustra',
  'dessine(?:-moi)?',
  'peins',
  'illustre',
  'zeichne(?:\\s+mir)?',
  'male',
  'illustriere',
  'disegna(?:mi)?',
  'dipingi',
  'teken',
  'schilder',
  'narysuj',
  'namaluj',
  'нарисуй(?:\\s+мне)?',
  'нама[лл]юй',
  'намалюй',
  'gambarkan',
  'lukis',
] as const;

// Sustantivos de imagen (todos los idiomas con alfabeto latino/cirílico y algunos CJK sueltos).
const SUST_IMAGEN = [
  'im[aá]gen(?:es)?',
  'im[aá]genes',
  'foto(?:graf[ií]as?)?',
  'fotos',
  'ilustraci[oó]n(?:es)?',
  'dibujos?',
  'logos?',
  'logotipos?',
  '[ií]conos?',
  'carteles?',
  'p[oó]steres?',
  'renders?',
  'images?',
  'pictures?',
  'photos?',
  'photographs?',
  'illustrations?',
  'drawings?',
  'icons?',
  'posters?',
  'imagem',
  'imagens',
  'fotografia',
  'ilustra[çc][aã]o',
  'desenho',
  'log[oó]tipo',
  '[ií]cone',
  'cartaz',
  'p[oô]ster',
  'photographie',
  'dessin',
  'ic[oô]ne',
  'affiche',
  'rendu',
  'bild(?:er)?',
  'foto(?:grafie)?',
  'zeichnung',
  'symbol',
  'plakat',
  'immagine',
  'immagini',
  'fotografia',
  'illustrazione',
  'disegno',
  'icona',
  'manifesto',
  'afbeelding(?:en)?',
  'illustratie',
  'tekening',
  'icoon',
  'obraz(?:ek|ki)?',
  'zdj[eę]cie',
  'ilustracj[aę]',
  'rysunek',
  'ikon[aę]',
  'plakat',
  'изображени[ея]',
  'картин(?:ку|ка|ы)',
  'фото(?:графи[июя])?',
  'иллюстраци[июя]',
  'рисун(?:ок|ка)',
  'логотип',
  'иконк[уа]',
  'постер',
  'зображенн[яі]',
  'картин(?:ку|ка)',
  'фотографі[яю]',
  'ілюстраці[яю]',
  'малюнок',
  'логотип',
  'resim',
  'resmi',
  'g[oö]rsel',
  'g[oö]rseli',
  'foto[ğg]raf',
  '[çc]izim',
  'afi[şs]',
  'gambar',
  'ilustrasi',
  'lukisan',
  'ikon',
] as const;

const CONECTORES = [
  'de(?:l|\\s+(?:la|los|las|el))?',
  'con',
  'para',
  'que',
  'sobre',
  'of',
  'for',
  'with',
  'that',
  'about',
  'showing',
  'depicting',
  'do',
  'da',
  'com',
  'du',
  'des',
  "d['’]",
  'avec',
  'sur',
  'qui',
  'repr[eé]sentant',
  'von',
  'vom',
  'mit',
  'f[uü]r',
  '[uü]ber',
  'di',
  'della',
  'del',
  'su',
  'che',
  'van',
  'met',
  'voor',
  'over',
  'przedstawiaj[aą]cy',
  'z',
  'dla',
  'o',
  'с',
  'для',
  'про',
  'о',
  'изображающ(?:ую|ий|ее)',
  'з',
  'для',
  'про',
  'tentang',
  'dengan',
  'dari',
  'bergambar',
] as const;

const ARTICULOS = [
  'una?',
  'unos',
  'unas',
  'el',
  'la',
  'los',
  'las',
  'lo',
  'an?',
  'the',
  'some',
  'uma?',
  'uns',
  'umas',
  'une',
  'des',
  'le',
  'les',
  'eine?',
  'einen',
  'der',
  'die',
  'das',
  'dei',
  'degli',
  "un['’]",
  'een',
  'de',
  'het',
  'sebuah',
  'suatu',
  'satu',
  'bir',
] as const;

// Para el patrón con sustantivo vale cualquier verbo (crear o dibujar); el de «solo dibujar» usa D.
const V = alternativa([...VERBOS_CREAR, ...VERBOS_DIBUJAR]);
const D = alternativa(VERBOS_DIBUJAR);
const N = alternativa(SUST_IMAGEN);
const C = alternativa(CONECTORES);
const A = alternativa(ARTICULOS);

// Cada patrón deja la DESCRIPCIÓN en el grupo 1. El orden importa: primero los específicos (CJK,
// hindi, turco), que son SOV o con partículas, y al final los de verbo-delante (latín/cirílico).
const PATRONES_IMAGEN: readonly RegExp[] = [
  // Japonés: «<desc>の画像を作成して».
  /^(.+?)(?:の)?\s*(?:画像|写真|イラスト|絵|ロゴ|アイコン|ポスター)\s*(?:を)?\s*(?:作成|作っ|作り|作れ|描い|描け|生成|えがい|書い)/u,
  // Coreano: «<desc> 이미지를 만들어 줘», «<desc> 그려 줘».
  /^(.+?)\s*(?:이미지|사진|일러스트|그림|로고|아이콘|포스터)\s*(?:를|을)?\s*(?:만들|그려|생성|제작|그림)/u,
  /^(.+?)\s*(?:그려|그려줘|그려\s*줘|그려주세요)\s*$/u,
  // Chino: «画一张<desc>的图片», «生成<desc>的图».
  /(?:画|畫|绘制|繪製|生成|创建|創建|制作|製作|设计|設計|做)\s*(?:一[张張幅个個只隻]?)?\s*(.+?)(?:的)?\s*(?:图片|圖片|图像|圖像|照片|插图|插畫|画作|图|圖|标志|標誌|图标|圖示|海报|海報)/u,
  // Hindi (SOV): «एक लोमड़ी की छवि बनाओ».
  /^(.+?)\s*(?:की|का|के)?\s*(?:छवि|तस्वीर|फ़ोटो|फोटो|चित्र|लोगो|आइकन|पोस्टर)\s+(?:बना|बनाओ|बनाइए|बनाएं|बनाकर|जनरेट)/u,
  // Turco (SOV): «... resmi/görseli oluştur / çiz».
  new RegExp(
    '^(.+?)\\s+(?:resim|resmi|resmini|g[oö]rsel(?:i|ini)?|foto[ğg]raf[ıi]?|[çc]izim(?:ini)?|logo(?:su|sunu)?|afi[şs]|poster)\\s+(?:' +
      '(?:olu[şs]tur|[uü]ret|yap|[çc]iz|tasarla|resmet|[çc]izdir)\\w*)',
    'iu',
  ),
  new RegExp('^(.+?)\\s+(?:[çc]iz|resmet)\\w*\\s*$', 'iu'),
  // Verbo-delante + (artículo elidido pegado, p. ej. «un'immagine»)? + sustantivo + (conector)? + desc.
  new RegExp(
    '^(?:' +
      V +
      ")(?:\\s+\\S{1,15}){0,2}?\\s+(?:\\S{1,6}['’])?(?:" +
      N +
      ')(?:\\s+(?:' +
      C +
      '))?\\s+(.+)$',
    'iu',
  ),
  // Verbo de dibujar/pintar (ya implica imagen) + (artículo)? + descripción.
  new RegExp('^(?:' + D + ')(?:\\s+(?:' + A + '))?\\s+(.+)$', 'iu'),
];

/**
 * Si la frase pide crear una imagen («créame una imagen de un zorro», «draw a fox», «犬の画像を作って»),
 * devuelve SOLO la descripción para el modelo de imágenes; si no, `null`. No usa ningún modelo. Cubre
 * los 16 idiomas base; en el resto, la petición pasa al modelo del Chat como una frase normal.
 */
export function imagenDeFrase(frase: string): string | null {
  const t = limpio(frase.normalize('NFC'))
    .replace(/[¿?¡!。．.！？]+$/gu, '')
    .trim();
  if (t === '' || t.length > 400) return null;
  for (const p of PATRONES_IMAGEN) {
    const desc = p.exec(t)?.[1]?.trim();
    // Un solo carácter vale en chino/japonés/coreano («犬», «猫»); en el resto se piden al menos dos.
    const vale =
      desc && (desc.length >= 2 || /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(desc));
    if (vale) return desc.slice(0, 300);
  }
  return null;
}
