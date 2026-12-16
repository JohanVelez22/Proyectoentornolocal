/**
 * Texto de la línea de versión de una tarjeta de herramienta, o null si no hay versión: sin ella la
 * tarjeta no dice nada (el estado ya dice «No instalado»; repetirlo como «sin instalar» sobra).
 */
export function textoVersionHerramienta(version: string | null | undefined): string | null {
  return typeof version === 'string' && version.trim() !== '' ? version : null;
}

/** ¿El valor es un número de versión (8.3.1, v2.1)? Solo entonces se pinta con monoespaciada. */
export function esNumeroVersion(valor: string | null | undefined): boolean {
  return typeof valor === 'string' && /^v?\d/.test(valor.trim());
}
