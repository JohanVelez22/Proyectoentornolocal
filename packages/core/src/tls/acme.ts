/**
 * Let's Encrypt (ACME, RFC 8555) por el reto DNS-01, camino MANUAL para un certificado COMODÍN
 * `*.midominio.com`. Es la pieza que faltaba del apartado «Dominios» (ver
 * `docs/dominios-subdominios.md`): para quien tiene un dominio propio y NO usa Cloudflare.
 *
 * Cómo funciona, en dos pasos que lleva la ventana:
 *  1. `preparar(dominios)`: crea la cuenta ACME (o reutiliza la clave), pide el pedido y devuelve
 *     los registros **TXT `_acme-challenge`** EXACTOS que la persona debe crear a mano en el DNS de
 *     su dominio. No se valida nada todavía.
 *  2. `finalizar()`: avisa a Let's Encrypt de que el TXT ya está, espera la validación, genera la
 *     clave y el CSR del certificado, finaliza el pedido y descarga el certificado. Devuelve los
 *     PEM; la clave privada NUNCA sale del equipo (la guarda la ventana) ni se registra.
 *
 * Diseño:
 *  - Todo el tráfico HTTP pasa por `fetch` inyectado, así las pruebas corren contra un servidor
 *    ACME SIMULADO (no se puede emitir de verdad sin un dominio real; esa última parte la verifica
 *    el usuario con su dominio).
 *  - DNS-01 es el único reto que permite comodines. El valor del TXT es
 *    base64url(SHA-256(token + "." + huella-de-la-clave-de-cuenta)).
 *  - Solo el camino manual. La automatización con el API de cada proveedor de DNS se aplazó.
 */
import { createHash, createPublicKey, generateKeyPairSync, sign as firmarNode } from 'node:crypto';
import forge from 'node-forge';
import { ErrorWolf } from '../errores';
import { validarDominiosLibres } from '../herramientas/certificadosLibres';

/** Directorios ACME conocidos. */
export const ACME_LETSENCRYPT = 'https://acme-v02.api.letsencrypt.org/directory';
export const ACME_LETSENCRYPT_PRUEBAS = 'https://acme-staging-v02.api.letsencrypt.org/directory';

/** Respuesta HTTP mínima que necesita el cliente (compatible con `fetch` de Node). */
export interface RespuestaHttp {
  status: number;
  headers: { get(nombre: string): string | null };
  text(): Promise<string>;
}
export type FetchLike = (
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string },
) => Promise<RespuestaHttp>;

/** Un registro TXT que la persona debe crear en el DNS de su dominio. */
export interface RetoDns {
  /** Nombre completo del registro, p. ej. `_acme-challenge.midominio.com`. */
  nombre: string;
  /** Tipo, siempre `TXT` (se muestra tal cual en la guía). */
  tipo: 'TXT';
  /** Valor exacto del registro. */
  valor: string;
}

/** Lo que devuelve `preparar`: los TXT a crear y lo necesario para reanudar y guardar. */
export interface PreparadoAcme {
  retos: RetoDns[];
  /** Clave de la cuenta ACME en PEM (EC P-256). La ventana la guarda y la reutiliza. */
  cuentaPem: string;
  /** URL del pedido, para reanudar después de crear el TXT (incluso tras reiniciar el programa). */
  pedidoUrl: string;
  /** Enlace a los términos del servicio del proveedor, para mostrarlo. */
  terminos: string | null;
}

/** El certificado emitido. La clave privada nunca se registra. */
export interface CertificadoAcme {
  /** Cadena completa de certificados en PEM (hoja + intermedios). */
  certPem: string;
  /** Clave privada del certificado en PEM (RSA 2048). */
  keyPem: string;
  /** Cuándo caduca (para programar la renovación). */
  caducidad: Date;
}

export interface DepsAcme {
  fetch: FetchLike;
  /** Directorio ACME; por defecto, Let's Encrypt de producción. */
  directorio?: string;
  /** Correo de contacto para la cuenta (opcional). */
  correo?: string;
  ahora?: () => Date;
  /** Espera entre sondeos; en pruebas se inyecta una que no espera. */
  esperar?: (ms: number) => Promise<void>;
  /** Cuántas veces se sondea un estado antes de rendirse. */
  maxSondeos?: number;
  /** Para pruebas deterministas: la clave de cuenta (PEM EC P-256). */
  claveCuentaPem?: string;
  /** Para pruebas: genera la clave privada del certificado (PEM). Por defecto, RSA 2048. */
  generarClaveCert?: () => string;
}

