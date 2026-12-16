import type { FileHandle } from 'node:fs/promises';
import { Transform, Writable, type Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { crc32, createDeflateRaw } from 'node:zlib';
import { ErrorWolf } from '../errores';
import { cifradorAes } from './cifradoZip';

/**
 * Escritor de ZIP propio (P11a), por flujo y sin dependencias. Hace lo que `yazl` no hace: elegir
 * el nivel de compresión (0 = solo almacenar) y cifrar cada entrada con AES-256 (formato AE-2 de
 * WinZip, el que abren 7-Zip, WinRAR y WinZip).
 *
 * Cada entrada se escribe con «descriptor de datos»: el CRC y los tamaños van DESPUÉS de los datos,
 * así que nada se carga en memoria ni hace falta volver atrás. Los nombres van en UTF-8.
 * No escribe ZIP64: por encima de 4 GiB (o de 65 535 entradas) se rechaza, y los topes de
 * `LIMITES_ZIP` quedan muy por debajo.
 */

export interface EntradaZip {
  /** Nombre dentro del ZIP, con `/` y sin `..` ni rutas absolutas (lo garantiza quien llama). */
  nombre: string;
  /** Fecha de modificación (ms desde 1970). */
  mtimeMs: number;
  /** Abre el contenido justo cuando le toca (no se mantienen miles de archivos abiertos). */
  abrir(): Readable;
}

export interface OpcionesEscritorZip {
  /** 0 = almacenar sin comprimir; 1 a 9 = deflate. */
  nivel: number;
  /** Con contraseña, cada entrada se cifra con AES-256. Nunca se registra. */
  contrasena?: string;
  senal?: AbortSignal;
  /** Bytes SIN comprimir leídos de la entrada en curso (para el progreso real). */
  alLeer?: (bytes: number, nombre: string) => void;
  /** Al terminar cada entrada. */
  alTerminar?: (nombre: string) => void;
}

const MAX_32 = 0xffff_ffff;
const MAX_ENTRADAS = 0xffff;

const demasiadoGrande = (): ErrorWolf =>
  new ErrorWolf('herramientas.zip_grande', 'Lo que se quiere comprimir pesa demasiado.', {
    maximo: '4 GB',
  });

/** Fecha y hora en el formato de MS-DOS (hora local, resolución de 2 s, desde 1980). */
function fechaDos(ms: number): { hora: number; fecha: number } {
  const d = new Date(ms);
  const anio = Math.min(2107, Math.max(1980, d.getFullYear()));
  return {
    hora: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    fecha: ((anio - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

/** Campo extra 0x9901 de una entrada AES: versión AE-2, «AE», 256 bits y el método real. */
function extraAes(metodoReal: number): Buffer {
  const b = Buffer.alloc(11);
  b.writeUInt16LE(0x9901, 0);
  b.writeUInt16LE(7, 2);
  b.writeUInt16LE(2, 4);
  b.write('AE', 6, 'latin1');
  b.writeUInt8(3, 8);
  b.writeUInt16LE(metodoReal, 9);
  return b;
}

interface Registro {
  nombre: Buffer;
  extra: Buffer;
  banderas: number;
  metodo: number;
  version: number;
  hora: number;
  fecha: number;
  crc: number;
  comprimido: number;
  tam: number;
  desplazamiento: number;
}

/** Escribe un ZIP completo en `salida` (un archivo recién creado y vacío). */
export async function escribirZip(
  salida: FileHandle,
  entradas: Iterable<EntradaZip>,
  o: OpcionesEscritorZip,
): Promise<void> {
  const cifrar = o.contrasena !== undefined && o.contrasena !== '';
  const metodoReal = o.nivel === 0 ? 0 : 8;
  let pos = 0;
  const escribir = async (b: Buffer): Promise<void> => {
    await salida.write(b, 0, b.length, pos);
    pos += b.length;
    if (pos > MAX_32) throw demasiadoGrande();
  };
  const registros: Registro[] = [];

  for (const e of entradas) {
    o.senal?.throwIfAborted();
    if (registros.length >= MAX_ENTRADAS) throw demasiadoGrande();
    const { hora, fecha } = fechaDos(e.mtimeMs);
    const r: Registro = {
      nombre: Buffer.from(e.nombre, 'utf8'),
      extra: cifrar ? extraAes(metodoReal) : Buffer.alloc(0),
      // Bit 11: nombre en UTF-8. Bit 3: CRC y tamaños en el descriptor. Bit 0: cifrada.
      banderas: 0x0800 | 0x0008 | (cifrar ? 0x0001 : 0),
      metodo: cifrar ? 99 : metodoReal,
      version: cifrar ? 51 : 20,
      hora,
      fecha,
      crc: 0,
      comprimido: 0,
      tam: 0,
      desplazamiento: pos,
    };
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(r.version, 4);
    local.writeUInt16LE(r.banderas, 6);
    local.writeUInt16LE(r.metodo, 8);
    local.writeUInt16LE(r.hora, 10);
    local.writeUInt16LE(r.fecha, 12);
    local.writeUInt16LE(r.nombre.length, 26);
    local.writeUInt16LE(r.extra.length, 28);
    await escribir(Buffer.concat([local, r.nombre, r.extra]));

    let crc = 0;
    const contar = new Transform({
      transform(trozo: Buffer, _c, cb) {
        crc = crc32(trozo, crc);
        r.tam += trozo.length;
        o.alLeer?.(trozo.length, e.nombre);
        cb(null, trozo);
      },
    });
    const sumidero = new Writable({
      write(trozo: Buffer, _c, cb) {
        r.comprimido += trozo.length;
        escribir(trozo).then(
          () => cb(),
          (err: unknown) => cb(err as Error),
        );
      },
    });
    const etapas: (Readable | Transform | Writable)[] = [e.abrir(), contar];
    if (metodoReal === 8) etapas.push(createDeflateRaw({ level: o.nivel }));
    if (cifrar) etapas.push(await cifradorAes(o.contrasena!));
    etapas.push(sumidero);
    await pipeline(etapas as [Readable, ...Transform[], Writable], {
      ...(o.senal ? { signal: o.senal } : {}),
    });
    if (r.tam > MAX_32 || r.comprimido > MAX_32) throw demasiadoGrande();
    // AE-2 no guarda el CRC (el código de autenticación ya protege los datos).
    r.crc = cifrar ? 0 : crc >>> 0;

    const descriptor = Buffer.alloc(16);
    descriptor.writeUInt32LE(0x08074b50, 0);
    descriptor.writeUInt32LE(r.crc, 4);
    descriptor.writeUInt32LE(r.comprimido, 8);
    descriptor.writeUInt32LE(r.tam, 12);
    await escribir(descriptor);
    registros.push(r);
    o.alTerminar?.(e.nombre);
  }

  const inicioCentral = pos;
  for (const r of registros) {
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0);
    // Anfitrión 0 (MS-DOS): sin permisos Unix que interpretar al abrirlo.
    c.writeUInt16LE(r.version, 4);
    c.writeUInt16LE(r.version, 6);
    c.writeUInt16LE(r.banderas, 8);
    c.writeUInt16LE(r.metodo, 10);
    c.writeUInt16LE(r.hora, 12);
    c.writeUInt16LE(r.fecha, 14);
    c.writeUInt32LE(r.crc, 16);
    c.writeUInt32LE(r.comprimido, 20);
    c.writeUInt32LE(r.tam, 24);
    c.writeUInt16LE(r.nombre.length, 28);
    c.writeUInt16LE(r.extra.length, 30);
    c.writeUInt32LE(r.desplazamiento, 42);
    await escribir(Buffer.concat([c, r.nombre, r.extra]));
  }
  const tamCentral = pos - inicioCentral;
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(registros.length, 8);
  fin.writeUInt16LE(registros.length, 10);
  fin.writeUInt32LE(tamCentral, 12);
  fin.writeUInt32LE(inicioCentral, 16);
  await escribir(fin);
}
