import { createCipheriv, createHmac, pbkdf2, randomBytes, timingSafeEqual } from 'node:crypto';
import { Transform, type TransformCallback } from 'node:stream';
import { promisify } from 'node:util';
import { ErrorWolf } from '../errores';

/**
 * Cifrado de entradas ZIP (P11a), sin dependencias: solo `node:crypto`.
 *
 * - **AES de WinZip (AE-1 y AE-2)**, el que escriben y leen 7-Zip, WinRAR y WinZip: clave derivada
 *   con PBKDF2-HMAC-SHA1 (1000 vueltas), AES en modo CTR con contador en little-endian que empieza
 *   en 1, y un HMAC-SHA1 del texto cifrado recortado a 10 bytes. Se ESCRIBE siempre AES-256 AE-2.
 * - **ZipCrypto** (el cifrado antiguo de PKWARE): solo se LEE, porque muchos ZIP con contraseña lo
 *   siguen usando; no se escribe nunca (es débil).
 *
 * La contraseña vive solo en memoria mientras dura la operación: no se escribe en registros, en la
 * configuración ni en los mensajes de error.
 */

const pbkdf2Async = promisify(pbkdf2);

/** Vueltas de PBKDF2 que fija el formato AES de WinZip. */
const VUELTAS = 1000;
/** Bytes del código de autenticación al final de cada entrada. */
export const LARGO_MAC = 10;
/** Bytes del verificador de contraseña, tras la sal. */
const LARGO_VERIFICADOR = 2;

/** Fuerza del AES (campo del extra 0x9901): 1 = 128 bits, 2 = 192, 3 = 256. */
export type FuerzaAes = 1 | 2 | 3;

const BYTES_CLAVE: Record<FuerzaAes, number> = { 1: 16, 2: 24, 3: 32 };
/** Bytes de la sal según la fuerza. */
export const BYTES_SAL: Record<FuerzaAes, number> = { 1: 8, 2: 12, 3: 16 };

/** Lo que ocupa de más una entrada AES respecto de sus datos: sal, verificador y código final. */
export const sobrecargaAes = (fuerza: FuerzaAes): number =>
  BYTES_SAL[fuerza] + LARGO_VERIFICADOR + LARGO_MAC;

export const contrasenaIncorrecta = (): ErrorWolf =>
  new ErrorWolf(
    'herramientas.descomprimir_contrasena',
    'La contraseña no es correcta o el archivo está dañado.',
  );

interface ClavesAes {
  cifrado: Buffer;
  autenticacion: Buffer;
  verificador: Buffer;
}

async function derivar(contrasena: string, sal: Buffer, fuerza: FuerzaAes): Promise<ClavesAes> {
  const n = BYTES_CLAVE[fuerza];
  const todo = await pbkdf2Async(
    Buffer.from(contrasena, 'utf8'),
    sal,
    VUELTAS,
    2 * n + LARGO_VERIFICADOR,
    'sha1',
  );
  return {
    cifrado: todo.subarray(0, n),
    autenticacion: todo.subarray(n, 2 * n),
    verificador: todo.subarray(2 * n),
  };
}

/**
 * Flujo de claves del CTR de WinZip. Node solo trae CTR con contador big-endian, así que se cifra
 * cada bloque de contador con AES-ECB y se aplica el XOR aquí.
 */
class FlujoCtr {
  private readonly ecb;
  private bajo = 1;
  private alto = 0;
  private resto: Buffer = Buffer.alloc(0);

  constructor(clave: Buffer) {
    this.ecb = createCipheriv(`aes-${clave.length * 8}-ecb`, clave, null);
    this.ecb.setAutoPadding(false);
  }

