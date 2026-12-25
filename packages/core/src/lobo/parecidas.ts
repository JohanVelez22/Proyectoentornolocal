/**
 * Antes de repetir (17-dic): ¿ya existe lo que Zen-Pas propone crear? Y «¿qué recordatorios
 * tengo?», contestado con lo que hay en el equipo, sin modelo y sin que la agenda salga de aquí.
 */
import { accionDeFrase, imagenDeFrase, type AccionZenPas } from './acciones';
import { normalizarCharla } from './conversacion';
import { preguntaReservada } from './reservado';

/** Lo que ya tiene la persona (lo pone la ventana desde la Agenda y el Reloj). */
export interface LoQueHay {
  recordatorios: readonly { id: string; titulo: string; proximo: number | null }[];
  eventos: readonly { id: string; titulo: string; inicio: number }[];
  notas: readonly { id: string; titulo: string; cuerpo: string }[];
  alarmas: readonly { id: string; hora: string; etiqueta: string; activa: boolean }[];
}

export interface Parecida {
  tipo: 'recordatorio' | 'evento' | 'nota' | 'alarma';
  id: string;
  titulo: string;
  /** Instante de un recordatorio o evento. */
  cuando?: number;
  /** «HH:MM» de una alarma. */
  hora?: string;
}

/** Palabras que no distinguen una cosa de otra. */
const VACIAS = new Set(
  'a al el la los las un una unos unas de del en y o con para por que mi mis tu su me lo se the an of to in on at and or for my with i ir hacer go do recordar recordatorio reminder evento nota alarma'.split(
    ' ',
  ),
);

/** Palabras con significado, sin tildes ni mayúsculas (todas si no queda ninguna). */
export function palabrasClave(t: string): string[] {
  const todas = normalizarCharla(t).split(' ').filter(Boolean);
  const utiles = todas.filter((p) => !VACIAS.has(p));
  return [...new Set(utiles.length > 0 ? utiles : todas)];
}

/** ¿Dicen lo mismo? Iguales, o una contiene casi todo lo que dice la otra. */
export function titulosParecidos(a: string, b: string): boolean {
  const x = palabrasClave(a);
  const y = palabrasClave(b);
  if (x.length === 0 || y.length === 0) return false;
  const comunes = x.filter((p) => y.includes(p)).length;
  return comunes / (x.length + y.length - comunes) >= 0.6;
}

/** Lo más parecido que ya existe, o null. Con varias, la de fecha más cercana a la propuesta. */
export function buscarParecida(a: AccionZenPas, hay: LoQueHay, ahora: number): Parecida | null {
  if (a.tipo === 'recordatorio' || a.tipo === 'evento') {
    const cuando = a.tipo === 'recordatorio' ? a.cuando : a.inicio;
    const candidatas: (Parecida & { cuando: number })[] = [
      ...hay.recordatorios.flatMap((r) =>
        r.proximo !== null && r.proximo > ahora
          ? [{ tipo: 'recordatorio' as const, id: r.id, titulo: r.titulo, cuando: r.proximo }]
          : [],
      ),
      ...hay.eventos.flatMap((e) =>
        e.inicio > ahora
          ? [{ tipo: 'evento' as const, id: e.id, titulo: e.titulo, cuando: e.inicio }]
          : [],
      ),
    ].filter((c) => titulosParecidos(c.titulo, a.titulo));
    candidatas.sort((x, y) => Math.abs(x.cuando - cuando) - Math.abs(y.cuando - cuando));
    return candidatas[0] ?? null;
  }
  if (a.tipo === 'alarma') {
    const x = hay.alarmas.find((v) => v.activa && v.hora === a.hora);
    return x ? { tipo: 'alarma', id: x.id, titulo: x.etiqueta, hora: x.hora } : null;
  }
  if (a.tipo === 'nota') {
    const cuerpo = normalizarCharla(a.cuerpo);
    const x = hay.notas.find(
      (v) =>
        normalizarCharla(v.cuerpo) === cuerpo ||
        (a.titulo !== '' && normalizarCharla(v.titulo) === normalizarCharla(a.titulo)),
    );
    return x ? { tipo: 'nota', id: x.id, titulo: x.titulo || x.cuerpo.slice(0, 60) } : null;
  }
  return null;
}

// ---------------------------------------------------------------- «¿qué recordatorios tengo?»

export interface ConsultaZenPas {
  /** `agenda`: recordatorios y eventos juntos. */
  tipo: 'agenda' | 'recordatorio' | 'evento' | 'alarma' | 'nota' | 'temporizador';
  /** Palabras que tiene que llevar («¿tengo un recordatorio de la fiesta?»). */
  busca: string[];
  /** 0 hoy, 1 mañana, 7 esta semana; null, cuando sea. */
  dias: 0 | 1 | 7 | null;
}

