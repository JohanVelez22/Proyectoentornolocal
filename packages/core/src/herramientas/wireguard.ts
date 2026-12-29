/**
 * Núcleo puro de «WireGuard asistido»: generación local de claves (Curve25519 / X25519), parser
 * CERRADO de archivos `.conf` y armado de configuraciones. No detecta el sistema ni nombra
 * ejecutables (eso vive en `plataforma/wireguardWin.ts`): aquí todo es puro y multiplataforma, para
 * poder probarlo por su lado. La clave privada NUNCA se registra; quien la muestre debe enmascararla.
 */
import { createPrivateKey, createPublicKey, generateKeyPairSync } from 'node:crypto';

/** Par de claves WireGuard en base64 (32 bytes cada una). */
export interface ParWireGuard {
  privada: string;
  publica: string;
}

/** Prefijo DER (PKCS#8) de una clave privada X25519; se le añaden los 32 bytes crudos. */
const PKCS8_X25519 = Buffer.from('302e020100300506032b656e04220420', 'hex');

/** Genera un par de claves WireGuard localmente. La privada no sale de aquí sin enmascarar. */
export function generarParDeClaves(): ParWireGuard {
  const { privateKey } = generateKeyPairSync('x25519');
  const der = privateKey.export({ type: 'pkcs8', format: 'der' });
  const privada = der.subarray(der.length - 32).toString('base64');
  return { privada, publica: publicaDesdePrivada(privada) };
}

/** Deriva la clave pública a partir de una privada en base64 (X25519, con el «clamp» de RFC 7748). */
export function publicaDesdePrivada(privadaB64: string): string {
  const crudo = Buffer.from(privadaB64, 'base64');
  if (crudo.length !== 32) throw new Error('La clave privada debe tener 32 bytes en base64.');
  const der = Buffer.concat([PKCS8_X25519, crudo]);
  const priv = createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
  const spki = createPublicKey(priv).export({ type: 'spki', format: 'der' });
  return spki.subarray(spki.length - 32).toString('base64');
}

/** Una clave WireGuard válida son 32 bytes en base64 (43 caracteres + «=»). */
export function claveValida(valor: string): boolean {
  return /^[A-Za-z0-9+/]{43}=$/.test(valor);
}

export interface InterfazWg {
  privateKey?: string;
  address: string[];
  dns: string[];
  listenPort?: number;
  mtu?: number;
  table?: string;
}

export interface ParWg {
  publicKey: string;
  presharedKey?: string;
  endpoint?: string;
  allowedIPs: string[];
  persistentKeepalive?: number;
}

export interface ConfWireGuard {
  interfaz: InterfazWg;
  pares: ParWg[];
}

/** Línea con una directiva de comando (PostUp/PreUp/…): no se aplica, se muestra y se confirma. */
export interface ComandoConf {
  seccion: string;
  clave: string;
  valor: string;
  linea: number;
}

export interface ResultadoParseoConf {
  ok: boolean;
  conf?: ConfWireGuard;
  errores: string[];
  /** Directivas de comando encontradas (PostUp/PreUp/PostDown/PreDown): peligrosas, requieren OK. */
  comandos: ComandoConf[];
}

const CLAVES_INTERFAZ = new Set([
  'privatekey',
  'address',
  'dns',
  'listenport',
  'mtu',
  'table',
  'fwmark',
]);
const CLAVES_PAR = new Set([
  'publickey',
  'presharedkey',
  'allowedips',
  'endpoint',
  'persistentkeepalive',
]);
/** Directivas que ejecutan comandos del sistema: nunca se aplican sin confirmación explícita. */
const CLAVES_COMANDO = new Set(['postup', 'preup', 'postdown', 'predown']);

function esEnteroEnRango(valor: string, min: number, max: number): number | null {
  if (!/^\d+$/.test(valor)) return null;
  const n = Number(valor);
  return n >= min && n <= max ? n : null;
}

