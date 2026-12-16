import dgram from 'node:dgram';
import { esPrivadaRfc1918, ipv4ANumero } from './rfc1918';

/**
 * Nombres de equipo de la red local (G3s), sin dependencias nuevas: NetBIOS (NBSTAT, UDP 137) y
 * mDNS (PTR inverso por unidifusión a UDP 5353). Son consultas de NOMBRE a un equipo que ya
 * respondió al ping: un paquete UDP pequeño, un plazo corto y nada más (ni puertos de servicios ni
 * credenciales). Los paquetes se arman y se leen aquí con funciones puras; el envío por UDP es un
 * parámetro para poder probarlo sin red.
 */

export const PUERTO_NETBIOS = 137;
export const PUERTO_MDNS = 5353;
/** Plazo de cada consulta de nombre (ms): un equipo de la red local contesta en milisegundos. */
export const PLAZO_NOMBRE_UDP_MS = 800;
/** Tope de bytes que se leen de una respuesta (una respuesta NBSTAT real pesa menos de 400). */
const MAX_RESPUESTA = 1500;
const MAX_LARGO = 80;

/** Envía un paquete UDP a `ip:puerto` y devuelve la primera respuesta de ese origen, o null. */
export type ConsultaUdp = (
  ip: string,
  puerto: number,
  paquete: Buffer,
  plazoMs: number,
  senal?: AbortSignal,
) => Promise<Buffer | null>;

/** Lo mínimo de un socket UDP que usa `consultaUdp` (así se puede simular). */
export interface SocketUdp {
  on(evento: 'message', f: (msg: Buffer, rinfo: { address: string; port: number }) => void): this;
  on(evento: 'error', f: (e: Error) => void): this;
  send(msg: Buffer, puerto: number, ip: string, f?: (e: Error | null) => void): void;
  close(): void;
}

/**
 * Controles, marcas de formato (bidi U+202A-202E y U+2066-2069, ancho cero, BOM) y separadores de
 * línea y de párrafo: con ellos un equipo de la red podría reordenar o esconder el texto en pantalla.
 */
const NO_MOSTRABLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;

/** Se parece a un texto de nombre de equipo mostrable: sin controles ni marcas ocultas, y corto. */
export function limpiar(n: string): string | null {
  const t = n.replace(NO_MOSTRABLE, '').trim().slice(0, MAX_LARGO);
  return t === '' ? null : t;
}

// ---- NetBIOS (NBSTAT) ----

/** Consulta NBSTAT del comodín «*» (RFC 1002): 50 bytes. */
export function paqueteNbstat(id: number): Buffer {
  const b = Buffer.alloc(50);
  b.writeUInt16BE(id & 0xffff, 0);
  // flags 0, una pregunta
  b.writeUInt16BE(1, 4);
  b[12] = 32;
  // «*» (0x2A) + 15 NUL codificados a medio byte: «CK» y quince «AA».
  b.write('CK', 13, 'ascii');
  for (let i = 0; i < 15; i++) b.write('AA', 15 + i * 2, 'ascii');
  b[45] = 0;
  b.writeUInt16BE(0x21, 46);
  b.writeUInt16BE(1, 48);
  return b;
}

/**
 * Nombre de equipo (sufijo 00, no de grupo) de una respuesta NBSTAT; null si la respuesta no es
 * de esa consulta o no es válida.
 */
