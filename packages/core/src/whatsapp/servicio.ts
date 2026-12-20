/**
 * Avisos por WhatsApp (P11) con la API oficial de Meta (WhatsApp Cloud API): los mismos avisos de
 * la campana, enviados al número de la persona con una plantilla aprobada.
 *
 * - Aquí solo salen avisos. Conversar (recibir órdenes) está en `conversacion.ts`.
 * - El token lo guarda quien llama en el almacén cifrado; la configuración (`etc/whatsapp.json`)
 *   solo tiene identificadores, el número de destino y qué avisos se envían.
 * - Nada se envía sin estar activo. La prueba exige `confirmado === true`: es un mensaje real y
 *   Meta puede cobrarlo.
 * - Con límite de frecuencia (cada plantilla entregada se cobra): uno por minuto del mismo tipo y
 *   origen y diez por hora.
 * - Todo está inyectado (fetch, reloj, almacén): las pruebas no envían nada.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Aviso } from '../avisos/avisos';
import { TIPOS_AVISO, type TipoAviso } from '../avisos/tipos';
import { ErrorWolf, esErrorWolf } from '../errores';
import { enmascararSecretos } from '../patronesSecretos';
import {
  ClienteWhatsApp,
  PLANTILLA_PRUEBA_META,
  VERSION_API_WHATSAPP,
  validarIdMeta,
  validarPlantilla,
  validarTelefono,
  validarTokenWhatsApp,
  validarVersionApi,
  type FetchWhatsApp,
  type NumeroWhatsApp,
} from './cliente';

/** Plantilla de avisos que la guía propone crear (dos variables: título y detalle). */
export const PLANTILLA_AVISO_SUGERIDA = 'wolfcore_aviso';
export const MAX_AVISOS_HORA_WHATSAPP = 10;
export const ESPERA_AVISO_MISMO_WHATSAPP_MS = 60_000;
const MAX_CLAVES = 200;

export interface ConfigWhatsApp {
  activo: boolean;
  /** Identificador del número de teléfono de la empresa (no es el número). */
  idNumero: string | null;
  /** Identificador de la cuenta de WhatsApp Business (para leer las plantillas). */
  idCuenta: string | null;
  /** Número que recibe los avisos: solo dígitos, con código de país. */
  destino: string | null;
  version: string;
  plantilla: { nombre: string; idioma: string };
  avisos: Record<TipoAviso, boolean>;
  /** Lo que Meta dijo del número la última vez que se comprobó. */
  numero: NumeroWhatsApp | null;
  /** Estado de la plantilla de avisos la última vez que se comprobó (`APPROVED`…), o null. */
  plantillaEstado: string | null;
  /** La prueba de envío salió bien al menos una vez con estos datos. */
  probado: boolean;
}

export interface EnvioWhatsApp {
  fecha: string;
  ok: boolean;
  /** Código del fallo (`whatsapp.*`), o null si salió. */
  codigo: string | null;
}

export interface EstadoWhatsApp {
  config: ConfigWhatsApp;
  token: { configurada: boolean; final: string | null };
  ultimoEnvio: EnvioWhatsApp | null;
  /** Avisos que no se enviaron por el límite de frecuencia desde el último envío. */
  omitidos: number;
}

export interface CambiosWhatsApp {
  activo?: boolean;
  idNumero?: string;
  idCuenta?: string;
  destino?: string;
  version?: string;
  plantilla?: { nombre: string; idioma: string };
  avisos?: Partial<Record<TipoAviso, boolean>>;
}

export interface DepsWhatsApp {
  /** `etc/whatsapp.json` (sin el token). */
  archivoConfig: string;
  leerToken(): Promise<string | null>;
  guardarToken(token: string): Promise<void>;
  borrarToken(): Promise<void>;
  estadoToken(): Promise<{ configurada: boolean; final: string | null }>;
  /** El texto de un aviso en el idioma de la persona (el de la campana, ya sin rutas). */
  textoAviso(a: Aviso): { titulo: string; cuerpo: string };
  alCambiar?: (e: EstadoWhatsApp) => void;
  fetch?: FetchWhatsApp;
  ahora?: () => number;
}

const AVISOS_POR_OMISION: readonly TipoAviso[] = [
  'servicio-caido',
  'proceso-error',
  'salud-disco',
  'copia-seguridad',
];

