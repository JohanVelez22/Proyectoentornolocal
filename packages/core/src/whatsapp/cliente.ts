/**
 * Cliente de la API oficial de WhatsApp de Meta (WhatsApp Cloud API, sobre la Graph API): la vía
 * recomendada, sin riesgo para el número. La otra, WAHA, está en `waha.ts` y avisa de su riesgo.
 *
 * - El token viaja solo en la cabecera `Authorization`; nunca en la URL, en un error ni en un
 *   registro. Todo fallo sale como `ErrorWolf` `whatsapp.*` sin la URL ni el cuerpo original.
 * - Solo se llama a `https://graph.facebook.com`, con ids numéricos validados antes de armar la
 *   ruta. `fetch` llega por parámetro: las pruebas no tocan la red ni envían nada.
 *
 * Referencia: https://developers.facebook.com/documentation/business-messaging/whatsapp
 */
import { ErrorWolf, type CodigoError } from '../errores';
import { leerConTope } from './chat';

/**
 * Versión de la Graph API por omisión. La v25.0 (febrero de 2026) sigue disponible hasta julio de
 * 2028 según el registro de cambios de Meta; se puede cambiar en la configuración.
 */
export const VERSION_API_WHATSAPP = 'v25.0';
export const HOST_WHATSAPP = 'https://graph.facebook.com';
/** Plantilla de prueba que Meta crea con la cuenta (sin variables). */
export const PLANTILLA_PRUEBA_META = { nombre: 'hello_world', idioma: 'en_US' } as const;
/** Topes de Meta: cuerpo de una plantilla y texto de una variable razonable dentro de él. */
export const MAX_PARAMETRO_PLANTILLA = 400;

const VERSION = /^v\d{1,2}\.\d$/;
const ID_META = /^\d{5,25}$/;
const TELEFONO = /^\d{7,15}$/;
const NOMBRE_PLANTILLA = /^[a-z0-9_]{1,512}$/;
const IDIOMA_PLANTILLA = /^[a-z]{2,3}(?:_[A-Z]{2})?$/;
/** Los tokens de Meta son letras y números (los de usuario del sistema empiezan por «EAA»). */
const TOKEN = /^[A-Za-z0-9_-]{40,1000}$/;

/** Servidores de los que Meta deja descargar los archivos de WhatsApp. */
const HOST_MEDIA = /^(?:[a-z0-9-]+\.)*(?:fbsbx\.com|facebook\.com|whatsapp\.net)$/;

export type FetchWhatsApp = (
  url: string,
  init: {
    method: 'GET' | 'POST';
    headers: Record<string, string>;
    body?: string | FormData;
    signal?: AbortSignal;
  },
) => Promise<{ status: number; json(): Promise<unknown> }>;

const invalido = (campo: string): ErrorWolf =>
  new ErrorWolf('whatsapp.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

export function validarTokenWhatsApp(v: unknown): string {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!TOKEN.test(t)) {
    throw new ErrorWolf(
      'whatsapp.token_invalido',
      'El token no tiene el formato de Meta (solo letras y números, sin espacios).',
    );
  }
  return t;
}
export function validarIdMeta(v: unknown, campo: string): string {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!ID_META.test(t)) throw invalido(campo);
  return t;
}
/** Número con código de país y solo dígitos (se aceptan `+`, espacios y guiones al escribirlo). */
export function validarTelefono(v: unknown, campo = 'destino'): string {
  const t = typeof v === 'string' ? v.replace(/[\s()+-]/g, '') : '';
  if (!TELEFONO.test(t)) throw invalido(campo);
  return t;
}
export function validarVersionApi(v: unknown): string {
  if (typeof v !== 'string' || !VERSION.test(v)) throw invalido('version');
  return v;
}
export function validarPlantilla(
  nombre: unknown,
  idioma: unknown,
): { nombre: string; idioma: string } {
  if (typeof nombre !== 'string' || !NOMBRE_PLANTILLA.test(nombre)) throw invalido('plantilla');
  if (typeof idioma !== 'string' || !IDIOMA_PLANTILLA.test(idioma)) throw invalido('idioma');
  return { nombre, idioma };
}

