/**
 * Seguridad de Telegram (P9b): el PIN de las acciones remotas, su bloqueo, qué acciones se
 * permiten y el correo de recuperación.
 *
 * - El PIN se crea, cambia, quita o restablece SOLO desde la app (nunca por Telegram). Se guarda
 *   únicamente su hash scrypt con una sal aleatoria y parámetros altos; se compara con
 *   `timingSafeEqual`. Ni el PIN ni su largo se escriben en ningún archivo, registro o evento.
 * - Tras 5 PIN incorrectos las acciones remotas se bloquean 15 min, y cada bloqueo seguido dobla el
 *   plazo (30, 60…, hasta 24 h). Los fallos y el bloqueo se guardan en disco: reiniciar la app no
 *   los borra. Si el reloj retrocede, el bloqueo sigue.
 * - Todas las acciones vienen APAGADAS; activarlas exige tener un PIN.
 * - El código de recuperación por correo: 8 dígitos de `crypto.randomInt`, guardado solo como HMAC
 *   en memoria, vale 10 min, un solo uso y 5 intentos. Como mucho 3 códigos por hora (en disco).
 *   Se envía SIEMPRE al correo vinculado, nunca a Telegram.
 * - PIN olvidado: estar sentado frente al equipo NO basta. Hace falta el código de recuperación (se
 *   enseña una sola vez al crear el PIN y solo se guarda su HMAC), el código del correo vinculado o,
 *   sin ninguno de los dos, una espera de 24 h que se avisa al chat y se puede cancelar.
 */
import {
  createHmac,
  randomBytes,
  randomInt,
  scrypt as scryptCb,
  timingSafeEqual,
  type ScryptOptions,
} from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { destinatarioValido, ID_PROVEEDOR_SMTP } from '../correo/proveedores';
import { ErrorWolf } from '../errores';

/** Acciones remotas que cambian algo: exigen PIN y cada una se activa por separado. */
export const ACCIONES_REMOTAS = [
  'encender',
  'apagar',
  'reiniciar',
  'detener_proceso',
  // P4b: crear, editar y borrar recordatorios de la Agenda (apagada por omisión, como las demás).
  'agenda',
  // Proyectos por chat: abrir o cerrar su enlace público, ver su Git y la pantalla del equipo.
  'tunel',
  'git',
  'captura',
] as const;
export type AccionRemota = (typeof ACCIONES_REMOTAS)[number];

export const PIN_MIN = 6;
export const PIN_MAX = 12;
/** Por debajo de este largo la app recomienda uno más largo (no lo impide). */
export const PIN_RECOMENDADO = 8;
export const MAX_FALLOS_PIN = 5;
export const BLOQUEO_BASE_MS = 15 * 60_000;
export const BLOQUEO_MAX_MS = 24 * 3_600_000;

/** scrypt: N = 2^17, r = 8, p = 1 (unos 128 MB y varios cientos de ms por intento). */
export const PARAMETROS_SCRYPT = { N: 2 ** 17, r: 8, p: 1 } as const;
const LARGO_HASH = 32;
const LARGO_SAL = 16;

export const DIGITOS_CODIGO = 8;
export const CADUCIDAD_CODIGO_MS = 10 * 60_000;
export const MAX_INTENTOS_CODIGO = 5;
export const MAX_SOLICITUDES_CODIGO_HORA = 3;
const HORA_MS = 3_600_000;

/** Espera de seguridad para quien no tiene ni el código de recuperación ni el correo. */
export const ESPERA_RECUPERACION_MS = 24 * HORA_MS;
/** Código de recuperación: 16 símbolos sin los que se confunden (0/O, 1/I/L): unos 79 bits. */
const ALFABETO_RECUPERACION = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LARGO_RECUPERACION = 16;

const FORMATO_PIN = new RegExp(`^\\d{${PIN_MIN},${PIN_MAX}}$`);
const FORMATO_CODIGO = new RegExp(`^\\d{${DIGITOS_CODIGO}}$`);

export interface ParametrosScrypt {
  N: number;
  r: number;
  p: number;
}

interface HashPin extends ParametrosScrypt {
  sal: string;
  hash: string;
}

interface CorreoRecuperacion {
  direccion: string;
  /** Id del proveedor SMTP de Correo (sus credenciales viven cifradas en el almacén de secretos). */
  proveedor: string;
}

interface DatosSeguridad {
  pin: HashPin | null;
  acciones: Record<AccionRemota, boolean>;
  /** PIN incorrectos seguidos desde el último correcto o el último bloqueo. */
  fallos: number;
  /** Bloqueos seguidos (sube el plazo); vuelve a 0 con un PIN correcto o un restablecimiento. */
  nivel: number;
  /** Hora de pared (ms) en que empezó y en que termina el bloqueo. */
  bloqueoDesde: number | null;
  bloqueoHasta: number | null;
  correo: CorreoRecuperacion | null;
  /** Horas (ms) de las últimas solicitudes de código: el límite sobrevive a un reinicio. */
  solicitudes: number[];
  /** HMAC del código de recuperación (nunca el código), o null si no se ha creado. */
  recuperacion: { sal: string; hmac: string } | null;
  /** Espera de 24 h en curso para crear un PIN nuevo sin otra prueba. */
  espera: { desde: number; hasta: number } | null;
}

