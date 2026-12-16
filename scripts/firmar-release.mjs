#!/usr/bin/env node
/**
 * Firma `latest.yml` de una release (lo ejecuta el USUARIO antes de subir la release).
 *
 *   WOLF_CLAVE_PRIVADA=<ruta de wolfcore-publicacion.key.pem> node scripts/firmar-release.mjs <latest.yml>
 *
 * Escribe `latest.yml.sig` (base64) junto al archivo; súbalo a la release junto con `latest.yml`
 * y el instalador. `latest.yml` lleva el sha512 del instalador, así que la firma cubre también al
 * instalador. La ruta de la clave sale SOLO de la variable de entorno (nunca del repositorio), la
 * frase se pide por consola (sin eco) y ni la clave ni la frase se imprimen.
 */
/* global process, console */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { firmar, pedirFrase } from './lib/clavePublicacion.mjs';

const rutaClave = process.env.WOLF_CLAVE_PRIVADA;
const yml = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (!rutaClave || !yml || path.basename(yml) !== 'latest.yml') {
  console.error(
    'Uso: WOLF_CLAVE_PRIVADA=<ruta de la clave .pem> node scripts/firmar-release.mjs <ruta a latest.yml>',
  );
  process.exit(2);
}
const frase = await pedirFrase('Frase de la clave de publicación: ');
let firma;
try {
  firma = firmar(readFileSync(yml), readFileSync(rutaClave, 'utf8'), frase);
} catch {
  // Sin detalle: el motivo exacto podría delatar algo de la clave.
  console.error('No se pudo firmar: revise la ruta de la clave y la frase.');
  process.exit(1);
}
writeFileSync(`${yml}.sig`, `${firma}\n`, 'utf8');
console.log(`Firma escrita en ${yml}.sig`);