/**
 * Texto para una variable de plantilla: Meta rechaza saltos de línea, tabuladores y más de cuatro
 * espacios seguidos. Se recorta al tope.
 */
export function parametroPlantilla(t: string, max = MAX_PARAMETRO_PLANTILLA): string {
  const una = Array.from(t, (ch) => (ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 ? ' ' : ch))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
  const corta = una.length > max ? `${una.slice(0, max - 1)}…` : una;
  return corta === '' ? '-' : corta;
}

/** Código de error de Meta → código estable de la app (la interfaz explica cómo resolverlo). */
export function errorDeMeta(estado: number, cuerpo: unknown): ErrorWolf {
  const e = (cuerpo as { error?: Record<string, unknown> } | null)?.error;
  const codigo = Number(e?.['code']);
  const con = (c: CodigoError, m: string, d?: Record<string, string | number>): ErrorWolf =>
    new ErrorWolf(c, m, d);
  if (codigo === 190 || estado === 401) {
    return con('whatsapp.token_rechazado', 'Meta no aceptó el token: venció o no es válido.');
  }
  if (codigo === 10 || codigo === 200 || (codigo >= 200 && codigo <= 299)) {
    return con('whatsapp.sin_permiso', 'El token no tiene permiso sobre ese número o esa cuenta.');
  }
  if (codigo === 131030) {
    return con(
      'whatsapp.destino_no_permitido',
      'El número de destino no está en la lista permitida.',
    );
  }
  if ([132000, 132001, 132005, 132007, 132012, 132015, 132016].includes(codigo)) {
    return con(
      'whatsapp.plantilla',
      'La plantilla no existe en ese idioma, no está aprobada o no coincide.',
    );
  }
  if ([4, 80007, 130429, 131048, 131056].includes(codigo) || estado === 429) {
    return con('whatsapp.limite', 'Meta pidió esperar: se alcanzó el límite de envíos.');
  }
  if (codigo === 131026 || codigo === 131021) {
    return con('whatsapp.no_entregable', 'El mensaje no se puede entregar a ese número.');
  }
  if (codigo === 131042) {
    return con(
      'whatsapp.pago',
      'La cuenta de WhatsApp Business tiene un problema con el método de pago.',
    );
  }
  if (codigo === 100 || codigo === 131009 || codigo === 33) {
    return con('whatsapp.dato_rechazado', 'Meta rechazó un dato: revise los identificadores.');
  }
  return con('whatsapp.fallo', 'Meta respondió con un error.', {
    estado: Number.isFinite(codigo) && codigo > 0 ? codigo : estado,
  });
}

export interface NumeroWhatsApp {
  /** Como lo muestra Meta («+1 555 010 0000»). */
  telefono: string;
  nombre: string;
}
export interface PlantillaWhatsApp {
  nombre: string;
  idioma: string;
  /** `APPROVED`, `PENDING`, `REJECTED`, `PAUSED`… (en mayúsculas, como lo da Meta). */
  estado: string;
  categoria: string;
}

const corto = (v: unknown, max: number): string =>
  typeof v === 'string'
    ? Array.from(v, (ch) => (ch.charCodeAt(0) < 32 ? ' ' : ch))
        .join('')
        .trim()
        .slice(0, max)
    : '';

export class ClienteWhatsApp {
  private readonly token: string;
  private readonly version: string;
  private readonly fetchImpl: FetchWhatsApp;
  private readonly plazoMs: number;
  private readonly descargaImpl: (url: string, init: RequestInit) => Promise<Response>;