/** Valida un CIDR IPv4/IPv6 de forma conservadora (ip + «/» + máscara). */
function cidrValido(valor: string): boolean {
  const m = valor.match(/^([^/]+)\/(\d{1,3})$/);
  if (!m) return false;
  const [, ip, mascaraTxt] = m;
  const mascara = Number(mascaraTxt);
  if (ip!.includes(':')) return mascara >= 0 && mascara <= 128 && /^[0-9a-fA-F:]+$/.test(ip!);
  const octetos = ip!.split('.');
  if (octetos.length !== 4) return false;
  if (!octetos.every((o) => /^\d{1,3}$/.test(o) && Number(o) <= 255)) return false;
  return mascara >= 0 && mascara <= 32;
}

/** Ningún valor puede llevar un salto de línea ni `[` `]` `=`: eso rompería la estructura del .conf. */
const SIN_SALTOS = /^[^\r\n[\]=]*$/;

/** DNS válido: una IP (v4/v6) o un nombre de host; nunca con saltos de línea. */
function dnsValido(valor: string): boolean {
  if (!SIN_SALTOS.test(valor) || valor.length === 0 || valor.length > 253) return false;
  if (/^[0-9.]+$/.test(valor)) {
    const o = valor.split('.');
    return o.length === 4 && o.every((x) => /^\d{1,3}$/.test(x) && Number(x) <= 255);
  }
  if (/^[0-9a-fA-F:]+$/.test(valor)) return valor.includes(':');
  return /^[A-Za-z0-9.-]+$/.test(valor);
}

/** Table válido: `off`, `auto` o un número de tabla. */
function tableValido(valor: string): boolean {
  return /^(off|auto|\d+)$/.test(valor);
}

/** Valida un Endpoint `host:puerto` (host = dominio o IP; puerto 1..65535). */
function endpointValido(valor: string): boolean {
  if (!SIN_SALTOS.test(valor)) return false;
  const i = valor.lastIndexOf(':');
  if (i <= 0 || i === valor.length - 1) return false;
  const host = valor.slice(0, i);
  const puerto = esEnteroEnRango(valor.slice(i + 1), 1, 65535);
  if (puerto === null) return false;
  if (host.startsWith('[') && host.endsWith(']')) return /^[0-9a-fA-F:]+$/.test(host.slice(1, -1));
  return /^[A-Za-z0-9.-]+$/.test(host) && host.length <= 253;
}