const porOmision = (): ConfigWhatsApp => ({
  activo: false,
  idNumero: null,
  idCuenta: null,
  destino: null,
  version: VERSION_API_WHATSAPP,
  plantilla: { nombre: PLANTILLA_AVISO_SUGERIDA, idioma: 'es' },
  avisos: Object.fromEntries(TIPOS_AVISO.map((t) => [t, AVISOS_POR_OMISION.includes(t)])) as Record<
    TipoAviso,
    boolean
  >,
  numero: null,
  plantillaEstado: null,
  probado: false,
});

const intentar = <T>(fn: () => T): T | null => {
  try {
    return fn();
  } catch {
    return null;
  }
};

/** Lee una configuración guardada: lo que no tenga la forma esperada vuelve a su valor inicial. */
export function leerConfigWhatsApp(v: unknown): ConfigWhatsApp {
  const c = porOmision();
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return c;
  const o = v as Record<string, unknown>;
  c.idNumero = intentar(() => validarIdMeta(o['idNumero'], 'idNumero'));
  c.idCuenta = intentar(() => validarIdMeta(o['idCuenta'], 'idCuenta'));
  c.destino = intentar(() => validarTelefono(o['destino']));
  c.version = intentar(() => validarVersionApi(o['version'])) ?? c.version;
  const p = o['plantilla'] as Record<string, unknown> | null | undefined;
  c.plantilla = intentar(() => validarPlantilla(p?.['nombre'], p?.['idioma'])) ?? c.plantilla;
  const av = o['avisos'];
  if (av !== null && typeof av === 'object' && !Array.isArray(av)) {
    for (const t of TIPOS_AVISO) {
      const x = (av as Record<string, unknown>)[t];
      if (typeof x === 'boolean') c.avisos[t] = x;
    }
  }
  const n = o['numero'] as Record<string, unknown> | null | undefined;
  if (n && typeof n['telefono'] === 'string' && typeof n['nombre'] === 'string') {
    c.numero = { telefono: n['telefono'].slice(0, 40), nombre: n['nombre'].slice(0, 120) };
  }
  if (typeof o['plantillaEstado'] === 'string' && /^[A-Z_]{1,40}$/.test(o['plantillaEstado'])) {
    c.plantillaEstado = o['plantillaEstado'];
  }
  c.probado = o['probado'] === true;
  c.activo = o['activo'] === true && c.idNumero !== null && c.destino !== null;
  return c;
}

const sinConfirmar = (): ErrorWolf =>
  new ErrorWolf('whatsapp.sin_confirmar', 'Falta la confirmación explícita.');

export class ServicioWhatsApp {
  private config: ConfigWhatsApp;
  private ultimoEnvio: EnvioWhatsApp | null = null;
  private omitidos = 0;
  private readonly ultimoAviso = new Map<string, number>();
  private enviadosHora: number[] = [];
  private cola: Promise<void> = Promise.resolve();

  constructor(private readonly d: DepsWhatsApp) {
    let leida: unknown = null;
    try {
      leida = JSON.parse(readFileSync(d.archivoConfig, 'utf8')) as unknown;
    } catch {
      // Sin archivo o ilegible: configuración inicial (apagado).
    }
    this.config = leerConfigWhatsApp(leida);
  }

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  async estado(): Promise<EstadoWhatsApp> {
    return {
      config: structuredClone(this.config),
      token: await this.d.estadoToken(),
      ultimoEnvio: this.ultimoEnvio,
      omitidos: this.omitidos,
    };
  }

  private guardar(): Promise<void> {
    const texto = `${JSON.stringify(this.config, null, 2)}\n`;
    this.cola = this.cola
      .catch(() => undefined)
      .then(async () => {
        mkdirSync(path.dirname(this.d.archivoConfig), { recursive: true });
        const tmp = `${this.d.archivoConfig}.tmp`;
        await writeFile(tmp, texto, 'utf8');
        await rename(tmp, this.d.archivoConfig);
      });
    return this.cola;
  }

  private async cambio(): Promise<EstadoWhatsApp> {
    await this.guardar();
    const e = await this.estado();
    try {
      this.d.alCambiar?.(e);
    } catch {
      // nada
    }
    return e;
  }

  private async cliente(): Promise<ClienteWhatsApp> {
    const token = await this.d.leerToken();
    if (!token)
      throw new ErrorWolf(
        'whatsapp.incompleto',
        'Falta el token de acceso: complete los pasos anteriores.',
      );
    return new ClienteWhatsApp(token, {
      version: this.config.version,
      ...(this.d.fetch ? { fetch: this.d.fetch } : {}),
    });
  }