/** `autorizar`: código al correo ACTUAL que permite cambiarlo o quitarlo (M1). */
export type PropositoCodigo = 'vincular' | 'restablecer' | 'autorizar';

/** M1: lo que autoriza cambiar o quitar un correo ya vinculado: el PIN actual o un código. */
export interface AutorizacionCorreo {
  pin?: unknown;
  codigo?: unknown;
}

interface CodigoPendiente {
  proposito: PropositoCodigo;
  clave: Buffer;
  hmac: Buffer;
  expira: number;
  intentos: number;
  /** Con `vincular`: el correo y el proveedor que quedan vinculados al confirmar. */
  correo: CorreoRecuperacion | null;
}

export interface EstadoSeguridadTelegram {
  pin: boolean;
  acciones: Record<AccionRemota, boolean>;
  /** Intentos que quedan antes del bloqueo. */
  restantes: number;
  /** Hasta cuándo están bloqueadas las acciones remotas (ISO), o null. */
  bloqueadoHasta: string | null;
  /** Minutos del próximo bloqueo (15, 30, 60…). */
  proximoBloqueoMin: number;
  correo: CorreoRecuperacion | null;
  /** Hay un código enviado que todavía vale y para qué. */
  codigoPendiente: PropositoCodigo | null;
  /** Códigos que todavía se pueden pedir en esta hora. */
  solicitudesRestantes: number;
  /** Hay un código de recuperación guardado (su valor solo se enseñó una vez). */
  codigoRecuperacion: boolean;
  /** Espera de seguridad pedida: cuándo termina (ISO) y si ya se cumplió. */
  espera: { hasta: string; cumplida: boolean } | null;
}

export type ResultadoPin =
  | { resultado: 'correcto' }
  | { resultado: 'incorrecto'; restantes: number; bloqueadoHasta: number | null }
  | { resultado: 'bloqueado'; bloqueadoHasta: number };

export interface DepsSeguridadTelegram {
  /** `etc/telegram-seguridad.json`; sin él, solo en memoria (pruebas). */
  archivo?: string;
  /** Hora de pared (ms): el bloqueo debe sobrevivir a un reinicio. */
  ahora: () => number;
  /** Reloj monótono (ms): caducidad del código en memoria. */
  monotono: () => number;
  /** Solo las pruebas bajan el coste (el hash guarda los parámetros con que se hizo). */
  scrypt?: ParametrosScrypt;
  /**
   * Envía el código al correo (SMTP real configurado en Correo). Lanza un `ErrorWolf` si no se pudo.
   * El código nunca se escribe en ningún registro.
   */
  enviarCodigo?: (o: {
    para: string;
    proveedor: string;
    codigo: string;
    proposito: PropositoCodigo;
  }) => Promise<void>;
  /** Solo las pruebas: escritura del archivo (para simular un disco que falla). */
  escribirArchivo?: (archivo: string, texto: string) => Promise<void>;
  /** Cambió algo que la interfaz muestra. */
  alCambiar?: () => void;
  /** Se acaba de bloquear (desde Telegram o desde la app): hay que avisar en los dos sitios. */
  alBloquear?: (hasta: number) => void;
}

const accionesApagadas = (): Record<AccionRemota, boolean> =>
  Object.fromEntries(ACCIONES_REMOTAS.map((a) => [a, false])) as Record<AccionRemota, boolean>;

const datosPorOmision = (): DatosSeguridad => ({
  pin: null,
  acciones: accionesApagadas(),
  fallos: 0,
  nivel: 0,
  bloqueoDesde: null,
  bloqueoHasta: null,
  correo: null,
  solicitudes: [],
  recuperacion: null,
  espera: null,
});

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

const enteroEn = (v: unknown, min: number, max: number): number | null =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max ? v : null;

const esPotenciaDeDos = (n: number): boolean => n > 1 && (n & (n - 1)) === 0;

function leerParametros(o: Record<string, unknown>): ParametrosScrypt | null {
  const N = enteroEn(o['N'], 2 ** 10, 2 ** 20);
  const r = enteroEn(o['r'], 1, 32);
  const p = enteroEn(o['p'], 1, 4);
  if (N === null || r === null || p === null || !esPotenciaDeDos(N)) return null;
  return { N, r, p };
}

