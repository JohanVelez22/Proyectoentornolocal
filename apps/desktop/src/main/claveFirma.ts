import { createPublicKey, verify } from 'node:crypto';

/**
 * Clave pública (Ed25519, 32 bytes en base64) con la que se firman las releases (F3). Es la única
 * que aceptan las apps instaladas: ver `docs/CONTINUAR.md` (generarla, firmar y rotarla).
 *
 * VACÍA mientras el usuario no genere el par con `scripts/generar-clave-publicacion.mjs`: con la
 * constante vacía el actualizador queda DESACTIVADO (no consulta ni descarga nada). La clave
 * privada nunca va en el repositorio, en los registros ni en los secretos de Actions.
 */
export const CLAVE_PUBLICA_RELEASES = 'KMcfD/95xAjGDI/Wb2vi6lxeeumYZ7ghclAzu1Kxec4=';

/** Prefijo SPKI de una clave pública Ed25519 (los 32 bytes crudos van detrás). */
const PREFIJO_SPKI = Buffer.from('302a300506032b6570032100', 'hex');

/** ¿Es una clave pública Ed25519 cruda (32 bytes) en base64? */
export function claveConfigurada(clave: string = CLAVE_PUBLICA_RELEASES): boolean {
  return /^[A-Za-z0-9+/]{43}=$/.test(clave);
}

/**
 * ¿La firma (base64, 64 bytes) corresponde a `datos` con esa clave? Cualquier cosa rara (firma o
 * clave mal formadas, vacías) es `false`: nunca lanza.
 */
export function verificarFirma(
  datos: Uint8Array,
  firmaBase64: string,
  clavePublicaBase64: string,
): boolean {
  try {
    if (!claveConfigurada(clavePublicaBase64)) return false;
    const firma = Buffer.from(firmaBase64.trim(), 'base64');
    if (firma.length !== 64) return false;
    const clave = createPublicKey({
      key: Buffer.concat([PREFIJO_SPKI, Buffer.from(clavePublicaBase64, 'base64')]),
      format: 'der',
      type: 'spki',
    });
    return verify(null, datos, clave, firma);
  } catch {
    return false;
  }
}