  /** Aplica el flujo de claves sobre una copia de `datos` (cifrar y descifrar es lo mismo). */
  aplicar(datos: Buffer): Buffer {
    const salida = Buffer.from(datos);
    let pos = 0;
    const deResto = Math.min(this.resto.length, salida.length);
    for (let i = 0; i < deResto; i++) salida[pos++]! ^= this.resto[i]!;
    this.resto = this.resto.subarray(deResto);
    const faltan = salida.length - pos;
    if (faltan === 0) return salida;
    const bloques = Math.ceil(faltan / 16);
    const contadores = Buffer.alloc(bloques * 16);
    for (let b = 0; b < bloques; b++) {
      contadores.writeUInt32LE(this.bajo, b * 16);
      contadores.writeUInt32LE(this.alto, b * 16 + 4);
      this.bajo = (this.bajo + 1) >>> 0;
      if (this.bajo === 0) this.alto = (this.alto + 1) >>> 0;
    }
    const claves = this.ecb.update(contadores);
    for (let i = 0; i < faltan; i++) salida[pos + i]! ^= claves[i]!;
    this.resto = claves.subarray(faltan);
    return salida;
  }
}

/** Cifra una entrada con AES-256: emite sal, verificador, datos cifrados y código final. */
export async function cifradorAes(contrasena: string): Promise<Transform> {
  const sal = randomBytes(BYTES_SAL[3]);
  const claves = await derivar(contrasena, sal, 3);
  const ctr = new FlujoCtr(claves.cifrado);
  const mac = createHmac('sha1', claves.autenticacion);
  let cabecera = false;
  return new Transform({
    transform(trozo: Buffer, _c, cb: TransformCallback) {
      if (!cabecera) {
        cabecera = true;
        this.push(Buffer.concat([sal, claves.verificador]));
      }
      const cifrado = ctr.aplicar(trozo);
      mac.update(cifrado);
      cb(null, cifrado);
    },
    flush(cb: TransformCallback) {
      if (!cabecera) this.push(Buffer.concat([sal, claves.verificador]));
      cb(null, mac.digest().subarray(0, LARGO_MAC));
    },
  });
}

/**
 * Descifra una entrada AES. Recibe los bytes tal como están en el archivo (sal, verificador, datos
 * y código final). La contraseña se comprueba con el verificador antes de entregar nada, y el
 * código final se comprueba al terminar: un archivo alterado no pasa.
 */
export function descifradorAes(contrasena: string, fuerza: FuerzaAes): Transform {
  const largoCabecera = BYTES_SAL[fuerza] + LARGO_VERIFICADOR;
  let cabecera: Buffer = Buffer.alloc(0);
  let ctr: FlujoCtr | null = null;
  let mac: ReturnType<typeof createHmac> | null = null;
  /** Los últimos bytes recibidos se retienen: los 10 finales son el código, no datos. */
  let cola: Buffer = Buffer.alloc(0);

  const procesar = (flujo: Transform, trozo: Buffer): void => {
    const junto = cola.length === 0 ? trozo : Buffer.concat([cola, trozo]);
    if (junto.length <= LARGO_MAC) {
      cola = junto;
      return;
    }
    const datos = junto.subarray(0, junto.length - LARGO_MAC);
    cola = Buffer.from(junto.subarray(junto.length - LARGO_MAC));
    mac!.update(datos);
    flujo.push(ctr!.aplicar(datos));
  };

  return new Transform({
    transform(trozo: Buffer, _c, cb: TransformCallback) {
      if (ctr) {
        procesar(this, trozo);
        cb();
        return;
      }
      cabecera = Buffer.concat([cabecera, trozo]);
      if (cabecera.length < largoCabecera) {
        cb();
        return;
      }
      const sal = cabecera.subarray(0, BYTES_SAL[fuerza]);
      const verificador = cabecera.subarray(BYTES_SAL[fuerza], largoCabecera);
      const resto = Buffer.from(cabecera.subarray(largoCabecera));
      derivar(contrasena, sal, fuerza).then(
        (claves) => {
          if (!timingSafeEqual(claves.verificador, verificador)) {
            cb(contrasenaIncorrecta());
            return;
          }
          ctr = new FlujoCtr(claves.cifrado);
          mac = createHmac('sha1', claves.autenticacion);
          procesar(this, resto);
          cb();
        },
        (e: unknown) => cb(e as Error),
      );
    },
    flush(cb: TransformCallback) {
      if (!ctr || !mac || cola.length !== LARGO_MAC) {
        cb(contrasenaIncorrecta());
        return;
      }
      const esperado = mac.digest().subarray(0, LARGO_MAC);
      cb(timingSafeEqual(esperado, cola) ? null : contrasenaIncorrecta());
    },
  });
}