function lista(valor: string): string[] {
  return valor
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Parser CERRADO de un `.conf` de WireGuard: solo acepta las secciones `[Interface]` y `[Peer]` y
 * sus claves conocidas; cualquier clave desconocida o valor con sintaxis inválida es un error. Las
 * directivas de comando (PostUp/…) NO se aplican: se devuelven en `comandos` para mostrarlas y pedir
 * confirmación. Devuelve `ok:false` si hay errores; nunca lanza por contenido del archivo.
 */
export function parsearConf(texto: string): ResultadoParseoConf {
  const errores: string[] = [];
  const comandos: ComandoConf[] = [];
  const interfaz: InterfazWg = { address: [], dns: [] };
  const pares: ParWg[] = [];
  let seccion: 'interface' | 'peer' | null = null;
  let parActual: ParWg | null = null;
  let vioInterface = false;

  const lineas = texto.split(/\r?\n/);
  for (let i = 0; i < lineas.length; i++) {
    const bruto = lineas[i]!;
    const sinComentario = bruto.replace(/#.*$/, '').trim();
    if (sinComentario === '') continue;

    const cab = sinComentario.match(/^\[(.+)\]$/);
    if (cab) {
      const nombre = cab[1]!.trim().toLowerCase();
      if (nombre === 'interface') {
        if (vioInterface) errores.push(`Línea ${i + 1}: hay más de una sección [Interface].`);
        seccion = 'interface';
        vioInterface = true;
      } else if (nombre === 'peer') {
        seccion = 'peer';
        parActual = { publicKey: '', allowedIPs: [] };
        pares.push(parActual);
      } else {
        errores.push(`Línea ${i + 1}: sección desconocida [${cab[1]}].`);
        seccion = null;
      }
      continue;
    }

    const kv = sinComentario.match(/^([A-Za-z0-9]+)\s*=\s*(.*)$/);
    if (!kv) {
      errores.push(`Línea ${i + 1}: no es «Clave = valor».`);
      continue;
    }
    const clave = kv[1]!.toLowerCase();
    const valor = kv[2]!.trim();

    if (CLAVES_COMANDO.has(clave)) {
      comandos.push({ seccion: seccion ?? '', clave: kv[1]!, valor, linea: i + 1 });
      continue;
    }

    if (seccion === 'interface') {
      if (!CLAVES_INTERFAZ.has(clave)) {
        errores.push(`Línea ${i + 1}: clave desconocida «${kv[1]}» en [Interface].`);
        continue;
      }
      aplicarInterfaz(interfaz, clave, valor, i + 1, errores);
    } else if (seccion === 'peer' && parActual) {
      if (!CLAVES_PAR.has(clave)) {
        errores.push(`Línea ${i + 1}: clave desconocida «${kv[1]}» en [Peer].`);
        continue;
      }
      aplicarPar(parActual, clave, valor, i + 1, errores);
    } else {
      errores.push(`Línea ${i + 1}: «${kv[1]}» fuera de una sección [Interface] o [Peer].`);
    }
  }

  if (!vioInterface) errores.push('Falta la sección [Interface].');
  for (const p of pares) {
    if (!claveValida(p.publicKey)) errores.push('Un [Peer] no tiene una PublicKey válida.');
    if (p.allowedIPs.length === 0) errores.push('Un [Peer] no tiene AllowedIPs.');
  }

  const ok = errores.length === 0;
  return ok ? { ok, conf: { interfaz, pares }, errores, comandos } : { ok, errores, comandos };
}

function aplicarInterfaz(
  it: InterfazWg,
  clave: string,
  valor: string,
  linea: number,
  errores: string[],
): void {
  switch (clave) {
    case 'privatekey':
      if (!claveValida(valor)) errores.push(`Línea ${linea}: PrivateKey inválida.`);
      else it.privateKey = valor;
      break;
    case 'address':
      for (const c of lista(valor))
        if (cidrValido(c)) it.address.push(c);
        else errores.push(`Línea ${linea}: Address «${c}» no es un CIDR válido.`);
      break;
    case 'dns':
      for (const d of lista(valor))
        if (dnsValido(d)) it.dns.push(d);
        else errores.push(`Línea ${linea}: DNS «${d}» no es una IP ni un nombre válido.`);
      break;
    case 'listenport': {
      const n = esEnteroEnRango(valor, 1, 65535);
      if (n === null) errores.push(`Línea ${linea}: ListenPort fuera de rango.`);
      else it.listenPort = n;
      break;
    }
    case 'mtu': {
      const n = esEnteroEnRango(valor, 576, 9000);
      if (n === null) errores.push(`Línea ${linea}: MTU fuera de rango.`);
      else it.mtu = n;
      break;
    }
    case 'table':
      if (tableValido(valor)) it.table = valor;
      else errores.push(`Línea ${linea}: Table «${valor}» no es off/auto/número.`);
      break;
    // fwmark: aceptada y conocida, sin uso en la UI; se ignora su valor.
  }
}

function aplicarPar(
  p: ParWg,
  clave: string,
  valor: string,
  linea: number,
  errores: string[],
): void {
  switch (clave) {
    case 'publickey':
      if (!claveValida(valor)) errores.push(`Línea ${linea}: PublicKey inválida.`);
      else p.publicKey = valor;
      break;
    case 'presharedkey':
      if (!claveValida(valor)) errores.push(`Línea ${linea}: PresharedKey inválida.`);
      else p.presharedKey = valor;
      break;
    case 'allowedips':
      for (const c of lista(valor))
        if (cidrValido(c)) p.allowedIPs.push(c);
        else errores.push(`Línea ${linea}: AllowedIPs «${c}» no es un CIDR válido.`);
      break;
    case 'endpoint':
      if (!endpointValido(valor)) errores.push(`Línea ${linea}: Endpoint «${valor}» inválido.`);
      else p.endpoint = valor;
      break;
    case 'persistentkeepalive': {
      const n = esEnteroEnRango(valor, 1, 65535);
      if (n === null) errores.push(`Línea ${linea}: PersistentKeepalive fuera de rango.`);
      else p.persistentKeepalive = n;
      break;
    }
  }
}

/**
 * Arma el texto de un `.conf` a partir de una configuración estructurada. No incluye nunca
 * directivas de comando. VALIDA cada campo: si alguno trae un salto de línea, `[`, `]`, `=` u otra
 * sintaxis inválida (p. ej. un DNS inyectado `1.1.1.1\nPostUp = …`), LANZA en vez de escribirlo. El
 * resultado es apto para guardarlo en una carpeta protegida por ACL.
 */
export function generarConf(conf: ConfWireGuard): string {
  const exige = (ok: boolean, campo: string): void => {
    if (!ok) throw new Error(`Valor no permitido en ${campo}.`);
  };
  const l: string[] = ['[Interface]'];
  if (conf.interfaz.privateKey) {
    exige(claveValida(conf.interfaz.privateKey), 'PrivateKey');
    l.push(`PrivateKey = ${conf.interfaz.privateKey}`);
  }
  if (conf.interfaz.address.length) {
    for (const c of conf.interfaz.address) exige(cidrValido(c), 'Address');
    l.push(`Address = ${conf.interfaz.address.join(', ')}`);
  }
  if (conf.interfaz.dns.length) {
    for (const d of conf.interfaz.dns) exige(dnsValido(d), 'DNS');
    l.push(`DNS = ${conf.interfaz.dns.join(', ')}`);
  }
  if (conf.interfaz.listenPort !== undefined) {
    exige(Number.isInteger(conf.interfaz.listenPort), 'ListenPort');
    l.push(`ListenPort = ${conf.interfaz.listenPort}`);
  }
  if (conf.interfaz.mtu !== undefined) {
    exige(Number.isInteger(conf.interfaz.mtu), 'MTU');
    l.push(`MTU = ${conf.interfaz.mtu}`);
  }
  if (conf.interfaz.table !== undefined) {
    exige(tableValido(conf.interfaz.table), 'Table');
    l.push(`Table = ${conf.interfaz.table}`);
  }
  for (const p of conf.pares) {
    exige(claveValida(p.publicKey), 'PublicKey');
    l.push('', '[Peer]', `PublicKey = ${p.publicKey}`);
    if (p.presharedKey) {
      exige(claveValida(p.presharedKey), 'PresharedKey');
      l.push(`PresharedKey = ${p.presharedKey}`);
    }
    if (p.allowedIPs.length) {
      for (const c of p.allowedIPs) exige(cidrValido(c), 'AllowedIPs');
      l.push(`AllowedIPs = ${p.allowedIPs.join(', ')}`);
    }
    if (p.endpoint) {
      exige(endpointValido(p.endpoint), 'Endpoint');
      l.push(`Endpoint = ${p.endpoint}`);
    }
    if (p.persistentKeepalive !== undefined) {
      exige(Number.isInteger(p.persistentKeepalive), 'PersistentKeepalive');
      l.push(`PersistentKeepalive = ${p.persistentKeepalive}`);
    }
  }
  return l.join('\n') + '\n';
}

/**
 * Texto de un `.conf` LISTO para guardar, con una última barrera: se genera, se vuelve a parsear y
 * se exige que sea válido, SIN directivas de comando y ESTABLE (volver a generarlo da el mismo
 * texto). Así, aunque un campo trajera una inyección que `generarConf` no cubriera, aquí se corta.
 * Lanza si no supera la comprobación.
 */
export function textoConfSeguro(conf: ConfWireGuard): string {
  const texto = generarConf(conf);
  const r = parsearConf(texto);
  if (!r.ok || !r.conf || r.comandos.length > 0) {
    throw new Error('La configuración contiene contenido no permitido.');
  }
  if (generarConf(r.conf) !== texto) {
    throw new Error('La configuración no es estable al validarla.');
  }
  return texto;
}

/** Oculta una clave privada para mostrarla: deja ver solo los primeros caracteres. */
export function enmascararClaveWg(valor: string): string {
  if (valor.length <= 8) return '••••••••';
  return valor.slice(0, 4) + '…' + '•'.repeat(8);
}

/** Nombre de túnel válido (lo usa Windows para el servicio): letras, números, guiones; 1..32. */
export function nombreTunelWgValido(nombre: string): boolean {
  return /^[a-zA-Z0-9_=+.-]{1,32}$/.test(nombre);
}
