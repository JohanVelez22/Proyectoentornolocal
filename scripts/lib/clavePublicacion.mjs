/**
 * Claves de publicación de las actualizaciones (F3): Ed25519 con `node:crypto`, sin dependencias.
 * - La clave PRIVADA vive fuera del repositorio, cifrada con una frase (PEM PKCS#8, aes-256-cbc).
 * - La PÚBLICA se pega en `apps/desktop/src/main/claveFirma.ts` (32 bytes en base64).
 * La frase se pide por consola sin eco: nunca por argumento, nunca impresa.
 */
/* global process, Buffer */
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign } from 'node:crypto';
import path from 'node:path';

/** Prefijo SPKI de una clave pública Ed25519 (los 32 bytes crudos van detrás). */
const PREFIJO_SPKI = Buffer.from('302a300506032b6570032100', 'hex');

/** Largo mínimo de la frase que cifra la clave privada. */
export const MIN_FRASE = 20;

/** Genera un par; devuelve la privada cifrada (PEM) y la pública cruda en base64. */
export function generarPar(frase) {
  if (typeof frase !== 'string' || frase.length < MIN_FRASE) {
    throw new Error(`La frase debe tener al menos ${MIN_FRASE} caracteres.`);
  }
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const privadaPem = privateKey.export({
    type: 'pkcs8',
    format: 'pem',
    cipher: 'aes-256-cbc',
    passphrase: frase,
  });
  const spki = publicKey.export({ type: 'spki', format: 'der' });
  return {
    privadaPem: String(privadaPem),
    publicaBase64: spki.subarray(PREFIJO_SPKI.length).toString('base64'),
  };
}

/** Firma `datos` (Buffer) con la privada cifrada; devuelve la firma en base64. */
export function firmar(datos, privadaPem, frase) {
  const clave = createPrivateKey({ key: privadaPem, format: 'pem', passphrase: frase });
  return sign(null, datos, clave).toString('base64');
}

/** Pública cruda (base64) de una privada cifrada: para comprobar que coincide con la embebida. */
export function publicaDe(privadaPem, frase) {
  const clave = createPrivateKey({ key: privadaPem, format: 'pem', passphrase: frase });
  const spki = createPublicKey(clave).export({ type: 'spki', format: 'der' });
  return spki.subarray(PREFIJO_SPKI.length).toString('base64');
}

/** Pide la frase por consola sin mostrarla. Falla si no hay una terminal interactiva. */
export async function pedirFrase(pregunta) {
  const { stdin, stderr } = process;
  if (!stdin.isTTY) {
    throw new Error('Hace falta una terminal interactiva para escribir la frase.');
  }
  return new Promise((resolve, reject) => {
    stderr.write(pregunta);
    let frase = '';
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const fin = (error) => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.off('data', alDato);
      stderr.write('\n');
      if (error) reject(error);
      else resolve(frase);
    };
    // Lo que se tecleó ANTES de la pregunta (p. ej. un Intro mientras se compilaba) queda en el
    // búfer y llega de golpe al activar el modo crudo: se descarta lo que llegue en los primeros ms.
    const desde = Date.now() + 300;
    const alDato = (c) => {
      if (Date.now() < desde) return;
      for (const ch of c) {
        // Un Intro con la frase vacía nunca la cierra: no hay frase válida vacía.
        if ((ch === '\r' || ch === '\n') && frase === '') continue;
        if (ch === '\r' || ch === '\n') return fin();
        if (ch === '\u0003') return fin(new Error('Cancelado.'));
        if (ch === '\u007f' || ch === '\b') {
          if (frase) {
            frase = frase.slice(0, -1);
            stderr.write('\b \b');
          }
        } else if (ch >= ' ') {
          frase += ch;
          // Un asterisco por carácter: se ve que la escritura llega sin mostrar la frase.
          stderr.write('*');
        }
      }
    };
    stdin.on('data', alDato);
  });
}

const BS = String.fromCharCode(92);

/**
 * Ruta absoluta de `icacls.exe` en la raíz del sistema (validada: con unidad, sin `..` ni UNC);
 * si la variable no es de fiar, `C:` + `Windows`. Nunca se busca en el PATH.
 */
export function rutaIcacls(env) {
  const r = env.SystemRoot || env.SYSTEMROOT || env.windir;
  const valida =
    typeof r === 'string' &&
    new RegExp('^[A-Za-z]:' + BS + BS + '[^"<>|?*]*$').test(r) &&
    !r.split(BS).includes('..');
  return path.win32.join(valida ? r : 'C:' + BS + 'Windows', 'System32', 'icacls.exe');
}

/**
 * Deja el archivo legible solo por el usuario actual. En Windows: `icacls` (ruta absoluta, sin
 * herencia, solo ese usuario con control total). En otros sistemas el modo 0600 de la escritura ya
 * basta. Devuelve `{ ok }`: si falla, el que llama debe avisar (el archivo sigue cifrado con la frase).
 */
export async function restringirAlUsuario(ruta, { ejecutar, env, plataforma }) {
  if (plataforma !== 'win32') return { ok: true };
  const dominio = env.USERDOMAIN;
  const nombre = env.USERNAME;
  const usuario = dominio && nombre ? dominio + BS + nombre : nombre;
  if (!usuario || /[:*?"<>|,/]/.test(usuario)) return { ok: false };
  try {
    await ejecutar(rutaIcacls(env), [ruta, '/inheritance:r', '/grant:r', usuario + ':F']);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
