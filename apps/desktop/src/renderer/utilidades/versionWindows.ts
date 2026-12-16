import type { EdicionWindows } from '@pel/core';

/**
 * Línea de versión de Windows para mostrar: «Windows 11 Home Single Language · 26H2 · compilación
 * 26300.9974». Lo que Windows no publique se omite; sin ningún dato devuelve `''`.
 * `etiquetaCompilacion` pone el texto traducido de «compilación N».
 */
export function lineaVersionWindows(
  e: Pick<EdicionWindows, 'producto' | 'version' | 'compilacion'> | null,
  etiquetaCompilacion: (compilacion: string) => string,
): string {
  if (!e) return '';
  const partes: string[] = [];
  if (e.producto) partes.push(e.producto);
  if (e.version) partes.push(e.version);
  if (e.compilacion) partes.push(etiquetaCompilacion(e.compilacion));
  return partes.join(' · ');
}

/** «Home Single Language» (`CoreSingleLanguage`): su cambio a Pro con la clave genérica suele fallar. */
export function esHomeUnIdioma(e: Pick<EdicionWindows, 'id'> | null): boolean {
  return e?.id === 'CoreSingleLanguage';
}
