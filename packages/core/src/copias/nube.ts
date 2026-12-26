import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { leerNombre } from './nombres';
import { SERVICIOS_NUBE_DIRECTA, type DestinoNube, type ServicioNubeDirecta } from './tipos';

/**
 * Copias en la nube con la cuenta de la persona (Google Drive, OneDrive, Dropbox, MEGA, pCloud y
 * Box) a través de rclone, el programa abierto que el catálogo descarga con su huella oficial.
 *
 * - La sesión (token OAuth o usuario y contraseña ofuscada de MEGA) vive cifrada en el almacén de
 *   secretos del sistema como un JSON con las claves de la sección de rclone. Para cada orden se
 *   escribe en un archivo de configuración propio y temporal (solo para esta persona) que se borra
 *   al terminar; si rclone renovó el token, se guarda el nuevo (OneDrive lo cambia en cada uso).
 * - Nunca se lee la configuración de rclone que la persona pudiera tener (`--config` propio y sin
 *   variables `RCLONE_*` heredadas).
 * - Solo se tocan archivos con nombre de copia (`wolfcore-copia-…`) dentro de la carpeta elegida.
 * - Google Drive pide solo acceso a lo que crea la app (`drive.file`), no a todo el Drive.
 */

/** Tipo de rclone de cada servicio. */
export const TIPO_RCLONE: Record<ServicioNubeDirecta, string> = {
  'google-drive': 'drive',
  onedrive: 'onedrive',
  dropbox: 'dropbox',
  mega: 'mega',
  pcloud: 'pcloud',
  box: 'box',
};

/** Servicios que se conectan iniciando sesión en el navegador (el resto, con usuario y clave). */
export const NUBE_CON_NAVEGADOR: ReadonlySet<ServicioNubeDirecta> = new Set([
  'google-drive',
  'onedrive',
  'dropbox',
  'pcloud',
  'box',
]);

/** Opciones fijas al conectar cada servicio. */
const OPCIONES_CONECTAR: Partial<Record<ServicioNubeDirecta, string[]>> = {
  // Solo los archivos que crea la app: no ve ni puede tocar el resto del Drive.
  'google-drive': ['scope=drive.file'],
};

const REMOTO = 'wolf';
export const CARPETA_NUBE_POR_DEFECTO = 'WolfCore Dev copias';
/** Claves que se aceptan de la sección de rclone (lo demás se descarta). */
const CLAVES_SECCION = new Set([
  'type',
  'scope',
  'token',
  'drive_id',
  'drive_type',
  'region',
  'hostname',
  'user',
  'pass',
  'box_sub_type',
]);
const MAX_SECCION = 12 * 1024;
const MAX_SALIDA = 16 * 1024 * 1024;
const MAX_ERROR = 64 * 1024;
/** Una orden corta (listar, borrar, probar). */
export const PLAZO_CORTO_MS = 2 * 60_000;
/** Subir o bajar una copia grande con una conexión lenta. */
export const PLAZO_LARGO_MS = 12 * 60 * 60_000;
/** Iniciar sesión en el navegador. */
export const PLAZO_CONECTAR_MS = 5 * 60_000;

export interface ResultadoRclone {
  codigo: number | null;
  salida: string;
  error: string;
}

export interface OpcionesRclone {
  plazoMs: number;
  /** Texto para la entrada estándar (se cierra después). */
  entrada?: string;
  senal?: AbortSignal;
  alNacer?: (pid: number) => void;
}

export type EjecutarRclone = (
  ejecutable: string,
  args: string[],
  o: OpcionesRclone,
) => Promise<ResultadoRclone>;

/** Entorno del proceso sin ninguna variable `RCLONE_*` de fuera. */
function entornoLimpio(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (!/^RCLONE_/i.test(k)) env[k] = v;
  }
  return env;
}

