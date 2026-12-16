import type { RedLocal } from '../../shared/api';

/**
 * Cómo se le dice a la persona cada red local entre las que puede elegir (Compartir, el QR para el
 * teléfono): la dirección, el tipo de conexión con el nombre de la red y, si hace falta, que es la
 * que se propone o que por ahí no se sale a internet. Funciones puras, con prueba.
 */

export interface TextosRedLocal {
  tipos: Record<RedLocal['tipo'], string>;
  recomendada: string;
  sinSalida: string;
}

/**
 * ¿La primera de la lista es de verdad «la red real»? Solo si el sistema dice que es Wi-Fi o
 * Ethernet con puerta de enlace; si no se sabe, no se recomienda ninguna (la persona elige).
 */
export function hayRecomendada(redes: readonly RedLocal[]): boolean {
  const r = redes[0];
  return redes.length > 1 && r !== undefined && r.conPuerta === true && r.tipo !== 'otro';
}

/** «192.168.1.50 · Wi-Fi (MiCasa) · recomendada». El nombre de la red solo si aporta algo. */
export function etiquetaRed(r: RedLocal, t: TextosRedLocal, recomendada = false): string {
  const nombre = (r.red ?? '').trim() || r.adaptador.trim();
  const tipo = t.tipos[r.tipo];
  // «Wi-Fi (Wi-Fi)» o «WLAN (Wi-Fi)» no dicen nada: el alias genérico del adaptador se calla.
  const repetido = nombre === tipo || (r.tipo === 'wifi' && /^(wi-?fi|wlan)$/i.test(nombre));
  const partes = [r.ip, nombre && !repetido ? `${tipo} (${nombre})` : tipo];
  if (recomendada) partes.push(t.recomendada);
  else if (r.conPuerta === false) partes.push(t.sinSalida);
  return partes.join(' · ');
}

/** Las opciones del desplegable, en el orden del núcleo (la red real primero). */
export function opcionesDeRed(
  redes: readonly RedLocal[],
  t: TextosRedLocal,
): { label: string; value: string }[] {
  const recomendada = hayRecomendada(redes);
  return redes.map((r, i) => ({ label: etiquetaRed(r, t, recomendada && i === 0), value: r.ip }));
}

/**
 * La dirección que queda elegida al refrescar la lista: la que ya estaba si sigue existiendo; si
 * no, la primera (la red real). Vacío sin red.
 */
export function ipElegida(redes: readonly RedLocal[], actual: string): string {
  return redes.some((r) => r.ip === actual) ? actual : (redes[0]?.ip ?? '');
}