  constructor(
    token: string,
    o: {
      version?: string;
      fetch?: FetchWhatsApp;
      plazoMs?: number;
      descargar?: (url: string, init: RequestInit) => Promise<Response>;
    } = {},
  ) {
    this.token = validarTokenWhatsApp(token);
    this.version = validarVersionApi(o.version ?? VERSION_API_WHATSAPP);
    this.fetchImpl = o.fetch ?? ((url, init) => fetch(url, init));
    this.plazoMs = o.plazoMs ?? 20_000;
    this.descargaImpl = o.descargar ?? ((url, init) => fetch(url, init));
  }

  private async llamar(metodo: 'GET' | 'POST', ruta: string, cuerpo?: unknown): Promise<unknown> {
    const json = cuerpo !== undefined && !(cuerpo instanceof FormData);
    const control = new AbortController();
    let t: NodeJS.Timeout | undefined;
    // El plazo cubre la petición entera, también la lectura del cuerpo: una respuesta que se queda
    // a medias no deja la pantalla esperando.
    const vencido = new Promise<never>((_, no) => {
      t = setTimeout(() => {
        control.abort();
        no(new Error('plazo'));
      }, this.plazoMs);
    });
    const pedir = async (): Promise<{ status: number; datos: unknown }> => {
      const res = await this.fetchImpl(`${HOST_WHATSAPP}/${this.version}/${ruta}`, {
        method: metodo,
        headers: {
          Authorization: `Bearer ${this.token}`,
          ...(json ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(json ? { body: JSON.stringify(cuerpo) } : cuerpo ? { body: cuerpo as FormData } : {}),
        signal: control.signal,
      });
      // Sin cuerpo legible: cuenta el estado.
      const datos = await res.json().catch(() => null);
      return { status: res.status, datos };
    };
    let r: { status: number; datos: unknown };
    try {
      r = await Promise.race([pedir(), vencido]);
    } catch {
      // Sin el error original: puede traer la dirección o la cabecera.
      throw new ErrorWolf('whatsapp.sin_red', 'No se pudo conectar con Meta.');
    } finally {
      clearTimeout(t);
    }
    if (r.status < 200 || r.status >= 300) throw errorDeMeta(r.status, r.datos);
    return r.datos;
  }

  /** Datos del número de la empresa: sirve para comprobar el token y el identificador. */
  async numero(idNumero: string): Promise<NumeroWhatsApp> {
    const id = validarIdMeta(idNumero, 'idNumero');
    const d = (await this.llamar(
      'GET',
      `${id}?fields=display_phone_number,verified_name`,
    )) as Record<string, unknown> | null;
    return {
      telefono: corto(d?.['display_phone_number'], 40),
      nombre: corto(d?.['verified_name'], 120),
    };
  }

  /** Plantillas de la cuenta de WhatsApp Business (nombre, idioma, estado y categoría). */
  async plantillas(idCuenta: string): Promise<PlantillaWhatsApp[]> {
    const id = validarIdMeta(idCuenta, 'idCuenta');
    const d = (await this.llamar(
      'GET',
      `${id}/message_templates?fields=name,language,status,category&limit=200`,
    )) as { data?: unknown } | null;
    const lista = Array.isArray(d?.data) ? (d.data as Record<string, unknown>[]) : [];
    return lista
      .map((p) => ({
        nombre: corto(p?.['name'], 512),
        idioma: corto(p?.['language'], 20),
        estado: corto(p?.['status'], 40).toUpperCase(),
        categoria: corto(p?.['category'], 40).toUpperCase(),
      }))
      .filter((p) => NOMBRE_PLANTILLA.test(p.nombre) && p.idioma !== '');
  }

  /** Un mensaje libre: Meta solo lo entrega 24 h desde el último mensaje de la persona. */
  async enviarTexto(idNumero: string, para: string, texto: string): Promise<void> {
    await this.llamar('POST', `${validarIdMeta(idNumero, 'idNumero')}/messages`, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: validarTelefono(para),
      type: 'text',
      text: { body: texto.slice(0, 4096), preview_url: false },
    });
  }

  async enviarMedia(
    idNumero: string,
    para: string,
    tipo: 'image' | 'audio',
    idMedia: string,
    leyenda = '',
  ): Promise<void> {
    await this.llamar('POST', `${validarIdMeta(idNumero, 'idNumero')}/messages`, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: validarTelefono(para),
      type: tipo,
      [tipo]: { id: idMedia, ...(leyenda && tipo === 'image' ? { caption: leyenda } : {}) },
    });
  }