/** Lanzamiento real: sin shell ni ventana; salida acotada; se mata al vencer el plazo. */
export const ejecutarRcloneReal: EjecutarRclone = (ejecutable, args, o) =>
  new Promise((resolver) => {
    const hijo = spawn(ejecutable, args, {
      env: entornoLimpio(),
      windowsHide: true,
      shell: false,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    if (hijo.pid !== undefined) o.alNacer?.(hijo.pid);
    let salida = '';
    let error = '';
    let terminado = false;
    const fin = (codigo: number | null): void => {
      if (terminado) return;
      terminado = true;
      clearTimeout(reloj);
      o.senal?.removeEventListener('abort', abortar);
      resolver({ codigo, salida, error });
    };
    const matar = (): void => {
      try {
        hijo.kill();
      } catch {
        // ya terminó
      }
    };
    const abortar = (): void => {
      error += '\n[cancelado]';
      matar();
    };
    const reloj = setTimeout(() => {
      error += '\n[plazo vencido]';
      matar();
    }, o.plazoMs);
    reloj.unref?.();
    o.senal?.addEventListener('abort', abortar, { once: true });
    hijo.stdout.setEncoding('utf8').on('data', (d: string) => {
      if (salida.length < MAX_SALIDA) salida += d;
    });
    hijo.stderr.setEncoding('utf8').on('data', (d: string) => {
      if (error.length < MAX_ERROR) error += d;
    });
    hijo.stdin.on('error', () => undefined);
    hijo.stdin.end(o.entrada ?? '');
    hijo.once('error', (e) => {
      error += `\n${e.message}`;
      fin(null);
    });
    hijo.once('close', (codigo) => fin(codigo));
  });

/** Sección de rclone guardada: solo claves conocidas y valores de una línea. */
export type SeccionNube = Record<string, string>;

export function seccionValida(x: unknown): SeccionNube | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const r: SeccionNube = {};
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (!CLAVES_SECCION.has(k)) continue;
    if (typeof v !== 'string' || v.length > MAX_SECCION || /[\r\n\0]/.test(v)) return null;
    r[k] = v;
  }
  if (!r['type'] || !Object.values(TIPO_RCLONE).includes(r['type'])) return null;
  return r;
}

/** La sección guardada como texto para el almacén de secretos (base64url de su JSON). */
export function codificarSeccion(s: SeccionNube): string {
  return Buffer.from(JSON.stringify(s), 'utf8').toString('base64url');
}

export function decodificarSeccion(v: string | null): SeccionNube | null {
  if (!v || !/^[A-Za-z0-9_-]+$/.test(v)) return null;
  try {
    return seccionValida(JSON.parse(Buffer.from(v, 'base64url').toString('utf8')));
  } catch {
    return null;
  }
}

/** Lee la sección `[wolf]` de un archivo de configuración de rclone. */
export function leerSeccionIni(texto: string): SeccionNube | null {
  const r: Record<string, string> = {};
  let dentro = false;
  for (const linea of texto.split(/\r?\n/)) {
    const l = linea.trim();
    if (!l || l.startsWith('#') || l.startsWith(';')) continue;
    const sec = /^\[(.+)\]$/.exec(l);
    if (sec) {
      dentro = sec[1] === REMOTO;
      continue;
    }
    if (!dentro) continue;
    const i = l.indexOf('=');
    if (i <= 0) continue;
    r[l.slice(0, i).trim()] = l.slice(i + 1).trim();
  }
  return seccionValida(r);
}

function escribirIni(s: SeccionNube): string {
  return `[${REMOTO}]\n${Object.entries(s)
    .map(([k, v]) => `${k} = ${v}`)
    .join('\n')}\n`;
}

/** Nombre de la carpeta de la nube: visible, corto y sin separadores ni `..`. */
export function validarCarpetaNube(v: unknown): string {
  const c = typeof v === 'string' ? v.trim() : '';
  if (
    !c ||
    c.length > 100 ||
    !/^[\p{L}\p{N} ._()-]+$/u.test(c) ||
    /^\.+$/.test(c) ||
    c.startsWith('.') ||
    c.endsWith('.')
  ) {
    throw new ErrorWolf('copias.nube_carpeta', 'El nombre de la carpeta de la nube no es válido.');
  }
  return c;
}

