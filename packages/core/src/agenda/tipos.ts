/**
 * Tipos y límites de la Agenda (P10): calendario, recordatorios y notas, guardados en
 * `etc/agenda.json`. Sin secretos: la dirección de Google Calendar vive cifrada aparte.
 */
import { z } from 'zod';
import { LIMITES_AGENDA } from './constantes';
import { REPETICIONES } from './fechas';

export { AVISOS_POSPONER_MIN, GOOGLE_REFRESCO_MS, LIMITES_AGENDA } from './constantes';

const id = z.string().regex(/^[a-f0-9]{16,32}$/);
const instante = z.number().int().min(0).max(8_640_000_000_000_000);
const titulo = z.string().min(1).max(LIMITES_AGENDA.titulo);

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
}
