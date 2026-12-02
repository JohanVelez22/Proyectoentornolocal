import { GIFEncoder, applyPalette, quantize } from 'gifenc';

/**
 * Codificador GIF de la vista previa (ronda usuario) sobre `gifenc` (MIT, 1.0.3): cada cuadro se
 * reduce a su propia paleta de 256 colores (tabla local) y se comprime con LZW. Puro: no toca el
 * DOM; lo usa el worker (`gif.worker.ts`) para no bloquear la ventana, y las pruebas en Node.
 */
export class CodificadorGif {
  private readonly gif = GIFEncoder();
  private cuadros = 0;

  constructor(
    private readonly ancho: number,
    private readonly alto: number,
    private readonly retardoMs: number,
  ) {
    if (!Number.isInteger(ancho) || !Number.isInteger(alto) || ancho < 1 || alto < 1) {
      throw new Error('gif: tamano');
    }
  }

  /** Añade un cuadro RGBA de `ancho × alto` píxeles. */
  agregar(rgba: Uint8Array | Uint8ClampedArray): void {
    if (rgba.length !== this.ancho * this.alto * 4) throw new Error('gif: cuadro');
    const paleta = quantize(rgba, 256);
    const indices = applyPalette(rgba, paleta);
    // `repeat: 0` (solo en el primero): el GIF se repite sin fin, como se espera de un GIF corto.
    this.gif.writeFrame(indices, this.ancho, this.alto, {
      palette: paleta,
      delay: this.retardoMs,
      ...(this.cuadros === 0 ? { repeat: 0 } : {}),
    });
    this.cuadros++;
  }

  get total(): number {
    return this.cuadros;
  }

  /** Cierra el archivo y devuelve sus bytes (GIF89a … 0x3B). */
  terminar(): Uint8Array {
    if (this.cuadros === 0) throw new Error('GIF sin cuadros');
    this.gif.finish();
    return this.gif.bytes();
  }
}

/** Mensajes entre la vista previa y el worker del GIF. */
export type PedidoGif =
  | { tipo: 'inicio'; ancho: number; alto: number; retardoMs: number }
  | { tipo: 'cuadro'; rgba: ArrayBuffer }
  | { tipo: 'fin' };
export type RespuestaGif =
  { tipo: 'cuadro'; total: number } | { tipo: 'listo'; bytes: Uint8Array } | { tipo: 'error' };

/** La lógica del worker, separada para probarla sin un worker real. */
export function crearAtencionGif(responder: (r: RespuestaGif) => void): (p: PedidoGif) => void {
  let cod: CodificadorGif | null = null;
  return (p) => {
    try {
      if (p.tipo === 'inicio') {
        cod = new CodificadorGif(p.ancho, p.alto, p.retardoMs);
      } else if (p.tipo === 'cuadro') {
        if (!cod) throw new Error('sin inicio');
        cod.agregar(new Uint8Array(p.rgba));
        responder({ tipo: 'cuadro', total: cod.total });
      } else {
        if (!cod) throw new Error('sin inicio');
        const bytes = cod.terminar();
        cod = null;
        responder({ tipo: 'listo', bytes });
      }
    } catch {
      cod = null;
      responder({ tipo: 'error' });
    }
  };
}
