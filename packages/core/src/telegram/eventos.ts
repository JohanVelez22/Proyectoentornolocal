/**
 * Eventos de Telegram (P9a): cada mensaje o comando recibido y cada respuesta del bot queda como
 * un evento con id, hora, chat, usuario, tipo, resumen corto, resultado y duración.
 *
 * - El resumen pasa SIEMPRE por `textoParaRegistro` (quien llama): sin tokens, claves ni rutas; el
 *   token del bot no entra aquí en ningún campo.
 * - Se guardan en la carpeta de datos (`run/telegram-eventos.json`) con tope y rotación: al pasar de
 *   `MAX_EVENTOS_TELEGRAM` se descartan los más viejos.
 * - Cada evento cerrado se anota también como una línea en `logs/telegram.log`, que el visor de
 *   Registros ya sabe seguir (rota a `.1` al pasar de 1 MB).
 * - La exportación a CSV neutraliza las fórmulas: el texto viene de Telegram, o sea, de fuera.
 * - B2: muchos chats desconocidos que se turnan no inundan la lista: pasado un tope por minuto
 *   suman a un único evento contador, y el JSON se reescribe agrupado (no en cada mensaje).
 */
import { randomBytes } from 'node:crypto';
import { appendFile, mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { celdaCsv } from '../ia/usoIa';

/**
 * P9b: `pin` es la respuesta con el PIN (su texto NUNCA se guarda: el resumen va vacío) y
 * `seguridad` lo que pasa con el PIN, el bloqueo y el correo de recuperación.
 */
export type TipoEventoTelegram = 'mensaje' | 'comando' | 'respuesta' | 'pin' | 'seguridad';
/** P9b: lo ÚNICO que se anota de un PIN: si fue correcto o no (ni el PIN ni su largo). */
export type ResultadoPinTelegram = 'correcto' | 'incorrecto';
export type ResultadoEventoTelegram = 'ok' | 'error' | 'ignorado' | 'limitado' | 'pendiente';

export interface EventoTelegram {
  /** Único y estable (`tg-` y 12 hexadecimales). */
  id: string;
  fecha: string;
  /** Chat de origen (o destino, en una respuesta); null si no aplica. */
  chat: number | null;
  /** @usuario de Telegram sin la arroba (solo letras, números y `_`); null si no tiene. */
  usuario: string | null;
  tipo: TipoEventoTelegram;
  /** Texto corto y sin secretos; vacío en lo que viene de chats no aprobados. */
  resumen: string;
  resultado: ResultadoEventoTelegram;
  /** Lo que tardó en atenderse (para una pregunta, hasta enviar la respuesta); null si no se midió. */
  duracionMs: number | null;
  /** Modelo que respondió, p. ej. «Ollama · qwen2.5-coder:7b» (solo en las preguntas a Zen-Pas). */
  modelo: string | null;
  /** El modelo que respondió es de este equipo (null si no hubo modelo). */
  local: boolean | null;
  /** Mensajes iguales y seguidos de un chat ignorado que se contaron en este mismo evento. */
  repeticiones: number;
  /** P9b: resultado del PIN de una acción remota (null si la orden no lo pedía o no llegó). */
  pin: ResultadoPinTelegram | null;
}

export type NuevoEventoTelegram = Omit<
  EventoTelegram,
  'id' | 'fecha' | 'duracionMs' | 'modelo' | 'local' | 'repeticiones' | 'pin'
> &
  Partial<Pick<EventoTelegram, 'duracionMs' | 'modelo' | 'local' | 'pin'>>;

export const MAX_EVENTOS_TELEGRAM = 5000;
/** Tamaño del registro de texto a partir del cual rota. */
export const MAX_BYTES_LOG_TELEGRAM = 1024 * 1024;
/** Un chat ignorado que vuelve a escribir dentro de este plazo suma al mismo evento. */
export const PLAZO_REPETICION_MS = 60_000;
/**
 * B2: eventos «ignorado» nuevos por minuto, sumando TODOS los chats. Pasado el tope (p. ej. muchos
 * chats desconocidos que se turnan) el resto suma a un solo evento contador (sin chat ni texto).
 */
export const MAX_IGNORADOS_MINUTO = 20;
/** B2: el JSON se reescribe como mucho una vez por este plazo (`guardado()` lo fuerza). */
export const RETARDO_GUARDADO_MS = 500;

const TIPOS: readonly TipoEventoTelegram[] = [
  'mensaje',
  'comando',
  'respuesta',
  'pin',
  'seguridad',
];
const RESULTADOS: readonly ResultadoEventoTelegram[] = [
  'ok',
  'error',
  'ignorado',
  'limitado',
  'pendiente',
];
const USUARIO = /^[A-Za-z0-9_]{1,64}$/;

export interface DepsAlmacenEventos {
  /** `run/telegram-eventos.json`; sin él, los eventos viven solo en memoria. */
  archivo?: string;
  /** `logs/telegram.log`: una línea por evento cerrado, para el visor de Registros. */
  archivoLog?: string;
  max?: number;
  maxBytesLog?: number;
  /** B2: retardo del guardado agrupado (pruebas). */
  retardoGuardadoMs?: number;
  ahora: () => number;
}

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

/** Un evento leído del disco, o null si está dañado (un archivo editado a mano no rompe nada). */
function leerEvento(x: unknown): EventoTelegram | null {
  const o = objeto(x);
  if (!o) return null;
  const { id, fecha, tipo, resultado, resumen } = o;
  if (typeof id !== 'string' || !/^tg-[0-9a-f]{12}$/.test(id)) return null;
  if (typeof fecha !== 'string' || Number.isNaN(Date.parse(fecha))) return null;
  if (!TIPOS.includes(tipo as TipoEventoTelegram)) return null;
  if (!RESULTADOS.includes(resultado as ResultadoEventoTelegram)) return null;
  if (typeof resumen !== 'string') return null;
  const usuario =
    typeof o['usuario'] === 'string' && USUARIO.test(o['usuario']) ? o['usuario'] : null;
  return {
    id,
    fecha,
    chat: typeof o['chat'] === 'number' && Number.isSafeInteger(o['chat']) ? o['chat'] : null,
    usuario,
    tipo: tipo as TipoEventoTelegram,
    resumen: resumen.slice(0, 200),
    // Un evento que quedó «pendiente» al cerrar la app ya no se va a completar.
    resultado: resultado === 'pendiente' ? 'error' : (resultado as ResultadoEventoTelegram),
    duracionMs:
      typeof o['duracionMs'] === 'number' &&
      Number.isFinite(o['duracionMs']) &&
      o['duracionMs'] >= 0
        ? Math.round(o['duracionMs'])
        : null,
    modelo: typeof o['modelo'] === 'string' ? o['modelo'].slice(0, 120) : null,
    local: typeof o['local'] === 'boolean' ? o['local'] : null,
    repeticiones:
      typeof o['repeticiones'] === 'number' && o['repeticiones'] >= 1
        ? Math.min(Math.floor(o['repeticiones']), 1_000_000)
        : 1,
    pin: o['pin'] === 'correcto' || o['pin'] === 'incorrecto' ? o['pin'] : null,
  };
}

export class AlmacenEventosTelegram {
  private eventos: EventoTelegram[] = [];
  private cola: Promise<void> = Promise.resolve();
  private bytesLog: number | null = null;
  private readonly max: number;
  private readonly maxBytesLog: number;
  /** B2: horas de los últimos eventos «ignorado» nuevos y el evento contador vigente. */
  private ignoradosVentana: number[] = [];
  private contador: EventoTelegram | null = null;
  private temporizador: ReturnType<typeof setTimeout> | null = null;
  /** Cuántas veces se escribió el JSON (pruebas del guardado agrupado). */
  escrituras = 0;

  constructor(private readonly d: DepsAlmacenEventos) {
    this.max = d.max ?? MAX_EVENTOS_TELEGRAM;
    this.maxBytesLog = d.maxBytesLog ?? MAX_BYTES_LOG_TELEGRAM;
    if (!d.archivo) return;
    try {
      const crudo = JSON.parse(readFileSync(d.archivo, 'utf8')) as unknown;
      if (Array.isArray(crudo)) {
        this.eventos = crudo
          .flatMap((x) => {
            const e = leerEvento(x);
            return e ? [e] : [];
          })
          .slice(0, this.max);
      }
    } catch {
      // sin archivo o dañado: vacío
    }
  }

  /** Los eventos, del más nuevo al más viejo. */
  lista(): EventoTelegram[] {
    return this.eventos.map((e) => ({ ...e }));
  }

  /** El último evento de una pregunta con modelo (para saber con qué y cuánto tardó la última). */
  ultimaRespuestaConModelo(): EventoTelegram | null {
    const e = this.eventos.find(
      (x) => x.modelo !== null && x.resultado === 'ok' && x.duracionMs !== null,
    );
    return e ? { ...e } : null;
  }

  /** Anota un evento nuevo y lo devuelve (con su id). */
  agregar(n: NuevoEventoTelegram): EventoTelegram {
    const ahora = this.d.ahora();
    // Un desconocido que insiste no debe llenar el tope y echar los eventos de verdad.
    if (n.resultado === 'ignorado') {
      this.ignoradosVentana = this.ignoradosVentana.filter((x) => ahora - x < 60_000);
      const c = this.contador;
      if (this.ignoradosVentana.length >= MAX_IGNORADOS_MINUTO) {
        if (c && this.eventos.includes(c) && ahora - Date.parse(c.fecha) < 60_000) {
          c.repeticiones += 1;
          this.guardar();
          return { ...c };
        }
        // Un evento contador nuevo: ni chat, ni usuario, ni texto de quien insiste.
        const e = this.nuevo(ahora, {
          tipo: 'mensaje',
          chat: null,
          usuario: null,
          resumen: '',
          resultado: 'ignorado',
        });
        this.contador = e;
        return { ...e };
      }
    }
    if (n.resultado === 'ignorado' || n.resultado === 'limitado') {
      const previo = this.eventos[0];
      if (
        previo &&
        previo.resultado === n.resultado &&
        previo.chat === n.chat &&
        previo.tipo === n.tipo &&
        ahora - Date.parse(previo.fecha) < PLAZO_REPETICION_MS
      ) {
        previo.repeticiones += 1;
        this.guardar();
        return { ...previo };
      }
    }
    if (n.resultado === 'ignorado') this.ignoradosVentana.push(ahora);
    return { ...this.nuevo(ahora, n) };
  }

  /** Crea, anota y devuelve (por referencia) un evento nuevo. */
  private nuevo(ahora: number, n: NuevoEventoTelegram): EventoTelegram {
    const usuario = n.usuario !== null && USUARIO.test(n.usuario) ? n.usuario : null;
    const e: EventoTelegram = {
      id: `tg-${randomBytes(6).toString('hex')}`,
      fecha: new Date(ahora).toISOString(),
      chat: n.chat,
      usuario,
      tipo: n.tipo,
      resumen: n.resumen,
      resultado: n.resultado,
      duracionMs: n.duracionMs ?? null,
      modelo: n.modelo ?? null,
      local: n.local ?? null,
      repeticiones: 1,
      pin: n.pin ?? null,
    };
    this.eventos.unshift(e);
    if (this.eventos.length > this.max) this.eventos.length = this.max;
    this.guardar();
    if (e.resultado !== 'pendiente') this.anotarLinea(e);
    return e;
  }

  /** Cierra un evento pendiente (o corrige uno) con su resultado y su duración. */
  cerrar(
    id: string,
    c: Partial<Pick<EventoTelegram, 'resultado' | 'duracionMs' | 'modelo' | 'local' | 'pin'>>,
  ): void {
    const e = this.eventos.find((x) => x.id === id);
    if (!e) return;
    const eraPendiente = e.resultado === 'pendiente';
    if (c.resultado !== undefined) e.resultado = c.resultado;
    if (c.duracionMs !== undefined)
      e.duracionMs = c.duracionMs === null ? null : Math.round(c.duracionMs);
    if (c.modelo !== undefined) e.modelo = c.modelo;
    if (c.local !== undefined) e.local = c.local;
    if (c.pin !== undefined) e.pin = c.pin;
    this.guardar();
    if (eraPendiente && e.resultado !== 'pendiente') this.anotarLinea(e);
  }

  borrar(): void {
    this.eventos = [];
    this.contador = null;
    this.ignoradosVentana = [];
    this.guardar();
  }

  /** Resuelve cuando lo pendiente ya está en disco (escribe ya lo que esperaba el agrupado). */
  async guardado(): Promise<void> {
    if (this.temporizador) {
      clearTimeout(this.temporizador);
      this.temporizador = null;
      this.escribir();
    }
    await this.cola;
  }

  /** B2: agrupa las escrituras: muchos eventos seguidos reescriben el JSON una sola vez. */
  private guardar(): void {
    if (!this.d.archivo || this.temporizador) return;
    this.temporizador = setTimeout(() => {
      this.temporizador = null;
      this.escribir();
    }, this.d.retardoGuardadoMs ?? RETARDO_GUARDADO_MS);
    this.temporizador.unref?.();
  }

  private escribir(): void {
    const archivo = this.d.archivo;
    if (!archivo) return;
    const texto = JSON.stringify(this.eventos);
    this.escrituras += 1;
    this.cola = this.cola
      .then(async () => {
        await mkdir(path.dirname(archivo), { recursive: true });
        const tmp = `${archivo}.tmp`;
        await writeFile(tmp, texto, 'utf8');
        await rename(tmp, archivo);
      })
      .catch(() => undefined);
  }

  private anotarLinea(e: EventoTelegram): void {
    const archivo = this.d.archivoLog;
    if (!archivo) return;
    const linea = `${lineaDeEvento(e)}\n`;
    this.cola = this.cola
      .then(async () => {
        await mkdir(path.dirname(archivo), { recursive: true });
        if (this.bytesLog === null) {
          this.bytesLog = await stat(archivo).then(
            (s) => s.size,
            () => 0,
          );
        }
        if (this.bytesLog >= this.maxBytesLog) {
          await rename(archivo, `${archivo}.1`).catch(() => undefined);
          this.bytesLog = 0;
        }
        await appendFile(archivo, linea, 'utf8');
        this.bytesLog += Buffer.byteLength(linea);
      })
      .catch(() => undefined);
  }
}

/** Una línea del registro de texto (visor de Registros): hora, nivel, tipo, id, quién y resumen. */
export function lineaDeEvento(e: EventoTelegram): string {
  const nivel = e.resultado === 'error' ? 'ERROR' : e.resultado === 'ok' ? 'INFO' : 'WARN';
  const quien = e.usuario ? `@${e.usuario}` : '-';
  const dur = e.duracionMs === null ? '' : ` ${e.duracionMs} ms`;
  const rep = e.repeticiones > 1 ? ` x${e.repeticiones}` : '';
  const modelo = e.modelo ? ` [${e.modelo}]` : '';
  const pin = e.pin === null ? '' : ` pin=${e.pin}`;
  return `${e.fecha} ${nivel} ${e.tipo} ${e.id} chat=${e.chat ?? '-'} ${quien} ${e.resultado}${dur}${rep}${modelo}${pin} ${e.resumen}`.trimEnd();
}

export const COLUMNAS_CSV_EVENTOS = [
  'id',
  'fecha',
  'chat_id',
  'usuario',
  'tipo',
  'resumen',
  'resultado',
  'duracion_ms',
  'modelo',
  'repeticiones',
  'pin',
] as const;

/** CSV de los eventos (con encabezado y BOM para que Excel respete las tildes). */
export function eventosACsv(eventos: readonly EventoTelegram[]): string {
  const filas = eventos.map((e) =>
    [
      e.id,
      e.fecha,
      e.chat,
      e.usuario ?? '',
      e.tipo,
      e.resumen,
      e.resultado,
      e.duracionMs,
      e.modelo,
      e.repeticiones,
      e.pin,
    ]
      .map((c) => (c === null ? '' : celdaCsv(c)))
      .join(','),
  );
  return `\uFEFF${[COLUMNAS_CSV_EVENTOS.join(','), ...filas].join('\r\n')}\r\n`;
}
