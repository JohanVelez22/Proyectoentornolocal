/**
 * Grabaciones de terminal en formato asciicast (el de asciinema): se graba en v2 (cabecera JSON en
 * la primera línea y un evento `[tiempo, código, datos]` por línea) y se leen v1, v2 y v3.
 *
 * Por omisión solo se graba la SALIDA (`o`): lo que se ve en pantalla. La ENTRADA (`i`, las teclas
 * pulsadas) va desactivada porque capturaría lo que se escribe sin eco, como las contraseñas.
 */
import { PATRONES_SECRETOS } from '../patronesSecretos';
import { ErrorWolf } from '../errores';
import { LIMITES_TERMINAL, type CastLeido, type RevisionCast } from './tipos';

export interface OpcionesGrabador {
  columnas: number;
  filas: number;
  titulo?: string | null;
  /** Graba también las teclas (`i`). Desactivado por omisión. */
  entrada?: boolean;
  /** Reloj en milisegundos (las pruebas lo fijan). */
  reloj?: () => number;
  /** Hora de inicio (Unix, segundos) para la cabecera. */
  inicioUnix?: number;
  maxBytes?: number;
}

/** Segundos con 6 decimales como máximo (lo que usa asciinema). */
const segundos = (ms: number): number => Math.round(ms * 1000) / 1_000_000;

/**
 * Graba una sesión en asciicast v2 en memoria. Al pasar de `maxBytes` deja de grabar (`llena`) y
 * lo grabado hasta ahí sigue siendo un archivo válido.
 */
export class GrabadorCast {
  private readonly lineas: string[] = [];
  private readonly reloj: () => number;
  private readonly inicio: number;
  private readonly max: number;
  private tamano = 0;
  private ultimo = 0;
  readonly conEntrada: boolean;
  llena = false;

  constructor(o: OpcionesGrabador) {
    this.reloj = o.reloj ?? Date.now;
    this.inicio = this.reloj();
    this.max = o.maxBytes ?? LIMITES_TERMINAL.bytesGrabacion;
    this.conEntrada = o.entrada === true;
    const cabecera: Record<string, unknown> = {
      version: 2,
      width: o.columnas,
      height: o.filas,
      timestamp: o.inicioUnix ?? Math.floor(this.inicio / 1000),
      env: { TERM: 'xterm-256color' },
    };
    const titulo = o.titulo?.trim();
    if (titulo) cabecera['title'] = titulo.slice(0, 200);
    this.agregar(JSON.stringify(cabecera));
  }

  private agregar(linea: string): boolean {
    const n = Buffer.byteLength(linea, 'utf8') + 1;
    if (this.tamano + n > this.max) {
      this.llena = true;
      return false;
    }
    this.lineas.push(linea);
    this.tamano += n;
    return true;
  }

  private evento(codigo: 'o' | 'i' | 'r', datos: string): void {
    if (this.llena || datos.length === 0) return;
    // Nunca hacia atrás aunque el reloj del sistema salte.
    const t = Math.max(this.ultimo, segundos(this.reloj() - this.inicio));
    this.ultimo = t;
    this.agregar(JSON.stringify([t, codigo, datos]));
  }

  salida(texto: string): void {
    this.evento('o', texto);
  }

  entrada(texto: string): void {
    if (this.conEntrada) this.evento('i', texto);
  }

  redimension(columnas: number, filas: number): void {
    this.evento('r', `${columnas}x${filas}`);
  }

  get bytes(): number {
    return this.tamano;
  }

  get eventos(): number {
    return this.lineas.length - 1;
  }

  get duracion(): number {
    return this.ultimo;
  }

  texto(): string {
    return this.lineas.join('\n') + '\n';
  }
}

const invalido = (): ErrorWolf =>
  new ErrorWolf('cast.invalido', 'El archivo no es una grabación asciicast válida.');

const entero = (v: unknown, min: number, max: number): number | null =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : null;

/** Tamaño `COLSxROWS` de un evento `r`. */
function tamanoDe(d: string): string | null {
  const m = /^(\d{1,4})x(\d{1,4})$/.exec(d);
  if (!m) return null;
  const c = Number(m[1]);
  const f = Number(m[2]);
  return c >= 1 && c <= 1000 && f >= 1 && f <= 1000 ? `${c}x${f}` : null;
}

/**
 * Lee un .cast (v1, v2 o v3) y devuelve solo lo que hace falta para reproducirlo: la salida y los
 * cambios de tamaño, con tiempos absolutos en segundos y nunca decrecientes. Lanza `cast.invalido`
 * si no tiene la forma esperada y `cast.demasiado_grande` si pasa de los topes.
 */
