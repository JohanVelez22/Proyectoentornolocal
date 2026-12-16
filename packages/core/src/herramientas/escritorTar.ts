import type { Readable } from 'node:stream';

/**
 * Escritor de tar propio (P11a), por flujo: cabeceras `ustar` y, para los nombres largos o con
 * caracteres fuera de ASCII, una cabecera extendida `pax` con la ruta en UTF-8 (lo que leen GNU
 * tar, bsdtar, 7-Zip y el propio Windows). Solo archivos normales: ni enlaces ni especiales.
 *
 * El tar sale como una secuencia de trozos que se puede comprimir al vuelo (gzip, zstd) o entregar
 * a `tar.exe` para que lo reempaquete (bz2, xz, 7z). Como los archivos los lee este proceso, el
 * progreso es real y se puede cancelar en cualquier momento.
 */

export interface EntradaTar {
  /** Ruta dentro del tar, con `/` y sin `..` ni rutas absolutas (lo garantiza quien llama). */
  nombre: string;
  tam: number;
  /** Fecha de modificación (ms desde 1970). */
  mtimeMs: number;
  abrir(): Readable;
}

export interface OpcionesTar {
  senal?: AbortSignal;
  /** Bytes leídos de la entrada en curso (para el progreso real). */
  alLeer?: (bytes: number, nombre: string) => void;
  alTerminar?: (nombre: string) => void;
}

const BLOQUE = 512;
/** Tamaño máximo que cabe en el campo octal de 11 dígitos. */
const MAX_OCTAL = 0o77777777777;

const octal = (n: number, largo: number): string =>
  `${Math.max(0, Math.floor(n))
    .toString(8)
    .padStart(largo - 1, '0')}\0`;

const SOLO_ASCII = /^[\x20-\x7e]*$/;

function cabecera(nombre: string, tam: number, mtimeMs: number, tipo: '0' | 'x'): Buffer {
  const b = Buffer.alloc(BLOQUE);
  b.write(nombre, 0, 100, 'latin1');
  b.write(octal(0o644, 8), 100, 'latin1');
  b.write(octal(0, 8), 108, 'latin1');
  b.write(octal(0, 8), 116, 'latin1');
  b.write(octal(Math.min(tam, MAX_OCTAL), 12), 124, 'latin1');
  b.write(octal(Math.floor(mtimeMs / 1000), 12), 136, 'latin1');
  b.write('        ', 148, 'latin1');
  b.write(tipo, 156, 'latin1');
  b.write('ustar\0', 257, 'latin1');
  b.write('00', 263, 'latin1');
  let suma = 0;
  for (const c of b) suma += c;
  b.write(`${suma.toString(8).padStart(6, '0')}\0 `, 148, 'latin1');
  return b;
}

/** Un registro pax: `LARGO clave=valor\n`, donde LARGO cuenta también sus propios dígitos. */
function registroPax(clave: string, valor: string): Buffer {
  const cuerpo = Buffer.from(` ${clave}=${valor}\n`, 'utf8');
  let largo = cuerpo.length + 1;
  while (String(largo).length + cuerpo.length !== largo) {
    largo = String(largo).length + cuerpo.length;
  }
  return Buffer.concat([Buffer.from(String(largo), 'latin1'), cuerpo]);
}

const relleno = (tam: number): Buffer => Buffer.alloc((BLOQUE - (tam % BLOQUE)) % BLOQUE);

/** Los trozos del tar, en orden. Termina con los dos bloques a cero que marcan el final. */
export async function* trozosTar(
  entradas: Iterable<EntradaTar>,
  o: OpcionesTar = {},
): AsyncGenerator<Buffer> {
  let n = 0;
  for (const e of entradas) {
    o.senal?.throwIfAborted();
    const nombreBytes = Buffer.byteLength(e.nombre, 'utf8');
    const corto = SOLO_ASCII.test(e.nombre) && nombreBytes <= 100;
    if (!corto || e.tam > MAX_OCTAL) {
      const registros = Buffer.concat([
        ...(corto ? [] : [registroPax('path', e.nombre)]),
        ...(e.tam > MAX_OCTAL ? [registroPax('size', String(e.tam))] : []),
      ]);
      yield cabecera(`PaxHeaders/${String(++n)}`, registros.length, e.mtimeMs, 'x');
      yield registros;
      yield relleno(registros.length);
    }
    // Sin pax, el lector vería este nombre: ASCII y recortado, nunca una ruta distinta de la real.
    const visible = corto ? e.nombre : e.nombre.replace(/[^\x20-\x7e]/g, '_').slice(0, 100);
    yield cabecera(visible, e.tam, e.mtimeMs, '0');
    let leidos = 0;
    for await (const trozo of e.abrir()) {
      o.senal?.throwIfAborted();
      const b = trozo as Buffer;
      leidos += b.length;
      o.alLeer?.(b.length, e.nombre);
      yield b;
    }
    if (leidos !== e.tam) {
      throw new Error(`el tamaño de ${e.nombre} cambió mientras se empaquetaba`);
    }
    yield relleno(leidos);
    o.alTerminar?.(e.nombre);
  }
  yield Buffer.alloc(BLOQUE * 2);
}
