/**
 * Claves SSH (P8): lo que la pantalla revisa antes de pedir nada. La validación que manda es la
 * del proceso principal; esta solo evita un viaje y da el aviso junto al campo.
 */

export const NOMBRE_CLAVE_INICIAL = 'id_ed25519';
export const DIRECCION_GITHUB_SSH = 'https://github.com/settings/ssh/new';
export const ORDEN_PROBAR_GITHUB = 'ssh -T git@github.com';
export const MIN_LARGO_FRASE = 8;

/**
 * Nombre que aún no está en la carpeta: `id_ed25519` y, si ya existe, `id_ed25519_2`, `_3`…
 * `archivos` son los `.pub` que hay (sin distinguir mayúsculas, como Windows).
 */
export function nombreLibre(archivos: readonly string[]): string {
  const usados = new Set(archivos.map((a) => a.toLowerCase()));
  if (!usados.has(`${NOMBRE_CLAVE_INICIAL}.pub`)) return NOMBRE_CLAVE_INICIAL;
  for (let n = 2; n < 100; n++) {
    const candidato = `${NOMBRE_CLAVE_INICIAL}_${n}`;
    if (!usados.has(`${candidato}.pub`)) return candidato;
  }
  return NOMBRE_CLAVE_INICIAL;
}

export type FalloClaveNueva = 'nombre' | 'comentario' | 'frase' | 'fraseDistinta';

export interface ClaveNueva {
  nombre: string;
  comentario: string;
  frase: string;
  frase2: string;
}

/** Primer dato que no sirve, o null si se puede pedir la clave. */
export function revisarClaveNueva(c: ClaveNueva): FalloClaveNueva | null {
  if (
    !/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(c.nombre) ||
    /\.pub$/i.test(c.nombre) ||
    c.nombre.endsWith('.')
  )
    return 'nombre';
  if (
    c.comentario.length > 100 ||
    !/^[\p{L}\p{N} @._+-]*$/u.test(c.comentario) ||
    c.comentario.startsWith('-')
  )
    return 'comentario';
  if (c.frase !== '' && c.frase.length < MIN_LARGO_FRASE) return 'frase';
  if (c.frase !== c.frase2) return 'fraseDistinta';
  return null;
}
