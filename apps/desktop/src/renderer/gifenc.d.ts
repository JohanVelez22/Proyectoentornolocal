/** `gifenc` (MIT) no trae tipos; solo se usa a través de `grabadora/gif.ts`. */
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
    opciones?: { format?: 'rgb565' | 'rgb444' | 'rgba4444' },
  ): Paleta;
  export function applyPalette(
    rgba: Uint8Array | Uint8ClampedArray,
    paleta: Paleta,
    formato?: 'rgb565' | 'rgb444' | 'rgba4444',
  ): Uint8Array;
}
