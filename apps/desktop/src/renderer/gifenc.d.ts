/** `gifenc` (MIT) no trae tipos; solo se usa a través de `utilidades/convertirImagen.ts`. */
declare module 'gifenc' {
  export type Paleta = number[][];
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
  export function GIFEncoder(opciones?: { auto?: boolean }): {
    writeFrame(
      indices: Uint8Array,
      ancho: number,
      alto: number,
      opciones?: { palette?: Paleta; transparent?: boolean; transparentIndex?: number },
    ): void;
    finish(): void;
    bytes(): Uint8Array;
  };
}