export function nombreDeNbstat(resp: Buffer, id: number): string | null {
  try {
    if (resp.length < 57 || resp.length > MAX_RESPUESTA) return null;
    if (resp.readUInt16BE(0) !== (id & 0xffff)) return null;
    const flags = resp.readUInt16BE(2);
    // Debe ser una respuesta (bit 15) sin error (rcode 0) y con alguna respuesta.
    if ((flags & 0x8000) === 0 || (flags & 0x000f) !== 0 || resp.readUInt16BE(6) < 1) return null;
    let p = 12;
    // Nombre de la respuesta: etiquetas o puntero de compresión.
    if ((resp[p]! & 0xc0) === 0xc0) p += 2;
    else {
      while (p < resp.length && resp[p] !== 0) p += resp[p]! + 1;
      p += 1;
    }
    p += 8; // tipo, clase y TTL
    const largo = resp.readUInt16BE(p);
    p += 2;
    if (p + largo > resp.length || largo < 1) return null;
    const cantidad = resp[p]!;
    p += 1;
    for (let i = 0; i < cantidad && p + 18 <= resp.length; i++, p += 18) {
      const sufijo = resp[p + 15]!;
      const grupo = (resp.readUInt16BE(p + 16) & 0x8000) !== 0;
      if (sufijo === 0 && !grupo) {
        return limpiar(resp.toString('latin1', p, p + 15).replace(/[\0 ]+$/, ''));
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** Nombre NetBIOS de un equipo (UDP 137), o null. */
export async function nombreNetbios(
  ip: string,
  consulta: ConsultaUdp = consultaUdp,
  senal?: AbortSignal,
  id: number = Math.floor(Math.random() * 0x10000),
): Promise<string | null> {
  const r = await consulta(ip, PUERTO_NETBIOS, paqueteNbstat(id), PLAZO_NOMBRE_UDP_MS, senal);
  return r === null ? null : nombreDeNbstat(r, id);
}

// ---- mDNS (PTR inverso por unidifusión) ----

/** Consulta PTR de `d.c.b.a.in-addr.arpa`, con el bit de respuesta unicast. */
export function paquetePtrMdns(ip: string, id: number): Buffer {
  const octetos = ip.split('.').reverse();
  const partes: Buffer[] = [Buffer.alloc(12)];
  partes[0]!.writeUInt16BE(id & 0xffff, 0);
  partes[0]!.writeUInt16BE(1, 4);
  for (const e of [...octetos, 'in-addr', 'arpa']) {
    partes.push(Buffer.from([e.length]), Buffer.from(e, 'ascii'));
  }
  const cola = Buffer.alloc(5);
  cola.writeUInt16BE(12, 1); // PTR
  cola.writeUInt16BE(0x8001, 3); // clase IN con el bit de respuesta unicast
  return Buffer.concat([...partes, cola]);
}

/** Lee un nombre DNS (con punteros de compresión acotados). Devuelve el texto y dónde sigue. */
function leerNombreDns(b: Buffer, desde: number): { nombre: string; sigue: number } | null {
  const etiquetas: string[] = [];
  let p = desde;
  let sigue = -1;
  let saltos = 0;
  while (p < b.length) {
    const n = b[p]!;
    if ((n & 0xc0) === 0xc0) {
      if (p + 1 >= b.length || ++saltos > 8) return null;
      if (sigue < 0) sigue = p + 2;
      p = ((n & 0x3f) << 8) | b[p + 1]!;
      continue;
    }
    if (n === 0) return { nombre: etiquetas.join('.'), sigue: sigue < 0 ? p + 1 : sigue };
    if ((n & 0xc0) !== 0 || p + 1 + n > b.length || etiquetas.length > 40) return null;
    etiquetas.push(b.toString('utf8', p + 1, p + 1 + n));
    p += 1 + n;
  }
  return null;
}

/** Nombre del primer registro PTR de una respuesta mDNS (sin el sufijo «.local»); null si no hay. */
export function nombreDeMdns(resp: Buffer, id: number): string | null {
  try {
    if (resp.length < 12 || resp.length > MAX_RESPUESTA) return null;
    // Una respuesta unicast heredada repite el ID de la consulta.
    if (resp.readUInt16BE(0) !== (id & 0xffff)) return null;
    if ((resp.readUInt16BE(2) & 0x8000) === 0) return null;
    let p = 12;
    for (let i = 0; i < resp.readUInt16BE(4); i++) {
      const q = leerNombreDns(resp, p);
      if (!q) return null;
      p = q.sigue + 4;
    }
    for (let i = 0; i < resp.readUInt16BE(6); i++) {
      const n = leerNombreDns(resp, p);
      if (!n || n.sigue + 10 > resp.length) return null;
      const tipo = resp.readUInt16BE(n.sigue);
      const largo = resp.readUInt16BE(n.sigue + 8);
      const datos = n.sigue + 10;
      if (datos + largo > resp.length) return null;
      if (tipo === 12) {
        const ptr = leerNombreDns(resp, datos);
        if (ptr) return limpiar(ptr.nombre.replace(/\.local$/i, ''));
      }
      p = datos + largo;
    }
    return null;
  } catch {
    return null;
  }
}

/** Nombre mDNS de un equipo (UDP 5353 por unidifusión), o null. */
export async function nombreMdns(
  ip: string,
  consulta: ConsultaUdp = consultaUdp,
  senal?: AbortSignal,
  id: number = Math.floor(Math.random() * 0x10000),
): Promise<string | null> {
  const r = await consulta(ip, PUERTO_MDNS, paquetePtrMdns(ip, id), PLAZO_NOMBRE_UDP_MS, senal);
  return r === null ? null : nombreDeMdns(r, id);
}

// ---- Envío UDP ----

/**
 * Un paquete UDP a un equipo de la red privada y la primera respuesta DE ESE ORIGEN (otra IP u otro
 * puerto se ignoran). Sin respuesta en el plazo, o al cancelar o fallar, devuelve null. El socket se
 * cierra siempre. Una IP que no sea IPv4 privada se rechaza aquí también.
 */
export function consultaUdp(
  ip: string,
  puerto: number,
  paquete: Buffer,
  plazoMs: number,
  senal?: AbortSignal,
  crear: () => SocketUdp = () => dgram.createSocket('udp4') as unknown as SocketUdp,
): Promise<Buffer | null> {
  if (!esPrivadaRfc1918(ip) || ipv4ANumero(ip) === null || senal?.aborted) {
    return Promise.resolve(null);
  }
  return new Promise((resolver) => {
    let socket: SocketUdp;
    try {
      socket = crear();
    } catch {
      resolver(null);
      return;
    }
    let listo = false;
    const temporizador = setTimeout(() => terminar(null), plazoMs);
    const alCancelar = (): void => terminar(null);
    function terminar(r: Buffer | null): void {
      if (listo) return;
      listo = true;
      clearTimeout(temporizador);
      senal?.removeEventListener('abort', alCancelar);
      try {
        socket.close();
      } catch {
        // ya cerrado
      }
      resolver(r);
    }
    senal?.addEventListener('abort', alCancelar, { once: true });
    socket.on('error', () => terminar(null));
    socket.on('message', (msg, rinfo) => {
      if (rinfo.address === ip && rinfo.port === puerto) terminar(msg.subarray(0, MAX_RESPUESTA));
    });
    try {
      socket.send(paquete, puerto, ip, (e) => {
        if (e) terminar(null);
      });
    } catch {
      terminar(null);
    }
  });
}
