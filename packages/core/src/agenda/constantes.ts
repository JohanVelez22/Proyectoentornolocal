/** Límites de la Agenda (P10). Sin importaciones: la ventana también los usa. */

export const LIMITES_AGENDA = {
  eventos: 5000,
  recordatorios: 1000,
  notas: 2000,
  pendientes: 200,
  titulo: 200,
  notasEvento: 5000,
  cuerpoNota: 200_000,
  etiquetas: 20,
  etiqueta: 40,
  /** Duración máxima de un evento: 60 días, en minutos. */
  duracionMin: 60 * 24 * 60,
  /** Tamaño máximo de un `.ics` que se importa. */
  icsBytes: 2 * 1024 * 1024,
  /** Tamaño máximo de lo que se baja de Google Calendar. */
  googleBytes: 5 * 1024 * 1024,
  googleEventos: 5000,
  googlePlazoMs: 20_000,
} as const;

export const AVISOS_POSPONER_MIN = [5, 10, 60] as const;
/** Cada cuánto se vuelve a bajar el calendario de Google (30 min). */
export const GOOGLE_REFRESCO_MS = 30 * 60_000;
