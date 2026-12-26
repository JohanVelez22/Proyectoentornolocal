/** Límites de la Agenda (P10). Sin importaciones: la ventana también los usa. */

export const LIMITES_AGENDA = {
  eventos: 5000,
  recordatorios: 1000,
  notas: 2000,
  pendientes: 200,
  titulo: 200,
  /** P4b: motivo de un recordatorio (lo que se lee en la ventana de la alarma). */
  motivo: 500,
  notasEvento: 5000,
  cuerpoNota: 200_000,
  etiquetas: 20,
  etiqueta: 40,
  /** Duración máxima de un evento: 60 días, en minutos. */
  duracionMin: 60 * 24 * 60,
  /** Tamaño máximo de un `.ics` que se importa. */
  icsBytes: 2 * 1024 * 1024,
  /** Tamaño máximo de lo que se baja de Google Calendar. */
  googleBytes: 10 * 1024 * 1024,
  googleEventos: 5000,
  googlePlazoMs: 20_000,
} as const;

export const AVISOS_POSPONER_MIN = [5, 10, 60] as const;
/** P4b: avisos previos que se pueden pedir en un recordatorio: 1 día, 1 hora y 10 minutos antes. */
export const AVISOS_PREVIOS_MIN = [1440, 60, 10] as const;
/** 17-dic: un evento con hora avisa 1 hora y 10 minutos antes. */
export const PREVIOS_EVENTO_MIN = [60, 10] as const;
/** P4b: «Aplazar a otra hora» llega, como mucho, a un año. */
export const APLAZAR_MAX_MS = 366 * 86_400_000;
/** Cada cuánto se vuelve a bajar el calendario de Google (30 min). */
export const GOOGLE_REFRESCO_MS = 30 * 60_000;
/** Tras un fallo (sin conexión al arrancar) se reintenta al minuto, y luego cada vez más tarde. */
export const GOOGLE_REINTENTO_MS = 60_000;
