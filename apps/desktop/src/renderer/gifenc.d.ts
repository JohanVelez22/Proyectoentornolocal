/**
 * `gifenc` (MIT) no trae tipos. Se usa a través de `utilidades/convertirImagen.ts` (Imágenes ›
 * Convertir formato) y de `grabadora/gif.ts` (exportar la grabación a GIF).
 */
declare module 'gifenc' {
  export type Paleta = number[][];
  export interface OpcionesCuadro {
    palette?: Paleta;
    delay?: number;
    repeat?: number;
    transparent?: boolean;
    transparentIndex?: number;
    dispose?: number;
  }
  export interface CodificadorGifenc {
    writeFrame(indices: Uint8Array, ancho: number, alto: number, opciones?: OpcionesCuadro): void;
    finish(): void;
    bytes(): Uint8Array;
    bytesView(): Uint8Array;
    reset(): void;
  }
  export function GIFEncoder(opciones?: {
    initialCapacity?: number;
    auto?: boolean;
  }): CodificadorGifenc;
  export function quantize(
    rgba: Uint8Array | Uint8ClampedArray,
    maxColores: number,
    opciones?: { format?: 'rgb565' | 'rgb444' | 'rgba4444'; oneBitAlpha?: boolean | number },
  ): Paleta;
  export function applyPalette(
    rgba: Uint8Array | Uint8ClampedArray,
    paleta: Paleta,
    formato?: 'rgb565' | 'rgb444' | 'rgba4444',
  ): Uint8Array;
}