function leerHash(v: unknown): HashPin | null {
  const o = objeto(v);
  if (!o) return null;
  const params = leerParametros(o);
  const sal = typeof o['sal'] === 'string' ? o['sal'] : '';
  const hash = typeof o['hash'] === 'string' ? o['hash'] : '';
  if (!params || !/^[A-Za-z0-9+/=]{16,64}$/.test(sal) || !/^[A-Za-z0-9+/=]{40,64}$/.test(hash)) {
    return null;
  }
  return { ...params, sal, hash };
}

/** Datos válidos del archivo: uno dañado o editado a mano no debe romper el arranque. */
function leerDatos(crudo: unknown): DatosSeguridad {
  const d = datosPorOmision();
  const o = objeto(crudo);
  if (!o) return d;
  d.pin = leerHash(o['pin']);
  const ac = objeto(o['acciones']);
  if (ac) for (const a of ACCIONES_REMOTAS) d.acciones[a] = ac[a] === true;
  d.fallos = enteroEn(o['fallos'], 0, MAX_FALLOS_PIN) ?? 0;
  d.nivel = enteroEn(o['nivel'], 0, 64) ?? 0;
  d.bloqueoDesde = enteroEn(o['bloqueoDesde'], 0, Number.MAX_SAFE_INTEGER);
  d.bloqueoHasta = enteroEn(o['bloqueoHasta'], 0, Number.MAX_SAFE_INTEGER);
  if (d.bloqueoHasta === null) d.bloqueoDesde = null;
  const c = objeto(o['correo']);
  if (
    c &&
    destinatarioValido(c['direccion']) &&
    typeof c['proveedor'] === 'string' &&
    ID_PROVEEDOR_SMTP.test(c['proveedor'])
  ) {
    d.correo = { direccion: c['direccion'], proveedor: c['proveedor'] };
  }
  if (Array.isArray(o['solicitudes'])) {
    d.solicitudes = o['solicitudes']
      .filter((x): x is number => enteroEn(x, 0, Number.MAX_SAFE_INTEGER) !== null)
      .slice(-MAX_SOLICITUDES_CODIGO_HORA);
  }
  const r = objeto(o['recuperacion']);
  if (
    typeof r?.['sal'] === 'string' &&
    typeof r['hmac'] === 'string' &&
    /^[A-Za-z0-9+/=]{16,64}$/.test(r['sal']) &&
    /^[A-Za-z0-9+/=]{40,64}$/.test(r['hmac'])
  ) {
    d.recuperacion = { sal: r['sal'], hmac: r['hmac'] };
  }
  const es = objeto(o['espera']);
  const desde = enteroEn(es?.['desde'], 0, Number.MAX_SAFE_INTEGER);
  const hasta = enteroEn(es?.['hasta'], 0, Number.MAX_SAFE_INTEGER);
  // Una espera más corta de lo debido en el archivo no se acepta.
  if (desde !== null && hasta !== null && hasta - desde >= ESPERA_RECUPERACION_MS) {
    d.espera = { desde, hasta };
  }
  // Sin PIN no hay acción que valga ni nada que recuperar.
  if (d.pin === null) {
    d.acciones = accionesApagadas();
    d.recuperacion = null;
    d.espera = null;
  }
  return d;
}

/** ¿Tiene el formato de un PIN (6 a 12 dígitos)? */
export function esFormatoPin(v: unknown): v is string {
  return typeof v === 'string' && FORMATO_PIN.test(v);
}

/** Un código de recuperación nuevo: «ABCD-EFGH-JKMN-PQRS». */
function nuevoCodigoRecuperacion(): string {
  const letras = Array.from(
    { length: LARGO_RECUPERACION },
    () => ALFABETO_RECUPERACION[randomInt(0, ALFABETO_RECUPERACION.length)]!,
  ).join('');
  return letras.match(/.{4}/g)!.join('-');
}

/** Lo escrito por la persona, sin guiones ni espacios y en mayúsculas. */
const normalizarRecuperacion = (v: unknown): string =>
  typeof v === 'string'
    ? v
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 64)
    : '';

const hmacRecuperacion = (codigo: string, sal: string): Buffer =>
  createHmac('sha256', Buffer.from(sal, 'base64')).update(normalizarRecuperacion(codigo)).digest();

function scryptAsync(clave: string, sal: Buffer, p: ParametrosScrypt): Promise<Buffer> {
  const opciones: ScryptOptions = {
    N: p.N,
    r: p.r,
    p: p.p,
    // 128·N·r·p bytes más margen: sin esto Node rechaza los parámetros altos.
    maxmem: 256 * p.N * p.r * p.p + 32 * 1024 * 1024,
  };
  return new Promise((resolver, rechazar) => {
    scryptCb(clave, sal, LARGO_HASH, opciones, (e, k) => (e ? rechazar(e) : resolver(k)));
  });
}

