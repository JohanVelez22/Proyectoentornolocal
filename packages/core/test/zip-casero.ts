import { crc32, deflateRawSync } from 'node:zlib';

/** Una entrada de un zip casero; permite fabricar archivos que ninguna herramienta honesta escribiría. */
export interface EntradaCasera {
  nombre: string;
  datos?: Buffer | string;
  /** 0 = sin comprimir (por omisión), 8 = deflate. */
  metodo?: 0 | 8;
  /** Bits generales (1 = cifrada). */
  flags?: number;
  /** Atributos externos (los 16 bits altos son el modo de Unix). */
  externos?: number;
  /** Anfitrión de la «versión con que se creó» (3 = Unix, 0 = MS-DOS). */
  anfitrion?: number;
  /** Tamaño descomprimido que se DECLARA (por omisión el real). */
  tamDeclarado?: number;
  /** CRC-32 que se DECLARA (por omisión el real). */
  crcDeclarado?: number;
}

/** Zip mínimo con control total sobre lo que declara cada entrada. */
export function zipCasero(entradas: EntradaCasera[]): Buffer {
  const locales: Buffer[] = [];
  const centrales: Buffer[] = [];
  let desplazamiento = 0;
  for (const e of entradas) {
    const nombre = Buffer.from(e.nombre, 'utf8');
    const datos = Buffer.from(e.datos ?? '');
    const metodo = e.metodo ?? 0;
    const cuerpo = metodo === 8 ? deflateRawSync(datos) : datos;
    const crc = e.crcDeclarado ?? crc32(datos);
    const declarado = e.tamDeclarado ?? datos.length;
    const flags = e.flags ?? 0;
    const l = Buffer.alloc(30);
    l.writeUInt32LE(0x04034b50, 0);
    l.writeUInt16LE(20, 4);
    l.writeUInt16LE(flags, 6);
    l.writeUInt16LE(metodo, 8);
    l.writeUInt32LE(crc, 14);
    l.writeUInt32LE(cuerpo.length, 18);
    l.writeUInt32LE(declarado, 22);
    l.writeUInt16LE(nombre.length, 26);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0);
    c.writeUInt16LE(((e.anfitrion ?? 0) << 8) | 20, 4);
    c.writeUInt16LE(20, 6);
    c.writeUInt16LE(flags, 8);
    c.writeUInt16LE(metodo, 10);
    c.writeUInt32LE(crc, 16);
    c.writeUInt32LE(cuerpo.length, 20);
    c.writeUInt32LE(declarado, 24);
    c.writeUInt16LE(nombre.length, 28);
    c.writeUInt32LE((e.externos ?? 0) >>> 0, 38);
    c.writeUInt32LE(desplazamiento, 42);
    locales.push(l, nombre, cuerpo);
    centrales.push(c, nombre);
    desplazamiento += 30 + nombre.length + cuerpo.length;
  }
  const cd = Buffer.concat(centrales);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(entradas.length, 8);
  fin.writeUInt16LE(entradas.length, 10);
  fin.writeUInt32LE(cd.length, 12);
  fin.writeUInt32LE(desplazamiento, 16);
  return Buffer.concat([...locales, cd, fin]);
}

/** Modo de Unix de un enlace simbólico en los atributos externos de un zip. */
export const EXTERNOS_ENLACE = (0o120777 << 16) >>> 0;
