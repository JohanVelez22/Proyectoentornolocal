/**
 * Órdenes de la Agenda por Telegram (P4b). Siguen las reglas del bot:
 *  - lista cerrada: `/agenda` (consulta) y `/recordar`, `/editar_recordatorio`,
 *    `/borrar_recordatorio`, `/nota` y `/alarma` (acciones). Nada más;
 *  - las acciones vienen apagadas (`agenda` en Telegram › Comandos) y piden el PIN cada vez;
 *  - un recordatorio se crea solo con la orden explícita y su formato fijo
 *    (`/recordar AAAA-MM-DD HH:MM título | motivo`). El texto libre que responde la IA nunca llega
 *    aquí: este módulo solo analiza el argumento de una orden, sin interpretar lenguaje natural.
 *
 * Aquí está lo puro (analizar el argumento y elegir el recordatorio por su código); quién pide el
 * PIN y ejecuta es `Ordenes`.
 */

/** Lo que Telegram puede hacer con la Agenda. Nada más. */
export interface AgendaTelegram {
  /** Los recordatorios que aún van a sonar, el más próximo primero. */
  recordatorios(): Promise<RecordatorioTelegram[]>;
  crear(e: EntradaRecordatorioTelegram): Promise<void>;
  editar(id: string, e: EntradaRecordatorioTelegram): Promise<void>;
  borrar(id: string): Promise<void>;
  /** Guarda una nota en la Agenda. */
  crearNota(texto: string): Promise<void>;
  /** Una alarma del Reloj que suena una vez, la próxima vez que sea esa hora. */
  crearAlarma(hora: string, etiqueta: string): Promise<void>;
  /** Instante de una fecha y hora de pared en la zona de la Agenda. */
  instante(a: number, m: number, d: number, h: number, mi: number): number;
  /** `AAAA-MM-DD HH:MM` de un instante en la zona de la Agenda. */
  fecha(ms: number): string;
  ahora(): number;
}

export interface RecordatorioTelegram {
  /** Id completo (hexadecimal). En el chat se ve y se escribe su comienzo. */
  id: string;
  titulo: string;
  motivo: string;
  cuando: number;
}

export interface EntradaRecordatorioTelegram {
  titulo: string;
  motivo: string;
  cuando: number;
}

export interface TextosAgendaTelegram {
  /** Se añade a `/ayuda`. */
  ayuda: string;
  agendaTitulo: string;
  agendaVacia: string;
  /** Formato de `/recordar` (se manda cuando el argumento no se entiende). */
  formatoRecordar: string;
  formatoEditar: string;
  formatoBorrar: string;
  fechaPasada: string;
  /** `{codigo}`. */
  noExiste: string;
  /** `{titulo}`, `{fecha}`. */
  confirmarCrear: string;
  confirmarEditar: string;
  confirmarBorrar: string;
  creado: string;
  editado: string;
  borrado: string;
  formatoNota: string;
  formatoAlarma: string;
  /** `{titulo}`. */
  confirmarNota: string;
  /** `{hora}`. */
  confirmarAlarma: string;
  /** Dicen también dónde está en la app. */
  notaCreada: string;
  alarmaCreada: string;
}

export const MAX_TITULO_RECORDATORIO = 200;
export const MAX_MOTIVO_RECORDATORIO = 500;
/** Caracteres del id que se muestran (y los mínimos que se aceptan). */
export const LARGO_CODIGO_RECORDATORIO = 6;
export const MAX_RECORDATORIOS_CHAT = 15;

const FECHA_HORA = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?:\s+|$)/;
const CODIGO = /^[a-f0-9]{6,32}$/;

const limpio = (t: string): string =>
  Array.from(t, (c) => (c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f ? ' ' : c))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();

export type Analisis<T> = { ok: true; valor: T } | { ok: false; motivo: 'formato' | 'pasada' };

interface FechaTexto {
  cuando: number;
  resto: string;
}

