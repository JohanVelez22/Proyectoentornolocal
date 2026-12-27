/**
 * Guard central de EXPOSICIÓN de un sitio (ronda 1.0.2). Un sitio marcado con «datos reales»
 * (`datosReales`) contiene datos de clientes y NUNCA debe salir del equipo: ni a internet (túneles:
 * Cloudflare rápido, Cloudflare con nombre, ngrok, tailscale, expose) ni a la red local (LAN).
 *
 * Es un único punto de verdad que llaman todos los proveedores ANTES de abrir nada. Es un bloqueo
 * DURO: no se puede sortear ni con `confirmado === true`. La única forma de exponer un sitio así es
 * que la persona desactive ella misma «datos reales» (con una confirmación nativa que avisa de que
 * el sitio tiene datos de clientes). Cada quien lanza su propio código de error contextual, pero el
 * criterio —el flag— está aquí, para que proteja a los proyectos reales (p. ej. WolfCore Diamantes y
 * WolfCore Dollar) sea cual sea la vía de salida, incluidas las que se añadan en el futuro.
 */

/** Lo mínimo que necesita saberse de un sitio para decidir si puede salir del equipo. */
export interface SitioExponible {
  datosReales?: boolean;
}

/** ¿El sitio puede exponerse fuera del equipo? Falso si tiene datos reales de clientes. */
export function puedeExponerse(sitio: SitioExponible): boolean {
  return sitio.datosReales !== true;
}