/** El hash de un PIN con una sal nueva. */
export async function hashDePin(
  pin: string,
  p: ParametrosScrypt = PARAMETROS_SCRYPT,
): Promise<HashPin> {
  const sal = randomBytes(LARGO_SAL);
  const hash = await scryptAsync(pin, sal, p);
  return { N: p.N, r: p.r, p: p.p, sal: sal.toString('base64'), hash: hash.toString('base64') };
}

/** Compara en tiempo constante un PIN con su hash guardado. */
export async function pinCoincide(pin: string, h: HashPin): Promise<boolean> {
  const esperado = Buffer.from(h.hash, 'base64');
  const calculado = await scryptAsync(pin, Buffer.from(h.sal, 'base64'), h);
  return esperado.length === calculado.length && timingSafeEqual(esperado, calculado);
}

function validarPinNuevo(v: unknown): string {
  if (!esFormatoPin(v)) {
    throw new ErrorWolf('telegram.pin_formato', 'El PIN debe tener entre 6 y 12 dígitos.');
  }
  return v;
}

export class SeguridadTelegram {
  private datos: DatosSeguridad;
  private codigo: CodigoPendiente | null = null;
  private cola: Promise<void> = Promise.resolve();
  /** Las comprobaciones del PIN van de una en una: dos a la vez no esquivan el bloqueo. */
  private turno: Promise<unknown> = Promise.resolve();

  constructor(private readonly d: DepsSeguridadTelegram) {
    try {
      this.datos = d.archivo
        ? leerDatos(JSON.parse(readFileSync(d.archivo, 'utf8')) as unknown)
        : datosPorOmision();
    } catch {
      this.datos = datosPorOmision();
    }
  }

  private get params(): ParametrosScrypt {
    return this.d.scrypt ?? PARAMETROS_SCRYPT;
  }

  // ---------- estado ----------

  estado(): EstadoSeguridadTelegram {
    const hasta = this.bloqueadoHasta();
    const c = this.codigoVigente();
    return {
      pin: this.datos.pin !== null,
      acciones: { ...this.datos.acciones },
      restantes: Math.max(0, MAX_FALLOS_PIN - this.datos.fallos),
      bloqueadoHasta: hasta === null ? null : new Date(hasta).toISOString(),
      proximoBloqueoMin: Math.round(this.plazoBloqueo(this.datos.nivel) / 60_000),
      correo: this.datos.correo ? { ...this.datos.correo } : null,
      codigoPendiente: c?.proposito ?? null,
      solicitudesRestantes: Math.max(
        0,
        MAX_SOLICITUDES_CODIGO_HORA - this.solicitudesRecientes().length,
      ),
      codigoRecuperacion: this.datos.recuperacion !== null,
      espera: this.datos.espera
        ? {
            hasta: new Date(this.datos.espera.hasta).toISOString(),
            cumplida: this.esperaCumplida(),
          }
        : null,
    };
  }

  tienePin(): boolean {
    return this.datos.pin !== null;
  }

  accionPermitida(a: AccionRemota): boolean {
    return this.datos.pin !== null && this.datos.acciones[a] === true;
  }

  correo(): CorreoRecuperacion | null {
    return this.datos.correo ? { ...this.datos.correo } : null;
  }

  private plazoBloqueo(nivel: number): number {
    return Math.min(BLOQUEO_BASE_MS * 2 ** Math.min(nivel, 20), BLOQUEO_MAX_MS);
  }

  /** Fin del bloqueo vigente (ms), o null. Un bloqueo vencido se limpia aquí. */
  bloqueadoHasta(): number | null {
    const { bloqueoHasta: hasta, bloqueoDesde: desde } = this.datos;
    if (hasta === null) return null;
    const t = this.d.ahora();
    // Con el reloj atrasado por debajo del inicio, el bloqueo no se da por cumplido.
    if (t < hasta || (desde !== null && t < desde)) return hasta;
    this.datos.bloqueoHasta = null;
    this.datos.bloqueoDesde = null;
    this.datos.fallos = 0;
    void this.guardar();
    return null;
  }

  // ---------- persistencia ----------

  /** Escribe en disco (en cola) y RECHAZA si no se pudo; la cola sigue viva para las siguientes. */
  private escribir(): Promise<void> {
    const archivo = this.d.archivo;
    if (!archivo) return Promise.resolve();
    const texto = JSON.stringify(this.datos, null, 2);
    const escrito = this.cola.then(async () => {
      if (this.d.escribirArchivo) return this.d.escribirArchivo(archivo, texto);
      await mkdir(path.dirname(archivo), { recursive: true });
      const tmp = `${archivo}.tmp`;
      await writeFile(tmp, texto, { encoding: 'utf8', mode: 0o600 });
      await rename(tmp, archivo);
    });
    this.cola = escrito.catch((e: unknown) => {
      console.error(
        'Telegram: no se pudo guardar la seguridad:',
        e instanceof Error ? e.name : 'error',
      );
    });
    return escrito;
  }