// ---- ZipCrypto (solo lectura) ----

const TABLA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

/** Bytes de la cabecera de cifrado que precede a los datos en ZipCrypto. */
export const CABECERA_ZIPCRYPTO = 12;

/**
 * Descifra una entrada ZipCrypto. `comprobacion` es el byte que debe salir al final de la cabecera
 * de 12 bytes (el byte alto del CRC o, con descriptor de datos, el de la hora): si no coincide, la
 * contraseña no es esa. Es una comprobación de 1 byte; el CRC de los datos confirma después.
 */
export function descifradorZipCrypto(contrasena: string, comprobacion: number): Transform {
  let k0 = 0x12345678;
  let k1 = 0x23456789;
  let k2 = 0x34567890;
  const actualizar = (c: number): void => {
    k0 = (TABLA_CRC[(k0 ^ c) & 0xff]! ^ (k0 >>> 8)) >>> 0;
    k1 = (Math.imul((k1 + (k0 & 0xff)) >>> 0, 134775813) + 1) >>> 0;
    k2 = (TABLA_CRC[(k2 ^ (k1 >>> 24)) & 0xff]! ^ (k2 >>> 8)) >>> 0;
  };
  for (const c of Buffer.from(contrasena, 'utf8')) actualizar(c);
  let vistos = 0;
  return new Transform({
    transform(trozo: Buffer, _c, cb: TransformCallback) {
      const salida = Buffer.allocUnsafe(trozo.length);
      for (let i = 0; i < trozo.length; i++) {
        const t = (k2 | 2) & 0xffff;
        const claro = (trozo[i]! ^ ((Math.imul(t, t ^ 1) >>> 8) & 0xff)) & 0xff;
        actualizar(claro);
        salida[i] = claro;
      }
      let desde = 0;
      if (vistos < CABECERA_ZIPCRYPTO) {
        const deCabecera = Math.min(CABECERA_ZIPCRYPTO - vistos, salida.length);
        const ultimo = vistos + deCabecera === CABECERA_ZIPCRYPTO;
        if (ultimo && salida[deCabecera - 1] !== comprobacion) {
          cb(contrasenaIncorrecta());
          return;
        }
        vistos += deCabecera;
        desde = deCabecera;
      }
      cb(null, desde === 0 ? salida : salida.subarray(desde));
    },
    flush(cb: TransformCallback) {
      cb(vistos < CABECERA_ZIPCRYPTO ? contrasenaIncorrecta() : null);
    },
  });
}

/** Cifra con ZipCrypto. SOLO para las pruebas del lector: la aplicación nunca escribe ZipCrypto. */
export function cifrarZipCryptoParaPruebas(
  contrasena: string,
  datos: Buffer,
  comprobacion: number,
): Buffer {
  let k0 = 0x12345678;
  let k1 = 0x23456789;
  let k2 = 0x34567890;
  const actualizar = (c: number): void => {
    k0 = (TABLA_CRC[(k0 ^ c) & 0xff]! ^ (k0 >>> 8)) >>> 0;
    k1 = (Math.imul((k1 + (k0 & 0xff)) >>> 0, 134775813) + 1) >>> 0;
    k2 = (TABLA_CRC[(k2 ^ (k1 >>> 24)) & 0xff]! ^ (k2 >>> 8)) >>> 0;
  };
  for (const c of Buffer.from(contrasena, 'utf8')) actualizar(c);
  const cabecera = randomBytes(CABECERA_ZIPCRYPTO);
  cabecera[CABECERA_ZIPCRYPTO - 1] = comprobacion;
  const claro = Buffer.concat([cabecera, datos]);
  const salida = Buffer.allocUnsafe(claro.length);
  for (let i = 0; i < claro.length; i++) {
    const t = (k2 | 2) & 0xffff;
    salida[i] = (claro[i]! ^ ((Math.imul(t, t ^ 1) >>> 8) & 0xff)) & 0xff;
    actualizar(claro[i]!);
  }
  return salida;
}