export function validarDestinoNube(x: Partial<DestinoNube>): DestinoNube {
  if (!SERVICIOS_NUBE_DIRECTA.includes(x.servicio as ServicioNubeDirecta)) {
    throw new ErrorWolf('copias.sin_destino', 'Elija dónde guardar las copias.');
  }
  return {
    tipo: 'nube',
    servicio: x.servicio as ServicioNubeDirecta,
    carpeta: validarCarpetaNube(x.carpeta ?? CARPETA_NUBE_POR_DEFECTO),
  };
}

/** Traduce un fallo de rclone a un error del catálogo (sin repetir su texto: puede llevar datos). */
export function errorDeRclone(r: ResultadoRclone): ErrorWolf {
  const e = r.error.toLowerCase();
  if (e.includes('[cancelado]')) {
    return new ErrorWolf('copias.nube_cancelada', 'Se canceló la conexión con la nube.');
  }
  if (
    /invalid_grant|unauthorized|401|couldn't fetch token|token expired|oauth2|login failed|wrong password|invalid credentials|couldn't login|empty token/.test(
      e,
    )
  ) {
    return new ErrorWolf('copias.nube_sesion', 'La sesión de la nube caducó o no es válida.');
  }
  if (r.codigo === 8 || /quota|insufficient storage|storage full|not enough space|507/.test(e)) {
    return new ErrorWolf('copias.nube_sin_espacio', 'La nube no tiene espacio para la copia.');
  }
  if (
    e.includes('[plazo vencido]') ||
    /no such host|dial tcp|connection refused|i\/o timeout|network is unreachable|tls handshake|connection reset/.test(
      e,
    )
  ) {
    return new ErrorWolf('copias.nube_red', 'No se pudo conectar con la nube.');
  }
  return new ErrorWolf('copias.nube_fallo', 'La nube respondió con un error.');
}

export interface DepsNube {
  /** Ruta de rclone instalado y verificado (lanza si falta o cambió). */
  ejecutable(): Promise<string>;
  /** Sección guardada, o null si no hay cuenta conectada. */
  leerSeccion(): Promise<SeccionNube | null>;
  guardarSeccion(s: SeccionNube): Promise<void>;
  /** Carpeta temporal propia de la app. */
  tmp(): string;
  ejecutar?: EjecutarRclone;
  alNacer?: (pid: number) => void;
}

/** Ejecuta rclone con la cuenta guardada; guarda el token si rclone lo renovó. */
export class ClienteRclone {
  constructor(private readonly d: DepsNube) {}

  private ejecutar(): EjecutarRclone {
    return this.d.ejecutar ?? ejecutarRcloneReal;
  }

  /** Archivo de configuración propio y temporal (nombre al azar, solo para esta persona). */
  private async archivoConfig(): Promise<string> {
    await mkdir(this.d.tmp(), { recursive: true });
    return path.join(this.d.tmp(), `nube-${randomBytes(8).toString('hex')}.conf`);
  }

  private static banderas(config: string): string[] {
    return [
      '--config',
      config,
      '--ask-password=false',
      '--log-level',
      'ERROR',
      '--stats',
      '0',
      '--retries',
      '3',
      '--low-level-retries',
      '10',
      '--contimeout',
      '30s',
      '--timeout',
      '5m',
    ];
  }

