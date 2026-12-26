/**
 * Tipos y límites de la Agenda (P10): calendario, recordatorios y notas, guardados en
 * `etc/agenda.json`. Sin secretos: la dirección de Google Calendar vive cifrada aparte.
 */
import { z } from 'zod';
import { LIMITES_AGENDA } from './constantes';
import { REPETICIONES } from './fechas';
import { SONIDOS_RELOJ, type SonidoReloj } from '../reloj/constantes';

export {
  APLAZAR_MAX_MS,
  AVISOS_POSPONER_MIN,
  AVISOS_PREVIOS_MIN,
  GOOGLE_REFRESCO_MS,
  GOOGLE_REINTENTO_MS,
  LIMITES_AGENDA,
  PREVIOS_EVENTO_MIN,
} from './constantes';

/** P4b: motivo, avisos previos y tono. Un archivo anterior no los trae: valen lo de siempre. */
const motivo = z.string().max(LIMITES_AGENDA.motivo).default('');
const sonido = z.enum(SONIDOS_RELOJ).default('suave').catch('suave');
/** 17-dic: avisar desde la víspera, cuándo se avisó por última vez y hasta cuándo callar. */
const insistir = z.boolean().default(true).catch(true);
const minutosPrevios = z.array(z.number().int().min(1).max(10_080)).max(8).default([]).catch([]);

const id = z.string().regex(/^[a-f0-9]{16,32}$/);
const instante = z.number().int().min(0).max(8_640_000_000_000_000);
const titulo = z.string().min(1).max(LIMITES_AGENDA.titulo);
const instanteONada = instante.nullable().default(null).catch(null);

export const EventoSchema = z.object({
  id,
  titulo,
  inicio: instante,
  /** Minutos; 0 = sin duración. En un evento de todo el día, múltiplos de 1440. */
  duracionMin: z.number().int().min(0).max(LIMITES_AGENDA.duracionMin),
  todoElDia: z.boolean(),
  notas: z.string().max(LIMITES_AGENDA.notasEvento),
  proyectoId: z.string().min(1).max(128).nullable(),
  /** UID de un `.ics` importado: evita duplicar al volver a importar el mismo archivo. */
  uidIcs: z.string().max(256).nullable(),
  creado: instante,
  modificado: instante,
  avisar: insistir,
  previosDados: minutosPrevios,
  ultimoInsistir: instanteONada,
  callarHasta: instanteONada,
});
export type Evento = z.infer<typeof EventoSchema>;

export const RecordatorioSchema = z.object({
  id,
  titulo,
  /** Primera hora de disparo; las repeticiones parten de ella. */
  cuando: instante,
  repetir: z.enum(REPETICIONES),
  /** Zona de la que se toma la hora de pared de las repeticiones. */
  zona: z.string().min(1).max(64),
  /** Próximo disparo de la serie, o null si ya no tiene (una sola vez y ya sonó). */
  proximo: instante.nullable(),
  /** Disparo extra pendiente por un «Posponer». */
  aplazadoHasta: instante.nullable(),
  proyectoId: z.string().min(1).max(128).nullable(),
  creado: instante,
  /** P4b: por qué (se lee en la ventana de la alarma, debajo del título). */
  motivo,
  /** P4b: minutos de antelación con los que se avisa antes (`AVISOS_PREVIOS_MIN`). */
  avisosPrevios: minutosPrevios,
  /** P4b: avisos previos ya dados para el disparo `proximo` (se vacía cuando este cambia). */
  previosDados: minutosPrevios,
  /** P4b: tono con el que suena. */
  sonido,
  insistir,
  ultimoInsistir: instanteONada,
  callarHasta: instanteONada,
});
export type Recordatorio = z.infer<typeof RecordatorioSchema>;

/** Un recordatorio que ya sonó y la persona aún no atendió (descartó o pospuso). */
export const PendienteSchema = z.object({
  id,
  recordatorioId: id,
  titulo,
  /** La hora en que debía sonar. */
  programado: instante,
  /** La hora en que sonó (o en que se vio que se había perdido). */
  disparado: instante,
  /** Sonó mientras la aplicación estaba cerrada. */
  perdido: z.boolean(),
  motivo,
  sonido,
});
export type Pendiente = z.infer<typeof PendienteSchema>;

