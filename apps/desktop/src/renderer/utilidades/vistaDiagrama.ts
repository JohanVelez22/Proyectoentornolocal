/**
 * Vista del diagrama de la base que se recuerda al pasar a «Ver en Esquema»: tabla elegida, zoom y
 * desplazamiento, y dónde dejó el usuario las tablas que arrastró. Al volver con «Volver al
 * diagrama» se restaura tal cual, sin recalcular el diseño.
 */
export interface PosicionTabla {
  x: number;
  y: number;
}

export interface VistaDiagrama {
  elegida: string | null;
  viewport: { x: number; y: number; zoom: number };
  posiciones: Record<string, PosicionTabla>;
}

const finito = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** Copia la vista; un zoom o un desplazamiento no válidos dan `null` (se vuelve a ajustar). */
export function recordarVista(
  elegida: string | null,
  viewport: { x: number; y: number; zoom: number },
  posiciones: Record<string, PosicionTabla>,
): VistaDiagrama | null {
  if (!finito(viewport.x) || !finito(viewport.y) || !finito(viewport.zoom) || viewport.zoom <= 0) {
    return null;
  }
  return {
    elegida,
    viewport: { x: viewport.x, y: viewport.y, zoom: viewport.zoom },
    posiciones: { ...posiciones },
  };
}

/** Pone a cada tabla donde el usuario la dejó; las que no estaban guardadas conservan su posición. */
export function aplicarPosiciones<N extends { id: string; position: PosicionTabla }>(
  nodos: readonly N[],
  posiciones: Record<string, PosicionTabla>,
): N[] {
  return nodos.map((n) => {
    const p = posiciones[n.id];
    return p && finito(p.x) && finito(p.y) ? { ...n, position: { x: p.x, y: p.y } } : n;
  });
}