type EstadoReto = { autorizacionUrl: string; retoUrl: string; identificador: string };

const b64url = (b: Buffer | string): string =>
  (typeof b === 'string' ? Buffer.from(b) : b).toString('base64url');

/** Genera una clave de cuenta EC P-256 en PEM (PKCS#8). */
function nuevaClaveCuenta(): string {
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  return privateKey.export({ type: 'pkcs8', format: 'pem' }) as string;
}

/** Genera una clave RSA 2048 para el certificado, como la CA local (node-forge la lee en PKCS#1). */
function nuevaClaveCertificado(): string {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  return privateKey.export({ type: 'pkcs1', format: 'pem' }) as string;
}

const falloAcme = (mensaje: string): ErrorWolf => new ErrorWolf('acme.fallo', mensaje);

/** Cliente ACME de un solo pedido. Lo usa la ventana en dos pasos (preparar → finalizar). */
export class ClienteAcme {
  private readonly fetch: FetchLike;
  private readonly directorio: string;
  private readonly ahora: () => Date;
  private readonly esperar: (ms: number) => Promise<void>;
  private readonly maxSondeos: number;
  private readonly correo: string | null;
  private readonly generarClaveCert: () => string;

  private cuentaPem: string;
  private jwkCuenta: { crv?: string; kty?: string; x?: string; y?: string } | null = null;
  private huellaCuenta = '';
  private nonce: string | null = null;
  private urls: Record<string, string> | null = null;
  private terminos: string | null = null;
  private kid = '';
  private pedidoUrl = '';
  private finalizeUrl = '';
  private retosEstado: EstadoReto[] = [];
  /** Los dominios tal como se pidieron (con sus comodines): es lo que lleva el CSR. */
  private dominiosPedidos: string[] = [];

  constructor(d: DepsAcme) {
    this.fetch = d.fetch;
    this.directorio = d.directorio ?? ACME_LETSENCRYPT;
    this.ahora = d.ahora ?? (() => new Date());
    this.esperar = d.esperar ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.maxSondeos = d.maxSondeos ?? 20;
    this.correo = d.correo ?? null;
    this.generarClaveCert = d.generarClaveCert ?? nuevaClaveCertificado;
    this.cuentaPem = d.claveCuentaPem ?? nuevaClaveCuenta();
  }

  /* ───────────────────────── criptografía de la cuenta ───────────────────────── */

  private cargarCuenta(): void {
    if (this.jwkCuenta) return;
    let jwk: { crv?: string; kty?: string; x?: string; y?: string };
    try {
      jwk = createPublicKey(this.cuentaPem).export({ format: 'jwk' }) as typeof jwk;
    } catch {
      throw falloAcme('La clave de la cuenta de Let’s Encrypt no es válida.');
    }
    this.jwkCuenta = { crv: jwk.crv, kty: jwk.kty, x: jwk.x, y: jwk.y };
    // Huella RFC 7638: JSON con las claves ordenadas (crv, kty, x, y).
    const canon = `{"crv":"${jwk.crv}","kty":"${jwk.kty}","x":"${jwk.x}","y":"${jwk.y}"}`;
    this.huellaCuenta = b64url(createHash('sha256').update(canon).digest());
  }

  private firmar(datos: string): string {
    return b64url(
      firmarNode('sha256', Buffer.from(datos), { key: this.cuentaPem, dsaEncoding: 'ieee-p1363' }),
    );
  }

  /** Autorización de la clave para un token (token.huella), base del reto. */
  private autorizacionClave(token: string): string {
    return `${token}.${this.huellaCuenta}`;
  }

  /** Valor del TXT de DNS-01: base64url(SHA-256(token.huella)). */
  private valorTxt(token: string): string {
    return b64url(createHash('sha256').update(this.autorizacionClave(token)).digest());
  }

  /* ───────────────────────── transporte JWS ───────────────────────── */

