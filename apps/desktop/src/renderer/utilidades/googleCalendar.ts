/**
 * Enlaces de Google Calendar que no necesitan cuenta conectada ni credenciales: Google abre su
 * propio formulario con el evento ya escrito y la persona lo guarda con un clic. Nada sale de este
 * equipo salvo lo que va en el enlace (título, fechas y notas del evento), y solo al pulsarlo.
 */

/** Página de Google donde se importa un `.ics` (Configuración › Importar y exportar). */
export const GOOGLE_IMPORTAR_URL = 'https://calendar.google.com/calendar/u/0/r/settings/export';

/**
 * Las notas van en la dirección: se recortan por su largo YA CODIFICADO (un carácter chino o un
 * emoji ocupa 9–12), para que Google no responda «URI demasiado larga».
 */
const MAX_NOTAS = 1500;
const MAX_NOTAS_CODIFICADAS = 4000;

function notasCortas(notas: string): string {
  let n = notas.length > MAX_NOTAS ? notas.slice(0, MAX_NOTAS) : notas;
  while (encodeURIComponent(n).length > MAX_NOTAS_CODIFICADAS) n = [...n].slice(0, -50).join('');
  return n.length < notas.length ? `${n}…` : n;
}

const dos = (n: number): string => String(n).padStart(2, '0');

/** `AAAAMMDDTHHMMSSZ` en UTC. */
function instanteUtc(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${dos(d.getUTCMonth() + 1)}${dos(d.getUTCDate())}T${dos(
    d.getUTCHours(),
  )}${dos(d.getUTCMinutes())}${dos(d.getUTCSeconds())}Z`;
}

/** `AAAAMMDD` del día local de ese instante. */
function diaLocal(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}`;
}

export interface EventoParaGoogle {
  titulo: string;
  inicio: number;
  duracionMin: number;
  todoElDia: boolean;
  notas: string;
}

/** Enlace «Añadir a Google Calendar» con el evento ya escrito. */
export function enlaceGoogleCalendar(e: EventoParaGoogle): string {
  let fechas: string;
  if (e.todoElDia) {
    // Google cuenta el día final como excluido: un día de duración termina al día siguiente.
    const dias = Math.max(1, Math.round(e.duracionMin / 1440));
    const fin = new Date(e.inicio);
    fin.setDate(fin.getDate() + dias);
    fechas = `${diaLocal(e.inicio)}/${diaLocal(fin.getTime())}`;
  } else {
    fechas = `${instanteUtc(e.inicio)}/${instanteUtc(e.inicio + Math.max(0, e.duracionMin) * 60_000)}`;
  }
  const p = new URLSearchParams({ action: 'TEMPLATE', text: e.titulo, dates: fechas });
  const notas = e.notas.trim();
  if (notas) p.set('details', notasCortas(notas));
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}