  /** Guardado de mejor esfuerzo (un fallo se anota y no rompe la operación). */
  private guardar(): Promise<void> {
    return this.escribir().catch(() => undefined);
  }

  async guardado(): Promise<void> {
    await this.cola;
  }

  private cambio(): Promise<void> {
    const p = this.guardar();
    try {
      this.d.alCambiar?.();
    } catch {
      // avisar a la interfaz nunca rompe la operación
    }
    return p;
  }

  /**
   * Cambia el PIN y lo que depende de él SOLO si queda en el disco: si no, la app diría «PIN
   * cambiado» (o enseñaría un código de recuperación) y al reiniciar valdría el anterior. Con un
   * fallo todo vuelve a como estaba, también el código del correo ya comprobado.
   */
  private async guardarCambio<T>(
    cambiar: () => T,
    codigoPrevio: CodigoPendiente | null = this.codigo,
  ): Promise<T> {
    const previo = structuredClone(this.datos);
    const r = cambiar();
    try {
      await this.escribir();
    } catch {
      this.datos = previo;
      this.codigo = codigoPrevio;
      throw new ErrorWolf(
        'telegram.cambio_no_guardado',
        'No se pudo guardar el cambio: todo sigue como estaba.',
      );
    }
    try {
      this.d.alCambiar?.();
    } catch {
      // avisar a la interfaz nunca rompe la operación
    }
    return r;
  }

  private enTurno<T>(f: () => Promise<T>): Promise<T> {
    const r = this.turno.then(f, f);
    this.turno = r.catch(() => undefined);
    return r;
  }

  // ---------- PIN ----------

  /**
   * Comprueba un PIN (de Telegram o de la app). El fallo se cuenta y se guarda ANTES de calcular el
   * hash: cerrar la app a mitad no regala intentos. El 5.º fallo seguido bloquea.
   */
  verificarPin(valor: unknown): Promise<ResultadoPin> {
    return this.enTurno(async () => {
      const hasta = this.bloqueadoHasta();
      if (hasta !== null) return { resultado: 'bloqueado', bloqueadoHasta: hasta };
      const h = this.datos.pin;
      if (h === null) throw new ErrorWolf('telegram.sin_pin', 'Primero cree un PIN en la app.');
      this.datos.fallos += 1;
      // B3: sin el fallo en disco no se comprueba nada (cerrar la app regalaría el intento). El
      // intento cuenta en memoria y, si era el 5.º, el bloqueo también.
      try {
        await this.escribir();
      } catch {
        if (this.datos.fallos >= MAX_FALLOS_PIN) this.bloquear();
        throw new ErrorWolf(
          'telegram.seguridad_no_guardada',
          'No se pudo guardar el intento: por seguridad no se comprobó el PIN.',
        );
      }
      const ok = esFormatoPin(valor) ? await pinCoincide(valor, h) : false;
      if (ok) {
        this.datos.fallos = 0;
        this.datos.nivel = 0;
        await this.cambio();
        return { resultado: 'correcto' };
      }
      const bloqueadoHasta = this.datos.fallos >= MAX_FALLOS_PIN ? this.bloquear() : null;
      await this.cambio();
      if (bloqueadoHasta !== null) {
        try {
          this.d.alBloquear?.(bloqueadoHasta);
        } catch {
          // avisar nunca rompe la comprobación
        }
      }
      return {
        resultado: 'incorrecto',
        restantes: Math.max(0, MAX_FALLOS_PIN - this.datos.fallos),
        bloqueadoHasta,
      };
    });
  }

  /** Pone el bloqueo (y sube el nivel del siguiente). Devuelve hasta cuándo. */
  private bloquear(): number {
    const t = this.d.ahora();
    const hasta = t + this.plazoBloqueo(this.datos.nivel);
    this.datos.bloqueoDesde = t;
    this.datos.bloqueoHasta = hasta;
    this.datos.nivel += 1;
    return hasta;
  }

  /** Lanza el error que corresponde si el PIN de la app no es el actual. */
  private async exigirPin(actual: unknown): Promise<void> {
    const r = await this.verificarPin(actual);
    if (r.resultado === 'correcto') return;
    const hasta = r.bloqueadoHasta;
    if (hasta !== null) {
      throw new ErrorWolf('telegram.pin_bloqueado', 'Las acciones remotas están bloqueadas.', {
        minutos: Math.max(1, Math.ceil((hasta - this.d.ahora()) / 60_000)),
      });
    }
    throw new ErrorWolf('telegram.pin_incorrecto', 'El PIN no es correcto.', {
      restantes: r.resultado === 'incorrecto' ? r.restantes : 0,
    });
  }