export const NotaSchema = z.object({
  id,
  titulo: z.string().max(LIMITES_AGENDA.titulo),
  cuerpo: z.string().max(LIMITES_AGENDA.cuerpoNota),
  etiquetas: z.array(z.string().min(1).max(LIMITES_AGENDA.etiqueta)).max(LIMITES_AGENDA.etiquetas),
  fijada: z.boolean(),
  proyectoId: z.string().min(1).max(128).nullable(),
  creado: instante,
  modificado: instante,
});
export type Nota = z.infer<typeof NotaSchema>;

export const ArchivoAgendaSchema = z.object({
  version: z.literal(1),
  eventos: z.array(EventoSchema).max(LIMITES_AGENDA.eventos),
  recordatorios: z.array(RecordatorioSchema).max(LIMITES_AGENDA.recordatorios),
  notas: z.array(NotaSchema).max(LIMITES_AGENDA.notas),
  pendientes: z.array(PendienteSchema).max(LIMITES_AGENDA.pendientes),
  google: z.object({ activo: z.boolean() }),
});
export type ArchivoAgenda = z.infer<typeof ArchivoAgendaSchema>;

export const AGENDA_VACIA = (): ArchivoAgenda => ({
  version: 1,
  eventos: [],
  recordatorios: [],
  notas: [],
  pendientes: [],
  google: { activo: false },
});

/** Un evento de solo lectura que viene de Google Calendar (o de un `.ics` externo). */
export interface EventoExterno {
  /** UID + inicio: único dentro de la lista. */
  id: string;
  titulo: string;
  inicio: number;
  duracionMin: number;
  todoElDia: boolean;
  notas: string;
}

/** Un evento tal como se entrega para sincronizarlo con otro calendario (MCP). */
export interface EventoSincronizable {
  /** `google`: viene de la dirección secreta (solo lectura); `wolfcore`: es de la persona. */
  origen: 'wolfcore' | 'google';
  titulo: string;
  inicio: number;
  duracionMin: number;
  todoElDia: boolean;
  notas: string;
}

export interface EstadoGoogle {
  configurado: boolean;
  /** Últimos 4 caracteres de la dirección secreta (nunca más). */
  final: string | null;
  /** ¿El sistema puede cifrar para guardarla? */
  cifradoDisponible: boolean;
  ultimaActualizacion: number | null;
  /** Código del último fallo (`agenda.google_*`), o null. */
  error: string | null;
  cantidad: number;
  /** Se alcanzó el tope de eventos: hay más en Google de los que se muestran. */
  cortado: boolean;
}

export interface EstadoAgenda {
  eventos: Evento[];
  recordatorios: Recordatorio[];
  notas: Nota[];
  pendientes: Pendiente[];
  google: EstadoGoogle;
}

/** Lo que cruza al exterior (p. ej. Telegram) de lo que viene: sin notas ni proyecto. */
export interface ProximoAgenda {
  tipo: 'evento' | 'recordatorio' | 'google';
  titulo: string;
  cuando: number;
}

/** Evento del núcleo cuando suena un recordatorio. */
export interface AvisoAgenda {
  id: string;
  recordatorioId: string;
  titulo: string;
  programado: number;
  disparado: number;
  perdido: boolean;
  /** P4b: el motivo del recordatorio ('' si no tiene). */
  motivo: string;
  /** P4b: el tono elegido. */
  sonido: SonidoReloj;
  /**
   * P4b: con valor, es un aviso PREVIO (faltan esos minutos para `programado`): solo informa, no
   * deja nada pendiente ni abre la ventana de la alarma.
   */
  previoMin?: number;
  /** 17-dic: no es uno de los avisos previos elegidos, sino «lo tiene mañana» de vez en cuando. */
  insistente?: true;
  /** Es de un evento del calendario (`recordatorioId` es entonces el id del evento). */
  evento?: true;
}