export function leerCast(
  texto: string,
  maxBytes: number = LIMITES_TERMINAL.bytesCastLeido,
): CastLeido {
  if (Buffer.byteLength(texto, 'utf8') > maxBytes) {
    throw new ErrorWolf('cast.demasiado_grande', 'La grabación es demasiado grande.', {
      megas: Math.round(maxBytes / (1024 * 1024)),
    });
  }
  const limpio = texto.replace(/^\uFEFF/, '');
  const primera = limpio.indexOf('\n');
  let cabecera: Record<string, unknown>;
  try {
    const j = JSON.parse(primera >= 0 ? limpio.slice(0, primera) : limpio) as unknown;
    if (j === null || typeof j !== 'object' || Array.isArray(j)) throw invalido();
    cabecera = j as Record<string, unknown>;
  } catch {
    // v1 puede ocupar varias líneas: un único JSON con `stdout`.
    try {
      const j = JSON.parse(limpio) as unknown;
      if (j === null || typeof j !== 'object' || Array.isArray(j)) throw invalido();
      cabecera = j as Record<string, unknown>;
    } catch {
      throw invalido();
    }
  }
  const titulo =
    typeof cabecera['title'] === 'string' && cabecera['title'].trim()
      ? cabecera['title'].trim().slice(0, 200)
      : null;
  const eventos: CastLeido['eventos'] = [];
  const empujar = (t: number, codigo: 'o' | 'r', d: string): void => {
    if (eventos.length >= LIMITES_TERMINAL.eventosCast) {
      throw new ErrorWolf('cast.demasiado_grande', 'La grabación es demasiado grande.', {
        megas: Math.round(maxBytes / (1024 * 1024)),
      });
    }
    eventos.push([t, codigo, d]);
  };

  if (cabecera['version'] === 1) {
    const columnas = entero(cabecera['width'], 1, 1000);
    const filas = entero(cabecera['height'], 1, 1000);
    const stdout = cabecera['stdout'];
    if (columnas === null || filas === null || !Array.isArray(stdout)) throw invalido();
    let t = 0;
    for (const e of stdout) {
      if (!Array.isArray(e) || typeof e[0] !== 'number' || typeof e[1] !== 'string')
        throw invalido();
      if (!Number.isFinite(e[0]) || e[0] < 0) throw invalido();
      t += e[0];
      empujar(t, 'o', e[1]);
    }
    return { version: 1, columnas, filas, titulo, duracion: t, eventos };
  }

  const version = cabecera['version'];
  if (version !== 2 && version !== 3) throw invalido();
  const term = (cabecera['term'] ?? {}) as Record<string, unknown>;
  const columnas = entero(version === 3 ? term['cols'] : cabecera['width'], 1, 1000);
  const filas = entero(version === 3 ? term['rows'] : cabecera['height'], 1, 1000);
  if (columnas === null || filas === null) throw invalido();

  let t = 0;
  const lineas = primera >= 0 ? limpio.slice(primera + 1).split('\n') : [];
  for (const cruda of lineas) {
    const linea = cruda.trim();
    // v3 admite comentarios (#) y líneas vacías.
    if (linea === '' || linea.startsWith('#')) continue;
    let e: unknown;
    try {
      e = JSON.parse(linea);
    } catch {
      throw invalido();
    }
    if (
      !Array.isArray(e) ||
      typeof e[0] !== 'number' ||
      !Number.isFinite(e[0]) ||
      e[0] < 0 ||
      typeof e[1] !== 'string' ||
      typeof e[2] !== 'string'
    ) {
      throw invalido();
    }
    // v2: tiempo desde el inicio; v3: intervalo desde el evento anterior.
    t = version === 3 ? t + e[0] : Math.max(t, e[0]);
    if (e[1] === 'o') empujar(t, 'o', e[2]);
    else if (e[1] === 'r') {
      const r = tamanoDe(e[2]);
      if (r) empujar(t, 'r', r);
    }
    // 'i' (entrada), 'm' (marcador) y 'x' (salida del proceso) no se reproducen.
  }
  return { version, columnas, filas, titulo, duracion: t, eventos };
}

/** Quita las secuencias de escape ANSI (colores, cursor) para buscar texto. */
export function sinAnsi(t: string): string {
  return (
    t
      // eslint-disable-next-line no-control-regex -- se buscan o rechazan justamente los caracteres de control.
      .replace(/\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/g, '')
      // eslint-disable-next-line no-control-regex -- se buscan o rechazan justamente los caracteres de control.
      .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '')
      // eslint-disable-next-line no-control-regex -- se buscan o rechazan justamente los caracteres de control.
      .replace(/\u001b[@-Z\\-_]/g, '')
  );
}

/**
 * Revisa un .cast antes de subirlo: cuántos posibles secretos (con los patrones de
 * `patronesSecretos.ts`) aparecen en lo que se ve en pantalla y si trae teclas grabadas (`i`).
 * Nunca devuelve los secretos encontrados.
 */
export function revisarCast(texto: string): RevisionCast {
  let conEntrada = false;
  const partes: string[] = [];
  const lineas = texto.split('\n');
  for (const l of lineas.slice(1)) {
    const linea = l.trim();
    if (!linea.startsWith('[')) continue;
    try {
      const e = JSON.parse(linea) as unknown[];
      if (e[1] === 'i') {
        conEntrada = true;
        partes.push(String(e[2] ?? ''));
      } else if (e[1] === 'o') partes.push(String(e[2] ?? ''));
    } catch {
      // Una línea rota no impide revisar las demás.
    }
  }
  // v1: todo en la cabecera.
  if (partes.length === 0) {
    try {
      const j = JSON.parse(texto) as { stdout?: unknown };
      if (Array.isArray(j.stdout))
        for (const e of j.stdout) partes.push(String((e as unknown[])[1] ?? ''));
    } catch {
      // No es v1.
    }
  }
  const visible = sinAnsi(partes.join('')).replace(/\r/g, '');
  let secretos = 0;
  for (const [patron] of PATRONES_SECRETOS) {
    const re = new RegExp(
      patron.source,
      patron.flags.includes('g') ? patron.flags : patron.flags + 'g',
    );
    secretos += visible.match(re)?.length ?? 0;
  }
  return { secretos, conEntrada, bytes: Buffer.byteLength(texto, 'utf8') };
}
