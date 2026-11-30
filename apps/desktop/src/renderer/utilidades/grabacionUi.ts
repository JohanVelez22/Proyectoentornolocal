import type { EstadoGrabacion, FuenteGrabable } from '../../shared/grabacion';

/** PNG en bytes a una URL `data:` (la CSP de la ventana principal no admite `blob:` en imágenes). */
export function pngADataUrl(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:image/png;base64,${btoa(bin)}`;
}

/** ¿Hay una grabación en marcha (de la cuenta atrás a guardar el último trozo)? */
export function enCurso(e: Pick<EstadoGrabacion, 'fase'>): boolean {
  return (
    e.fase === 'preparando' ||
    e.fase === 'cuenta' ||
    e.fase === 'grabando' ||
    e.fase === 'pausada' ||
    e.fase === 'finalizando'
  );
}

/**
 * La fuente que sigue elegida tras actualizar la lista (por id), o la primera pantalla si ya no está,
 * o nada si la lista quedó vacía. Una pantalla o ventana que desaparece nunca se graba «por defecto».
 */
export function fuenteVigente(
  lista: readonly FuenteGrabable[],
  tipo: FuenteGrabable['tipo'],
  idElegido: string | null,
): string | null {
  const delTipo = lista.filter((f) => f.tipo === tipo);
  if (idElegido !== null && delTipo.some((f) => f.id === idElegido)) return idElegido;
  return tipo === 'pantalla' ? (delTipo[0]?.id ?? null) : null;
}
