/**
 * Claves de publicación de las actualizaciones (F3): Ed25519 con `node:crypto`, sin dependencias.
 * - La clave PRIVADA vive fuera del repositorio, cifrada con una frase (PEM PKCS#8, aes-256-cbc).
 * - La PÚBLICA se pega en `apps/desktop/src/main/claveFirma.ts` (32 bytes en base64).
 * La frase se pide por consola sin eco: nunca por argumento, nunca impresa.
 */
/* global process, Buffer */
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign } from 'node:crypto';

/** Prefijo SPKI de una clave pública Ed25519 (los 32 bytes crudos van detrás). */
const PREFIJO_SPKI = Buffer.from('302a300506032b6570032100', 'hex');

/** Genera un par; devuelve la privada cifrada (PEM) y la pública cruda en base64. */
export function generarPar(frase) {
  if (typeof frase !== 'string' || frase.length < 12) {
    throw new Error('La frase debe tener al menos 12 caracteres.');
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
    const alDato = (c) => {
      for (const ch of c) {
        if (ch === '\r' || ch === '\n') return fin();
        if (ch === '\u0003') return fin(new Error('Cancelado.'));
        if (ch === '\u007f' || ch === '\b') frase = frase.slice(0, -1);
        else frase += ch;
      }
    };
    stdin.on('data', alDato);
  });
}
