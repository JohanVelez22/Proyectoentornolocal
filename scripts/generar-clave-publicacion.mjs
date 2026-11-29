#!/usr/bin/env node
/**
 * Genera el par de claves Ed25519 con el que se firman las releases (lo ejecuta el USUARIO, una vez).
 *
 *   node scripts/generar-clave-publicacion.mjs <carpeta-fuera-del-repo>
 *
 * - La clave privada se guarda cifrada con una frase (PKCS#8, aes-256-cbc) en
 *   `<carpeta>/wolfcore-publicacion.key.pem`. La carpeta debe estar FUERA del repositorio.
 * - La frase se pide por consola (sin eco, mínimo 12 caracteres, dos veces): nunca por argumento.
 * - Solo se imprime la clave PÚBLICA: pegue ese valor en `CLAVE_PUBLICA_RELEASES` de
 *   `apps/desktop/src/main/claveFirma.ts`. La privada y la frase no se imprimen jamás.
 */
/* global process, console */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generarPar, pedirFrase } from './lib/clavePublicacion.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destino = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (!destino) {
  console.error('Uso: node scripts/generar-clave-publicacion.mjs <carpeta-fuera-del-repo>');
  process.exit(2);
}
const rel = path.relative(RAIZ, destino);
if (rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))) {
  console.error('La carpeta debe estar FUERA del repositorio: la clave privada nunca se sube.');
  process.exit(2);
}
const archivo = path.join(destino, 'wolfcore-publicacion.key.pem');
if (existsSync(archivo)) {
  console.error('Ya existe una clave en esa carpeta: no se sobrescribe.');
  process.exit(2);
}
const frase = await pedirFrase('Frase para cifrar la clave privada (mín. 12 caracteres): ');
const otra = await pedirFrase('Repita la frase: ');
if (frase !== otra) {
  console.error('Las frases no coinciden.');
  process.exit(1);
}
const { privadaPem, publicaBase64 } = generarPar(frase);
mkdirSync(destino, { recursive: true });
writeFileSync(archivo, privadaPem, { mode: 0o600, flag: 'wx' });
console.log(`Clave privada cifrada guardada en: ${archivo}`);
console.log('Guárdela con copia de seguridad: si se pierde hay que rotar la clave a mano.');
console.log('');
console.log(
  'Clave PÚBLICA (péguela en CLAVE_PUBLICA_RELEASES de apps/desktop/src/main/claveFirma.ts):',
);
console.log(publicaBase64);