  /** Pone un código de recuperación nuevo (el anterior deja de valer) y lo devuelve UNA vez. */
  private renovarRecuperacion(): string {
    const codigo = nuevoCodigoRecuperacion();
    const sal = randomBytes(32).toString('base64');
    this.datos.recuperacion = { sal, hmac: hmacRecuperacion(codigo, sal).toString('base64') };
    return codigo;
  }

  /** Crea (o renueva) el código de recuperación: exige el PIN actual. */
  async crearCodigoRecuperacion(actual: unknown): Promise<string> {
    await this.exigirPin(actual);
    return this.guardarCambio(() => this.renovarRecuperacion());
  }

  private esperaCumplida(): boolean {
    const e = this.datos.espera;
    const t = this.d.ahora();
    // Con el reloj atrasado por debajo del inicio no se da por cumplida.
    return e !== null && t >= e.hasta && t >= e.desde;
  }

  /** Empieza la espera de 24 h (una ya empezada no se acorta ni se alarga). */
  async pedirEspera(confirmado: unknown): Promise<{ hasta: number; nueva: boolean }> {
    if (confirmado !== true) {
      throw new ErrorWolf('telegram.sin_confirmar', 'Confirme la acción en el diálogo.');
    }
    if (this.datos.pin === null) throw new ErrorWolf('telegram.sin_pin', 'Primero cree un PIN.');
    if (this.datos.espera) return { hasta: this.datos.espera.hasta, nueva: false };
    const desde = this.d.ahora();
    this.datos.espera = { desde, hasta: desde + ESPERA_RECUPERACION_MS };
    await this.cambio();
    return { hasta: this.datos.espera.hasta, nueva: true };
  }

  /** Cancela la espera (desde la app o desde el chat: quien la para siempre puede). */
  async cancelarEspera(): Promise<boolean> {
    if (!this.datos.espera) return false;
    this.datos.espera = null;
    await this.cambio();
    return true;
  }

  /** Crea el PIN (solo si no hay uno). Devuelve el código de recuperación, que no se vuelve a ver. */
  async crearPin(nuevo: unknown): Promise<string> {
    const pin = validarPinNuevo(nuevo);
    return this.enTurno(async () => {
      if (this.datos.pin !== null) {
        throw new ErrorWolf('telegram.pin_existe', 'Ya hay un PIN: cámbielo con el actual.');
      }
      const hash = await hashDePin(pin, this.params);
      return this.guardarCambio(() => {
        this.datos.pin = hash;
        this.datos.fallos = 0;
        this.datos.espera = null;
        return this.renovarRecuperacion();
      });
    });
  }

  /** Cambia (o vuelve a crear) el PIN: exige el actual. */
  async cambiarPin(actual: unknown, nuevo: unknown): Promise<void> {
    const pin = validarPinNuevo(nuevo);
    await this.exigirPin(actual);
    const hash = await hashDePin(pin, this.params);
    await this.guardarCambio(() => {
      this.datos.pin = hash;
      // Quien sabe el PIN actual es quien manda: una espera de otra persona queda sin efecto.
      this.datos.espera = null;
    });
  }

  /** Quita el PIN (exige el actual): las acciones remotas quedan apagadas. */
  async quitarPin(actual: unknown): Promise<void> {
    await this.exigirPin(actual);
    await this.guardarCambio(() => {
      this.datos.pin = null;
      this.datos.acciones = accionesApagadas();
      this.datos.recuperacion = null;
      this.datos.espera = null;
    });
  }

  /**
   * PIN olvidado: SOLO desde la app de este equipo y con una prueba de que es la persona dueña:
   *
   * 1. el código de recuperación (de un solo uso), o
   * 2. el código enviado al correo vinculado, o
   * 3. la espera de 24 h ya cumplida. Es la prueba más débil: deja las acciones remotas apagadas.
   *
   * Quita el bloqueo y los fallos, y devuelve un código de recuperación nuevo.
   */
  async restablecerPin(o: {
    nuevo: unknown;
    codigo?: unknown;
    recuperacion?: unknown;
    confirmado: unknown;
  }): Promise<string> {
    if (o.confirmado !== true) {
      throw new ErrorWolf('telegram.sin_confirmar', 'Confirme la acción en el diálogo.');
    }
    const pin = validarPinNuevo(o.nuevo);
    const vacio = (v: unknown): boolean => v === undefined || v === null || v === '';
    return this.enTurno(async () => {
      let porEspera = false;
      const codigoPrevio = this.codigo;
      if (!vacio(o.recuperacion)) this.comprobarRecuperacion(o.recuperacion);
      else if (!vacio(o.codigo)) this.comprobarCodigo(o.codigo, 'restablecer');
      else if (this.esperaCumplida()) porEspera = true;
      else if (this.datos.correo !== null) {
        throw new ErrorWolf(
          'telegram.codigo_requerido',
          'Escriba el código que se envió a su correo.',
        );
      } else {
        throw new ErrorWolf(
          'telegram.prueba_requerida',
          'Para crear un PIN nuevo hace falta el código de recuperación, el del correo o la espera.',
        );
      }
      const hash = await hashDePin(pin, this.params);
      return this.guardarCambio(() => {
        this.datos.pin = hash;
        if (porEspera) this.datos.acciones = accionesApagadas();
        this.datos.fallos = 0;
        this.datos.nivel = 0;
        this.datos.bloqueoDesde = null;
        this.datos.bloqueoHasta = null;
        this.datos.espera = null;
        return this.renovarRecuperacion();
      }, codigoPrevio);
    });
  }