const COSAS: readonly (readonly [string, ConsultaZenPas['tipo']])[] = [
  ['recordatorios?|reminders?', 'recordatorio'],
  ['eventos?|citas?|reunion(?:es)?|events?|appointments?|meetings?', 'evento'],
  ['alarmas?|alarms?', 'alarma'],
  ['notas?|notes?|apuntes', 'nota'],
  ['temporizador(?:es)?|timers?', 'temporizador'],
  ['agenda|calendario|calendar|pendientes?', 'agenda'],
];
const CUALQUIERA = COSAS.map(([p]) => p).join('|');
/** «¿tengo…?», «¿qué … tengo / hay?», «muéstrame mis …». Nunca «¿cómo creo una alarma?». */
const PREGUNTA = new RegExp(
  `^(?:(?:ya )?(?:tengo|hay|existe)|(?:que|cual(?:es)?|cuant[oa]s) (?:son )?(?:mis )?(?:proxim[oa]s )?(?:${CUALQUIERA})(?: (?:tengo|hay|me quedan?|estan?|puse|activ[oa]s|pendientes|guardad[oa]s|hoy|manana)|$)|(?:cuales son|muestra(?:me)?|ensena(?:me)?|lista(?:me)?|dime|ver|revisa|mira|busca) (?:todos |todas )?(?:mis|los|las|mi|la|el) |(?:do i (?:already )?have|are there|is there)|(?:what|which|how many) (?:${CUALQUIERA}) (?:do i have|are there|have i)|(?:show(?: me)?|list|check) (?:all )?my )`,
  'u',
);
const QUE_TENGO =
  /^(?:que (?:mas )?tengo|what(?: do i have| s)(?: on)?)(?: (?:que hacer|pendiente|agendado|programado|scheduled|planned|para|for|en|on|in))*(?: (?:la|mi|my|the))? ?(?:agenda|calendario|calendar|hoy|manana|today|tomorrow|esta semana|this week|pendiente)/u;

/** Pregunta por lo que ya tiene en la Agenda o el Reloj, o null. Español e inglés. */
export function consultaDeFrase(frase: string): ConsultaZenPas | null {
  const t = normalizarCharla(frase)
    .replace(
      /^(?:(?:hola|oye|hey|hi|zen ?pas|por favor|porfa|please|puedes|can you|could you) )+/u,
      '',
    )
    .trim();
  if (t === '' || t.length > 120) return null;
  const dias = /\b(?:hoy|today|tonight)\b/u.test(t)
    ? 0
    : /\b(?:manana|tomorrow)\b/u.test(t)
      ? 1
      : /\b(?:semana|week)\b/u.test(t)
        ? 7
        : null;
  if (QUE_TENGO.test(t)) return { tipo: 'agenda', busca: [], dias };
  if (!PREGUNTA.test(t)) return null;
  const cosa = COSAS.map(([p, tipo]) => ({
    m: new RegExp(`(?:^| )(?:${p})(?= |$)`, 'u').exec(t),
    tipo,
  }))
    .filter((x) => x.m !== null)
    .sort((a, b) => a.m!.index - b.m!.index)[0];
  if (!cosa) return null;
  const resto = t.slice(cosa.m!.index + cosa.m![0].length);
  const de =
    /^ ?(?:ya )?(?:de|del|para|sobre|con|llamad[oa]|about|for|to|named|called) (.+)$/u.exec(resto);
  const FECHA = new Set(
    'hoy manana semana esta today tomorrow week this pasado tarde noche puest puesto creado guardado'.split(
      ' ',
    ),
  );
  const busca = de ? palabrasClave(de[1]!).filter((p) => !FECHA.has(p)) : [];
  return { tipo: cosa.tipo, busca, dias };
}

// ---------------------------------------------------------------- lo que pide una frase

export interface FraseEntendida {
  accion: AccionZenPas | null;
  consulta: ConsultaZenPas | null;
  /** Pregunta cómo está hecho el programa. */
  reservado: boolean;
  /** Descripción de la imagen que se pide crear («crea una imagen de…»), o null. */
  imagen: string | null;
}

/**
 * Lo que una frase del Chat pide a las herramientas, sin modelo. En el Chat, «escribe una nota de
 * agradecimiento» es un texto que se quiere leer: solo se guarda lo que dice «anota» o «apunta».
 */
export function entenderFrase(frase: string, ahora: number, zona: string): FraseEntendida {
  const reservado = preguntaReservada(frase);
  const a = reservado ? null : accionDeFrase(frase, ahora, zona);
  const accion =
    a?.tipo === 'nota' &&
    !/(?:^|[\s,])(?:an[oó]ta(?:me)?|apunta(?:me)?|toma\s+nota|take\s+a\s+note|guarda(?:me)?)(?=[\s,:])/i.test(
      frase.slice(0, 60),
    )
      ? null
      : a;
  const imagen = accion || reservado ? null : imagenDeFrase(frase);
  return {
    accion,
    consulta: accion || reservado || imagen ? null : consultaDeFrase(frase),
    reservado,
    imagen,
  };
}