  /** Sube una imagen o una nota de voz y devuelve su id (Meta la borra a los 30 días). */
  async subirMedia(idNumero: string, datos: Uint8Array, mime: string): Promise<string> {
    const f = new FormData();
    f.set('messaging_product', 'whatsapp');
    f.set('type', mime);
    f.set('file', new Blob([new Uint8Array(datos)], { type: mime }), 'archivo');
    const id = validarIdMeta(idNumero, 'idNumero');
    const r = (await this.llamar('POST', `${id}/media`, f)) as { id?: unknown } | null;
    if (typeof r?.id !== 'string' || !/^\d{5,40}$/.test(r.id)) {
      throw new ErrorWolf('whatsapp.fallo', 'Meta no devolvió el archivo.', { estado: 200 });
    }
    return r.id;
  }

  /** Descarga un archivo que mandó la persona. El token solo viaja a servidores de Meta. */
  async descargarMedia(idMedia: string, max: number, senal?: AbortSignal): Promise<Uint8Array> {
    const r = (await this.llamar('GET', validarIdMeta(idMedia, 'archivo'))) as {
      url?: unknown;
    } | null;
    let url: URL | null;
    try {
      url = new URL(String(r?.url));
    } catch {
      url = null;
    }
    if (!url || url.protocol !== 'https:' || !HOST_MEDIA.test(url.hostname)) {
      throw new ErrorWolf('whatsapp.fallo', 'Dirección de archivo no válida.', { estado: 200 });
    }
    const plazo = AbortSignal.timeout(60_000);
    let res: Response;
    try {
      res = await this.descargaImpl(url.href, {
        headers: { Authorization: `Bearer ${this.token}` },
        redirect: 'error',
        signal: senal ? AbortSignal.any([senal, plazo]) : plazo,
      });
    } catch {
      throw new ErrorWolf('whatsapp.sin_red', 'No se pudo conectar con Meta.');
    }
    return leerConTope(res, max);
  }

  /** La app de Meta recibe los mensajes de la cuenta (se puede repetir sin efecto). */
  async suscribirApp(idCuenta: string): Promise<void> {
    await this.llamar('POST', `${validarIdMeta(idCuenta, 'idCuenta')}/subscribed_apps`, {});
  }

  /** Los mensajes de ESE número van a esta dirección; Meta la comprueba antes de aceptarla. */
  async fijarWebhook(idNumero: string, url: string, verificacion: string): Promise<void> {
    await this.llamar('POST', validarIdMeta(idNumero, 'idNumero'), {
      webhook_configuration: { override_callback_uri: url, verify_token: verificacion },
    });
  }

  async quitarWebhook(idNumero: string): Promise<void> {
    await this.llamar('POST', validarIdMeta(idNumero, 'idNumero'), {
      webhook_configuration: { override_callback_uri: '' },
    });
  }

  /** Envía una plantilla aprobada (lo único que Meta deja enviar fuera de la ventana de 24 h). */
  async enviarPlantilla(
    idNumero: string,
    para: string,
    plantilla: { nombre: string; idioma: string },
    parametros: readonly string[] = [],
  ): Promise<void> {
    const id = validarIdMeta(idNumero, 'idNumero');
    const p = validarPlantilla(plantilla.nombre, plantilla.idioma);
    await this.llamar('POST', `${id}/messages`, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: validarTelefono(para),
      type: 'template',
      template: {
        name: p.nombre,
        language: { code: p.idioma },
        ...(parametros.length
          ? {
              components: [
                {
                  type: 'body',
                  parameters: parametros.map((x) => ({
                    type: 'text',
                    text: parametroPlantilla(x),
                  })),
                },
              ],
            }
          : {}),
      },
    });
  }
}