/** `AAAA-MM-DD HH:MM` al comienzo del texto: una fecha real, no «2026-02-31». */
function fechaAlInicio(texto: string, agenda: AgendaTelegram): FechaTexto | null {
  const m = FECHA_HORA.exec(texto);
  if (!m) return null;
  const [a, mes, d, h, mi] = [m[1], m[2], m[3], m[4], m[5]].map(Number) as [
    number,
    number,
    number,
    number,
    number,
  ];
  if (mes < 1 || mes > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  // El calendario decide si el día existe (30 de febrero no).
  const real = new Date(Date.UTC(a, mes - 1, d));
  if (real.getUTCFullYear() !== a || real.getUTCMonth() !== mes - 1 || real.getUTCDate() !== d)
    return null;
  return { cuando: agenda.instante(a, mes, d, h, mi), resto: texto.slice(m[0].length) };
}

/** `título | motivo` (el motivo es opcional). Sin título, null. */
function tituloYMotivo(texto: string): { titulo: string; motivo: string } | null {
  const corte = texto.indexOf('|');
  const titulo = limpio(corte < 0 ? texto : texto.slice(0, corte)).slice(
    0,
    MAX_TITULO_RECORDATORIO,
  );
  const motivo = corte < 0 ? '' : limpio(texto.slice(corte + 1)).slice(0, MAX_MOTIVO_RECORDATORIO);
  return titulo === '' ? null : { titulo, motivo };
}

/** `/recordar AAAA-MM-DD HH:MM título | motivo`. */
export function analizarRecordar(
  argumento: string,
  agenda: AgendaTelegram,
): Analisis<EntradaRecordatorioTelegram> {
  const f = fechaAlInicio(argumento.trim(), agenda);
  if (!f) return { ok: false, motivo: 'formato' };
  const t = tituloYMotivo(f.resto);
  if (!t) return { ok: false, motivo: 'formato' };
  if (f.cuando <= agenda.ahora()) return { ok: false, motivo: 'pasada' };
  return { ok: true, valor: { ...t, cuando: f.cuando } };
}

/** `/editar_recordatorio <código> AAAA-MM-DD HH:MM [título | motivo]` (sin título, se conserva). */
export function analizarEditar(
  argumento: string,
  agenda: AgendaTelegram,
): Analisis<{ codigo: string; cuando: number; texto: { titulo: string; motivo: string } | null }> {
  const m = /^(\S+)\s+(.*)$/s.exec(argumento.trim());
  if (!m || !CODIGO.test(m[1]!.toLowerCase())) return { ok: false, motivo: 'formato' };
  const f = fechaAlInicio(m[2]!.trim(), agenda);
  if (!f) return { ok: false, motivo: 'formato' };
  if (f.cuando <= agenda.ahora()) return { ok: false, motivo: 'pasada' };
  return {
    ok: true,
    valor: { codigo: m[1]!.toLowerCase(), cuando: f.cuando, texto: tituloYMotivo(f.resto) },
  };
}

export const MAX_NOTA_TELEGRAM = 3000;
export const MAX_ETIQUETA_ALARMA = 80;

/** `/nota <texto>`: el texto tal cual (se conservan los saltos de línea), o null si está vacío. */
export function analizarNota(argumento: string): string | null {
  const t = Array.from(argumento, (c) => {
    const n = c.charCodeAt(0);
    return (n < 0x20 && c !== '\n') || n === 0x7f ? ' ' : c;
  })
    .join('')
    .trim()
    .slice(0, MAX_NOTA_TELEGRAM);
  return t === '' ? null : t;
}

/** `/alarma HH:MM [etiqueta]`, o null. */
export function analizarAlarma(argumento: string): { hora: string; etiqueta: string } | null {
  const m = /^(\d{1,2}):(\d{2})(?:\s+([\s\S]*))?$/.exec(argumento.trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return {
    hora: `${m[1]!.padStart(2, '0')}:${m[2]}`,
    etiqueta: limpio(m[3] ?? '').slice(0, MAX_ETIQUETA_ALARMA),
  };
}

/** El código de `/borrar_recordatorio <código>`, o null. */
export function analizarBorrar(argumento: string): string | null {
  const c = argumento.trim().toLowerCase();
  return CODIGO.test(c) ? c : null;
}

/** El recordatorio cuyo id empieza por el código; si no hay uno solo, null. */
export function resolverRecordatorio(
  lista: readonly RecordatorioTelegram[],
  codigo: string,
): RecordatorioTelegram | null {
  if (!CODIGO.test(codigo)) return null;
  const hallados = lista.filter((r) => r.id.startsWith(codigo));
  return hallados.length === 1 ? hallados[0]! : null;
}

/** Una línea de `/agenda`: código, fecha y título (sin el motivo: puede ser largo). */
export function lineaRecordatorio(r: RecordatorioTelegram, agenda: AgendaTelegram): string {
  return `• ${r.id.slice(0, LARGO_CODIGO_RECORDATORIO)} — ${agenda.fecha(r.cuando)} — ${limpio(r.titulo).slice(0, 80)}`;
}