  /** Corre una orden con la cuenta guardada. */
  async orden(args: string[], plazoMs: number, senal?: AbortSignal): Promise<ResultadoRclone> {
    const seccion = await this.d.leerSeccion();
    if (!seccion) {
      throw new ErrorWolf('copias.nube_sin_cuenta', 'Conecte primero su cuenta de la nube.');
    }
    const exe = await this.d.ejecutable();
    const config = await this.archivoConfig();
    await writeFile(config, escribirIni(seccion), { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    try {
      const r = await this.ejecutar()(exe, [...args, ...ClienteRclone.banderas(config)], {
        plazoMs,
        ...(senal ? { senal } : {}),
        ...(this.d.alNacer ? { alNacer: this.d.alNacer } : {}),
      });
      // rclone reescribe el archivo cuando renueva el token: se guarda el nuevo.
      const despues = leerSeccionIni(await readFile(config, 'utf8').catch(() => ''));
      if (
        despues &&
        despues['type'] === seccion['type'] &&
        JSON.stringify(despues) !== JSON.stringify(seccion)
      ) {
        await this.d.guardarSeccion(despues).catch(() => undefined);
      }
      return r;
    } finally {
      await rm(config, { force: true }).catch(() => undefined);
    }
  }

  /**
   * Inicia sesión en el navegador (`rclone config create`): rclone abre la página oficial del
   * servicio y recibe la respuesta en 127.0.0.1. Las preguntas que quedan se responden con su
   * valor por omisión. Devuelve la sección para guardarla; no guarda nada si algo falla.
   */
  async conectarConNavegador(
    servicio: ServicioNubeDirecta,
    senal?: AbortSignal,
  ): Promise<SeccionNube> {
    const exe = await this.d.ejecutable();
    const config = await this.archivoConfig();
    try {
      const r = await this.ejecutar()(
        exe,
        [
          'config',
          'create',
          REMOTO,
          TIPO_RCLONE[servicio],
          ...(OPCIONES_CONECTAR[servicio] ?? []),
          '--config',
          config,
          '--log-level',
          'ERROR',
        ],
        {
          plazoMs: PLAZO_CONECTAR_MS,
          entrada: '\n'.repeat(20),
          ...(senal ? { senal } : {}),
          ...(this.d.alNacer ? { alNacer: this.d.alNacer } : {}),
        },
      );
      const s = leerSeccionIni(await readFile(config, 'utf8').catch(() => ''));
      if (r.codigo !== 0 || !s || s['type'] !== TIPO_RCLONE[servicio] || !s['token']) {
        throw r.codigo === 0
          ? new ErrorWolf('copias.nube_sesion', 'No se completó el inicio de sesión.')
          : r.error.toLowerCase().includes('[plazo vencido]')
            ? new ErrorWolf(
                'copias.nube_sin_respuesta',
                'No se terminó el inicio de sesión a tiempo.',
              )
            : errorDeRclone(r);
      }
      return s;
    } finally {
      await rm(config, { force: true }).catch(() => undefined);
    }
  }

  /** MEGA: usuario y contraseña (ofuscada por rclone, que la lee de la entrada, no de la orden). */
  async seccionConClave(
    servicio: ServicioNubeDirecta,
    usuario: string,
    clave: string,
  ): Promise<SeccionNube> {
    const exe = await this.d.ejecutable();
    const r = await this.ejecutar()(exe, ['obscure', '-'], {
      plazoMs: 30_000,
      entrada: clave,
      ...(this.d.alNacer ? { alNacer: this.d.alNacer } : {}),
    });
    const ofuscada = r.salida.trim();
    if (r.codigo !== 0 || !/^[A-Za-z0-9_-]{8,4096}$/.test(ofuscada)) throw errorDeRclone(r);
    return { type: TIPO_RCLONE[servicio], user: usuario, pass: ofuscada };
  }
}

/** Interpreta `rclone lsjson`: solo archivos con nombre de copia. */
export function leerListado(salida: string): { nombre: string; bytes: number }[] {
  let datos: unknown;
  try {
    datos = JSON.parse(salida);
  } catch {
    throw new ErrorWolf('copias.nube_fallo', 'La nube respondió con un error.');
  }
  if (!Array.isArray(datos))
    throw new ErrorWolf('copias.nube_fallo', 'La nube respondió con un error.');
  const r: { nombre: string; bytes: number }[] = [];
  for (const x of datos as { Name?: unknown; Size?: unknown; IsDir?: unknown }[]) {
    if (x?.IsDir === true || typeof x?.Name !== 'string' || !leerNombre(x.Name)) continue;
    const bytes = typeof x.Size === 'number' && Number.isSafeInteger(x.Size) ? x.Size : -1;
    if (bytes >= 0) r.push({ nombre: x.Name, bytes });
  }
  return r;
}

/** Bytes de un archivo local, o -1 si no existe. */
export async function bytesLocal(ruta: string): Promise<number> {
  return (await stat(ruta).catch(() => null))?.size ?? -1;
}