  /**
   * Comprueba el código de recuperación. Sin límite de intentos a propósito: con casi 80 bits no se
   * adivina, y así el bloqueo por PIN incorrectos no deja fuera a la persona dueña.
   */
  private comprobarRecuperacion(valor: unknown): void {
    const r = this.datos.recuperacion;
    if (!r) {
      throw new ErrorWolf('telegram.prueba_requerida', 'No hay un código de recuperación creado.');
    }
    const texto = normalizarRecuperacion(valor);
    const ok =
      texto.length === LARGO_RECUPERACION &&
      timingSafeEqual(hmacRecuperacion(texto, r.sal), Buffer.from(r.hmac, 'base64'));
    if (ok) return;
    throw new ErrorWolf(
      'telegram.recuperacion_incorrecta',
      'El código de recuperación no es correcto.',
    );
  }

  /**
   * Activa o apaga acciones remotas. Apagar es libre; activar exige el PIN actual (cuenta como un
   * intento): estar sentado delante del equipo no basta, como en el resto de lo sensible.
   */
  async configurarAcciones(cambios: unknown, pin?: unknown): Promise<void> {
    const o = objeto(cambios);
    if (!o) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: acciones', {
        campo: 'acciones',
      });
    }
    for (const [k, v] of Object.entries(o)) {
      if (!(ACCIONES_REMOTAS as readonly string[]).includes(k) || typeof v !== 'boolean') {
        throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: acciones', {
          campo: 'acciones',
        });
      }
    }
    if (Object.values(o).some((v) => v === true)) {
      if (this.datos.pin === null) throw new ErrorWolf('telegram.sin_pin', 'Primero cree un PIN.');
      await this.exigirPin(pin);
    }
    for (const a of ACCIONES_REMOTAS) {
      const v = o[a];
      if (typeof v === 'boolean') this.datos.acciones[a] = v;
    }
    await this.cambio();
  }

  // ---------- correo de recuperación ----------

  private solicitudesRecientes(): number[] {
    const t = this.d.ahora();
    // Con el reloj atrasado, las solicitudes «del futuro» siguen contando.
    return this.datos.solicitudes.filter((x) => t - x < HORA_MS);
  }

  private codigoVigente(): CodigoPendiente | null {
    const c = this.codigo;
    if (c && this.d.monotono() >= c.expira) this.codigo = null;
    return this.codigo;
  }

  /** Genera, guarda (como HMAC) y envía un código. Cuenta para el límite aunque el envío falle. */
  private async nuevoCodigo(
    proposito: PropositoCodigo,
    destino: CorreoRecuperacion,
  ): Promise<void> {
    const recientes = this.solicitudesRecientes();
    if (recientes.length >= MAX_SOLICITUDES_CODIGO_HORA) {
      const t = this.d.ahora();
      const libre = Math.min(...recientes) + HORA_MS;
      throw new ErrorWolf('telegram.codigo_limite', 'Se pidieron demasiados códigos.', {
        minutos: Math.max(1, Math.ceil((libre - t) / 60_000)),
      });
    }
    const enviar = this.d.enviarCodigo;
    if (!enviar) throw new ErrorWolf('telegram.sin_correo', 'No hay correo configurado.');
    this.datos.solicitudes = [...recientes, this.d.ahora()];
    const codigo = String(randomInt(0, 10 ** DIGITOS_CODIGO)).padStart(DIGITOS_CODIGO, '0');
    const clave = randomBytes(32);
    // El código anterior deja de valer en cuanto se pide otro.
    this.codigo = {
      proposito,
      clave,
      hmac: createHmac('sha256', clave).update(codigo).digest(),
      expira: this.d.monotono() + CADUCIDAD_CODIGO_MS,
      intentos: 0,
      correo: proposito === 'vincular' ? destino : null,
    };
    await this.cambio();
    try {
      await enviar({ para: destino.direccion, proveedor: destino.proveedor, codigo, proposito });
    } catch (e) {
      this.codigo = null;
      await this.cambio();
      throw e;
    }
  }

  /** Comprueba un código (un solo uso, 5 intentos, 10 min). Lanza si no vale. */
  private comprobarCodigo(valor: unknown, proposito: PropositoCodigo): CodigoPendiente {
    const c = this.codigoVigente();
    if (!c || c.proposito !== proposito) {
      throw new ErrorWolf('telegram.codigo_caducado', 'El código caducó o ya se usó.');
    }
    c.intentos += 1;
    const texto = typeof valor === 'string' ? valor.trim() : '';
    const calculado = createHmac('sha256', c.clave).update(texto).digest();
    const ok = FORMATO_CODIGO.test(texto) && timingSafeEqual(calculado, c.hmac);
    if (ok) {
      this.codigo = null;
      return c;
    }
    const restantes = MAX_INTENTOS_CODIGO - c.intentos;
    if (restantes <= 0) this.codigo = null;
    void this.cambio();
    throw new ErrorWolf('telegram.codigo_incorrecto', 'El código no es correcto.', {
      restantes: Math.max(0, restantes),
    });
  }

  /**
   * M1: con un correo ya vinculado, cambiarlo o quitarlo exige el PIN actual o un código enviado a
   * ESE correo (no basta el diálogo: un renderer comprometido o alguien en el equipo podría quitar
   * el correo y después restablecer el PIN sin código). Sin correo pero con PIN, vincular el primero
   * exige ese PIN: si no, quien se siente aquí pondría SU correo y lo restablecería. Sin nada, libre.
   */
  private async autorizarCambioCorreo(a: AutorizacionCorreo | undefined): Promise<void> {
    if (this.datos.correo === null && this.datos.pin === null) return;
    const vacio = (v: unknown): boolean => v === undefined || v === null || v === '';
    if (a && !vacio(a.pin)) return this.exigirPin(a.pin);
    if (a && !vacio(a.codigo) && this.datos.correo !== null) {
      this.comprobarCodigo(a.codigo, 'autorizar');
      return;
    }
    throw new ErrorWolf(
      'telegram.autorizacion_requerida',
      'Escriba el PIN actual o el código enviado al correo vinculado.',
    );
  }

  /** M1: envía al correo vinculado un código que autoriza cambiarlo o quitarlo. */
  async solicitarCodigoCorreoActual(): Promise<void> {
    const c = this.datos.correo;
    if (!c) {
      throw new ErrorWolf('telegram.sin_correo', 'No hay un correo de recuperación vinculado.');
    }
    await this.nuevoCodigo('autorizar', c);
  }

  /**
   * Pide un código para vincular (o cambiar) el correo: va a la dirección NUEVA. Solo la app y, si
   * ya había uno, con la autorización de `autorizarCambioCorreo`.
   */
  async solicitarVinculoCorreo(o: {
    direccion: unknown;
    proveedor: unknown;
    confirmado: unknown;
    autorizacion?: AutorizacionCorreo;
  }): Promise<void> {
    if (o.confirmado !== true) {
      throw new ErrorWolf('telegram.sin_confirmar', 'Confirme la acción en el diálogo.');
    }
    if (!destinatarioValido(o.direccion)) {
      throw new ErrorWolf('correo.destinatario_invalido', 'La dirección no es válida.');
    }
    if (typeof o.proveedor !== 'string' || !ID_PROVEEDOR_SMTP.test(o.proveedor)) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: proveedor', {
        campo: 'proveedor',
      });
    }
    const destino = { direccion: o.direccion, proveedor: o.proveedor };
    await this.autorizarCambioCorreo(o.autorizacion);
    await this.nuevoCodigo('vincular', destino);
  }

  /** Confirma el correo con el código recibido: desde ahora es el de recuperación. */
  async confirmarVinculoCorreo(codigo: unknown): Promise<void> {
    const c = this.comprobarCodigo(codigo, 'vincular');
    await this.guardarCambio(() => {
      this.datos.correo = c.correo;
    }, c);
  }

  /** Quita el correo de recuperación (solo la app, con confirmación y el PIN o un código, M1). */
  async quitarCorreo(o: { confirmado: unknown; autorizacion?: AutorizacionCorreo }): Promise<void> {
    if (o.confirmado !== true) {
      throw new ErrorWolf('telegram.sin_confirmar', 'Confirme la acción en el diálogo.');
    }
    await this.autorizarCambioCorreo(o.autorizacion);
    await this.guardarCambio(() => {
      this.datos.correo = null;
      if (this.codigo?.proposito === 'restablecer') this.codigo = null;
    });
  }

  /**
   * Pide un código para restablecer el PIN. Venga de la app o de Telegram, se envía SIEMPRE al
   * correo vinculado (nunca al chat).
   */
  async solicitarRestablecer(): Promise<{ para: string }> {
    const c = this.datos.correo;
    if (!c) {
      throw new ErrorWolf('telegram.sin_correo', 'No hay un correo de recuperación vinculado.');
    }
    await this.nuevoCodigo('restablecer', c);
    return { para: c.direccion };
  }
}