  private async directorioUrls(): Promise<Record<string, string>> {
    if (this.urls) return this.urls;
    const r = await this.fetch(this.directorio, { method: 'GET' });
    const cuerpo = await leerJson(r);
    if (!cuerpo || typeof cuerpo.newNonce !== 'string' || typeof cuerpo.newOrder !== 'string')
      throw falloAcme('No se pudo leer el directorio de Let’s Encrypt.');
    this.urls = cuerpo as Record<string, string>;
    const meta = cuerpo.meta as { termsOfService?: string } | undefined;
    this.terminos = typeof meta?.termsOfService === 'string' ? meta.termsOfService : null;
    return this.urls;
  }

  private async nuevoNonce(): Promise<string> {
    if (this.nonce) {
      const n = this.nonce;
      this.nonce = null;
      return n;
    }
    const urls = await this.directorioUrls();
    const r = await this.fetch(urls.newNonce!, { method: 'HEAD' });
    const n = r.headers.get('replay-nonce');
    if (!n) throw falloAcme('Let’s Encrypt no entregó un «nonce» para firmar la petición.');
    return n;
  }

  /**
   * Petición firmada (JWS) a una URL. `payload === null` es POST-as-GET (cuerpo vacío). Con
   * `conJwk` va la clave pública entera (solo en `newAccount`); si no, el identificador `kid`.
   */
  private async peticion(
    url: string,
    payload: unknown | null,
    conJwk = false,
    reintento = true,
  ): Promise<{ r: RespuestaHttp; cuerpo: Record<string, unknown> }> {
    this.cargarCuenta();
    const nonce = await this.nuevoNonce();
    const protegido: Record<string, unknown> = { alg: 'ES256', nonce, url };
    if (conJwk) protegido.jwk = this.jwkCuenta;
    else protegido.kid = this.kid;
    const protegidoB64 = b64url(JSON.stringify(protegido));
    const payloadB64 = payload === null ? '' : b64url(JSON.stringify(payload));
    const firma = this.firmar(`${protegidoB64}.${payloadB64}`);
    const cuerpoJws = JSON.stringify({
      protected: protegidoB64,
      payload: payloadB64,
      signature: firma,
    });
    const r = await this.fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/jose+json' },
      body: cuerpoJws,
    });
    const nn = r.headers.get('replay-nonce');
    if (nn) this.nonce = nn;
    const cuerpo = (await leerJson(r)) ?? {};
    if (r.status >= 400) {
      const tipo = String(cuerpo.type ?? '');
      // Un «nonce» caducado se reintenta una vez con el nuevo que vino en la respuesta.
      if (reintento && tipo.endsWith(':badNonce'))
        return this.peticion(url, payload, conJwk, false);
      throw this.errorDeAcme(cuerpo, r.status);
    }
    return { r, cuerpo };
  }

  private errorDeAcme(cuerpo: Record<string, unknown>, status: number): ErrorWolf {
    const detalle = String(cuerpo.detail ?? `error ${status}`);
    const tipo = String(cuerpo.type ?? '');
    if (tipo.endsWith(':dns') || /dns|txt|_acme-challenge/i.test(detalle))
      return new ErrorWolf(
        'acme.dns_sin_verificar',
        `Let’s Encrypt todavía no ve el registro TXT: ${detalle}`,
      );
    return falloAcme(`Let’s Encrypt rechazó la petición: ${detalle}`);
  }

  /**
   * Solo el enlace a los términos del servicio, leído del directorio. No crea cuenta ni pedido:
   * sirve para que la persona pueda LEER los términos antes de aceptarlos y preparar el pedido.
   */
  async consultarTerminos(): Promise<string | null> {
    await this.directorioUrls();
    return this.terminos;
  }

  /* ───────────────────────── paso 1: preparar ───────────────────────── */

  async preparar(dominios: readonly string[]): Promise<PreparadoAcme> {
    const lista = validarDominiosLibres([...dominios]);
    await this.directorioUrls();
    await this.registrarCuenta();
    await this.crearPedido(lista);
    const retos = await this.leerRetos();
    return { retos, cuentaPem: this.cuentaPem, pedidoUrl: this.pedidoUrl, terminos: this.terminos };
  }

  private async registrarCuenta(): Promise<void> {
    const urls = await this.directorioUrls();
    const payload: Record<string, unknown> = { termsOfServiceAgreed: true };
    if (this.correo) payload.contact = [`mailto:${this.correo}`];
    const { r } = await this.peticion(urls.newAccount!, payload, true);
    const kid = r.headers.get('location');
    if (!kid) throw falloAcme('Let’s Encrypt no devolvió la cuenta (sin cabecera Location).');
    this.kid = kid;
  }

  private async crearPedido(dominios: string[]): Promise<void> {
    const urls = await this.directorioUrls();
    this.dominiosPedidos = [...dominios];
    const identificadores = dominios.map((value) => ({ type: 'dns', value }));
    const { r, cuerpo } = await this.peticion(urls.newOrder!, { identifiers: identificadores });
    const url = r.headers.get('location');
    if (!url) throw falloAcme('Let’s Encrypt no devolvió el pedido (sin cabecera Location).');
    this.pedidoUrl = url;
    this.finalizeUrl = String(cuerpo.finalize ?? '');
    const autorizaciones = Array.isArray(cuerpo.authorizations)
      ? (cuerpo.authorizations as string[])
      : [];
    if (!this.finalizeUrl || autorizaciones.length === 0)
      throw falloAcme('El pedido de Let’s Encrypt llegó incompleto.');
    this.retosEstado = autorizaciones.map((autorizacionUrl) => ({
      autorizacionUrl,
      retoUrl: '',
      identificador: '',
    }));
  }

  private async leerRetos(): Promise<RetoDns[]> {
    const retos: RetoDns[] = [];
    const vistos = new Set<string>();
    for (const estado of this.retosEstado) {
      const { cuerpo } = await this.peticion(estado.autorizacionUrl, null);
      const ident = cuerpo.identifier as { value?: string } | undefined;
      const base = String(ident?.value ?? '');
      estado.identificador = base;
      const desafios = Array.isArray(cuerpo.challenges) ? cuerpo.challenges : [];
      const dns01 = desafios.find((c) => (c as { type?: string }).type === 'dns-01') as
        { url?: string; token?: string } | undefined;
      if (!dns01?.url || !dns01.token)
        throw falloAcme(`No hay un reto DNS-01 para ${base || 'el dominio'}.`);
      estado.retoUrl = dns01.url;
      const nombre = `_acme-challenge.${base}`;
      const valor = this.valorTxt(dns01.token);
      const clave = `${nombre}\u0000${valor}`;
      if (!vistos.has(clave)) {
        vistos.add(clave);
        retos.push({ nombre, tipo: 'TXT', valor });
      }
    }
    return retos;
  }

  /* ───────────────────────── paso 2: finalizar ───────────────────────── */

  async finalizar(): Promise<CertificadoAcme> {
    if (!this.finalizeUrl || this.retosEstado.length === 0)
      throw falloAcme('No hay un pedido preparado: empiece de nuevo.');
    // Avisar de que cada reto está listo.
    for (const estado of this.retosEstado) await this.peticion(estado.retoUrl, {});
    // Esperar a que cada autorización quede «valid».
    for (const estado of this.retosEstado) await this.esperarAutorizacion(estado);
    // Clave + CSR del certificado (exactamente los dominios pedidos) y finalización.
    const clavePem = this.generarClaveCert();
    const csr = this.construirCsr(clavePem, this.dominiosPedidos);
    await this.peticion(this.finalizeUrl, { csr });
    const certUrl = await this.esperarPedido();
    const certPem = await this.descargarCertificado(certUrl);
    return { certPem, keyPem: clavePem, caducidad: this.caducidadDe(certPem) };
  }

  private async esperarAutorizacion(estado: EstadoReto): Promise<void> {
    for (let i = 0; i < this.maxSondeos; i++) {
      const { cuerpo } = await this.peticion(estado.autorizacionUrl, null);
      const s = String(cuerpo.status ?? '');
      if (s === 'valid') return;
      if (s === 'invalid') {
        const reto = (Array.isArray(cuerpo.challenges) ? cuerpo.challenges : []).find(
          (c) => (c as { type?: string }).type === 'dns-01',
        ) as { error?: { detail?: string } } | undefined;
        throw new ErrorWolf(
          'acme.dns_sin_verificar',
          `Let’s Encrypt no pudo comprobar el registro TXT de ${estado.identificador}: ${
            reto?.error?.detail ?? 'revise que el TXT esté publicado y vuelva a intentarlo.'
          }`,
        );
      }
      if (s === 'expired' || s === 'deactivated' || s === 'revoked')
        throw new ErrorWolf('acme.pedido_caducado', 'La solicitud caducó. Empiece de nuevo.');
      await this.esperar(2000);
    }
    throw new ErrorWolf(
      'acme.dns_sin_verificar',
      'Let’s Encrypt sigue sin validar el registro TXT. Compruebe que está publicado y pruebe de nuevo en unos minutos.',
    );
  }

  private async esperarPedido(): Promise<string> {
    for (let i = 0; i < this.maxSondeos; i++) {
      const { cuerpo } = await this.peticion(this.pedidoUrl, null);
      const s = String(cuerpo.status ?? '');
      if (s === 'valid' && typeof cuerpo.certificate === 'string') return cuerpo.certificate;
      if (s === 'invalid')
        throw falloAcme('Let’s Encrypt rechazó la emisión del certificado. Empiece de nuevo.');
      await this.esperar(2000);
    }
    throw falloAcme('Let’s Encrypt tardó demasiado en emitir el certificado.');
  }

  private async descargarCertificado(url: string): Promise<string> {
    this.cargarCuenta();
    const nonce = await this.nuevoNonce();
    const protegido = { alg: 'ES256', nonce, url, kid: this.kid };
    const protegidoB64 = b64url(JSON.stringify(protegido));
    const firma = this.firmar(`${protegidoB64}.`);
    const r = await this.fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/jose+json' },
      body: JSON.stringify({ protected: protegidoB64, payload: '', signature: firma }),
    });
    const nn = r.headers.get('replay-nonce');
    if (nn) this.nonce = nn;
    if (r.status >= 400) throw falloAcme('No se pudo descargar el certificado emitido.');
    const pem = await r.text();
    if (!pem.includes('BEGIN CERTIFICATE'))
      throw falloAcme('El certificado descargado no es válido.');
    return pem;
  }

  private construirCsr(clavePem: string, dominios: string[]): string {
    let privada: forge.pki.rsa.PrivateKey;
    try {
      privada = forge.pki.privateKeyFromPem(clavePem) as forge.pki.rsa.PrivateKey;
    } catch {
      throw falloAcme('La clave del certificado no es válida.');
    }
    const publica = forge.pki.setRsaPublicKey(privada.n, privada.e);
    const csr = forge.pki.createCertificationRequest();
    csr.publicKey = publica;
    csr.setSubject([{ name: 'commonName', value: dominios[0] ?? '' }]);
    csr.setAttributes([
      {
        name: 'extensionRequest',
        extensions: [
          { name: 'subjectAltName', altNames: dominios.map((value) => ({ type: 2, value })) },
        ],
      },
    ]);
    csr.sign(privada, forge.md.sha256.create());
    const der = forge.asn1.toDer(forge.pki.certificationRequestToAsn1(csr)).getBytes();
    return b64url(Buffer.from(der, 'binary'));
  }

  private caducidadDe(cadenaPem: string): Date {
    const hoja = cadenaPem.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/);
    if (!hoja) throw falloAcme('No se pudo leer la fecha de caducidad del certificado.');
    try {
      return forge.pki.certificateFromPem(hoja[0]).validity.notAfter;
    } catch {
      throw falloAcme('No se pudo leer la fecha de caducidad del certificado.');
    }
  }
}

/** Genera una clave de cuenta ACME nueva (EC P-256) en PEM, para guardarla y reutilizarla. */
export function generarClaveCuentaAcme(): string {
  return nuevaClaveCuenta();
}

/** Lee el cuerpo JSON de una respuesta sin lanzar (devuelve null si no es JSON). */
async function leerJson(r: RespuestaHttp): Promise<Record<string, unknown> | null> {
  let texto: string;
  try {
    texto = await r.text();
  } catch {
    return null;
  }
  if (!texto.trim()) return {};
  try {
    return JSON.parse(texto) as Record<string, unknown>;
  } catch {
    return null;
  }
}