  /** Para conversar por la API de Meta: el cliente con su token y los identificadores del asistente. */
  async accesoMeta(): Promise<{ cliente: ClienteWhatsApp; idNumero: string; idCuenta: string }> {
    const idNumero = this.idNumero();
    const { idCuenta } = this.config;
    if (!idCuenta) {
      throw new ErrorWolf('whatsapp.incompleto', 'Falta el identificador de la cuenta.');
    }
    return { cliente: await this.cliente(), idNumero, idCuenta };
  }

  /** Los avisos de la app ya salen por la plantilla de Meta. */
  get avisosActivos(): boolean {
    return this.config.activo;
  }

  private idNumero(): string {
    if (!this.config.idNumero) {
      throw new ErrorWolf(
        'whatsapp.incompleto',
        'Falta el identificador del número: complete los pasos anteriores.',
      );
    }
    return this.config.idNumero;
  }

  /** Cambia la configuración. Cambiar los datos de la cuenta obliga a volver a comprobar y probar. */
  async configurar(c: CambiosWhatsApp): Promise<EstadoWhatsApp> {
    const n = structuredClone(this.config);
    let cuenta = false;
    if (c.idNumero !== undefined) {
      const v = validarIdMeta(c.idNumero, 'idNumero');
      cuenta ||= v !== n.idNumero;
      n.idNumero = v;
    }
    if (c.idCuenta !== undefined) {
      const v = validarIdMeta(c.idCuenta, 'idCuenta');
      if (v !== n.idCuenta) n.plantillaEstado = null;
      n.idCuenta = v;
    }
    if (c.version !== undefined) n.version = validarVersionApi(c.version);
    if (c.destino !== undefined) {
      const v = validarTelefono(c.destino);
      if (v !== n.destino) n.probado = false;
      n.destino = v;
    }
    if (c.plantilla !== undefined) {
      const v = validarPlantilla(c.plantilla.nombre, c.plantilla.idioma);
      if (v.nombre !== n.plantilla.nombre || v.idioma !== n.plantilla.idioma)
        n.plantillaEstado = null;
      n.plantilla = v;
    }
    if (c.avisos !== undefined) {
      if (c.avisos === null || typeof c.avisos !== 'object' || Array.isArray(c.avisos)) {
        throw new ErrorWolf('whatsapp.argumento_invalido', 'Argumento no válido: avisos', {
          campo: 'avisos',
        });
      }
      for (const [k, v] of Object.entries(c.avisos)) {
        if (!(TIPOS_AVISO as readonly string[]).includes(k) || typeof v !== 'boolean') {
          throw new ErrorWolf('whatsapp.argumento_invalido', 'Argumento no válido: avisos', {
            campo: 'avisos',
          });
        }
        n.avisos[k as TipoAviso] = v;
      }
    }
    if (cuenta) {
      n.numero = null;
      n.probado = false;
      n.plantillaEstado = null;
    }
    if (c.activo !== undefined) {
      if (typeof c.activo !== 'boolean') {
        throw new ErrorWolf('whatsapp.argumento_invalido', 'Argumento no válido: activo', {
          campo: 'activo',
        });
      }
      n.activo = c.activo;
    }
    if (n.activo) {
      if (!n.idNumero || !n.destino || !(await this.d.estadoToken()).configurada) {
        throw new ErrorWolf(
          'whatsapp.incompleto',
          'Faltan datos: complete los pasos anteriores antes de activar los avisos.',
        );
      }
    }
    this.config = n;
    return this.cambio();
  }

  /** Valida el formato y el token con Meta (lee el número); solo entonces lo guarda. */
  async guardarToken(valor: string): Promise<EstadoWhatsApp> {
    const token = validarTokenWhatsApp(valor);
    const numero = await new ClienteWhatsApp(token, {
      version: this.config.version,
      ...(this.d.fetch ? { fetch: this.d.fetch } : {}),
    }).numero(this.idNumero());
    await this.d.guardarToken(token);
    this.config.numero = numero;
    return this.cambio();
  }

  /** Comprueba el token guardado y, si hay cuenta, el estado de la plantilla de avisos. */
  async comprobar(): Promise<EstadoWhatsApp> {
    const cliente = await this.cliente();
    this.config.numero = await cliente.numero(this.idNumero());
    if (this.config.idCuenta) {
      const p = this.config.plantilla;
      const hallada = (await cliente.plantillas(this.config.idCuenta)).filter(
        (x) => x.nombre === p.nombre,
      );
      const exacta = hallada.find((x) => x.idioma === p.idioma);
      // Existe con otro idioma: se dice, para que la persona corrija el código de idioma.
      this.config.plantillaEstado = exacta
        ? /^[A-Z_]{1,40}$/.test(exacta.estado)
          ? exacta.estado
          : 'UNKNOWN'
        : hallada.length
          ? 'OTRO_IDIOMA'
          : 'NO_EXISTE';
    }
    return this.cambio();
  }

  private anotar(ok: boolean, e?: unknown): void {
    this.ultimoEnvio = {
      fecha: new Date(this.ahora()).toISOString(),
      ok,
      codigo: ok ? null : esErrorWolf(e) ? e.codigo : 'whatsapp.fallo',
    };
  }

  /**
   * Envía un mensaje de prueba al número de destino: la plantilla `hello_world` de Meta o la de
   * avisos con un texto de ejemplo. Es un mensaje real: exige la confirmación.
   */
  async probarEnvio(
    cual: 'meta' | 'avisos',
    ejemplo: { titulo: string; cuerpo: string },
    confirmado: boolean,
  ): Promise<EstadoWhatsApp> {
    if (confirmado !== true) throw sinConfirmar();
    if (cual !== 'meta' && cual !== 'avisos') {
      throw new ErrorWolf('whatsapp.argumento_invalido', 'Argumento no válido: plantilla', {
        campo: 'plantilla',
      });
    }
    if (!this.config.destino) {
      throw new ErrorWolf(
        'whatsapp.incompleto',
        'Falta el número que recibe los avisos: complete los pasos anteriores.',
      );
    }
    const cliente = await this.cliente();
    try {
      if (cual === 'meta') {
        await cliente.enviarPlantilla(this.idNumero(), this.config.destino, PLANTILLA_PRUEBA_META);
      } else {
        await cliente.enviarPlantilla(this.idNumero(), this.config.destino, this.config.plantilla, [
          ejemplo.titulo,
          ejemplo.cuerpo,
        ]);
      }
    } catch (e) {
      this.anotar(false, e);
      await this.cambio();
      throw e;
    }
    this.anotar(true);
    this.config.probado = true;
    return this.cambio();
  }

  /** Borra el token y apaga los avisos (los identificadores se conservan). */
  async borrarToken(confirmado: boolean): Promise<EstadoWhatsApp> {
    if (confirmado !== true) throw sinConfirmar();
    await this.d.borrarToken();
    this.config.activo = false;
    this.config.probado = false;
    return this.cambio();
  }

  /** Borra el token y toda la configuración. */
  async desvincular(confirmado: boolean): Promise<EstadoWhatsApp> {
    if (confirmado !== true) throw sinConfirmar();
    await this.d.borrarToken();
    this.config = porOmision();
    this.ultimoEnvio = null;
    this.omitidos = 0;
    return this.cambio();
  }

  /**
   * Reenvía un aviso de la app al número de destino si está activo y su tipo está marcado. Nunca
   * lanza: un fallo queda anotado en `ultimoEnvio`.
   */
  async avisar(a: Aviso): Promise<boolean> {
    const c = this.config;
    if (!c.activo || !c.idNumero || !c.destino || c.avisos[a.tipo] !== true) return false;
    const ahora = this.ahora();
    const clave = `${a.tipo}|${String(a.datos['fuente'] ?? '')}`;
    const previo = this.ultimoAviso.get(clave);
    if (previo !== undefined && ahora - previo < ESPERA_AVISO_MISMO_WHATSAPP_MS) return false;
    this.enviadosHora = this.enviadosHora.filter((x) => ahora - x < 3_600_000);
    if (this.enviadosHora.length >= MAX_AVISOS_HORA_WHATSAPP) {
      this.omitidos += 1;
      return false;
    }
    this.ultimoAviso.delete(clave);
    this.ultimoAviso.set(clave, ahora);
    if (this.ultimoAviso.size > MAX_CLAVES) {
      const primera = this.ultimoAviso.keys().next().value;
      if (primera !== undefined) this.ultimoAviso.delete(primera);
    }
    this.enviadosHora.push(ahora);
    try {
      const tx = this.d.textoAviso(a);
      const cliente = await this.cliente();
      await cliente.enviarPlantilla(c.idNumero, c.destino, c.plantilla, [
        enmascararSecretos(tx.titulo),
        enmascararSecretos(tx.cuerpo),
      ]);
      this.anotar(true);
      this.omitidos = 0;
      return true;
    } catch (e) {
      this.anotar(false, e);
      return false;
    } finally {
      try {
        this.d.alCambiar?.(await this.estado());
      } catch {
        // nada
      }
    }
  }
}
