import {
  quitarControles,
  type CodigoOcr,
} from '../../../../packages/core/src/herramientas/ocrTexto';

/**
 * Lectura de códigos QR y de barras de la imagen a texto con `zxing-wasm` (lector, MIT), en el
 * proceso aparte. Sin red: el WASM se le da en bytes (por omisión la biblioteca lo pediría a un
 * CDN). Lo que se lee es texto no confiable: se acota y se le quitan los caracteres de control.
 */

/** Lo que se usa de `zxing-wasm/reader`. */
export interface ModuloZxing {
  prepareZXingModule(o: {
    overrides: { wasmBinary: ArrayBuffer };
    fireImmediately?: false;
  }): unknown;
  readBarcodes(
    entrada: Uint8Array,
    opciones: Record<string, unknown>,
  ): Promise<{ format: string; text: string; isValid: boolean }[]>;
}

export const MAX_CODIGOS = 10;
export const MAX_TEXTO_CODIGO = 4000;

let preparado: ModuloZxing | null = null;

/** Texto de un código sin controles (salvo salto de línea y tabulador), acotado. */
export function limpiarTextoCodigo(t: string): string {
  return quitarControles(t.replace(/\r\n?/g, '\n')).slice(0, MAX_TEXTO_CODIGO);
}

export async function leerCodigos(
  z: ModuloZxing,
  wasm: Uint8Array,
  imagen: Uint8Array,
): Promise<CodigoOcr[]> {
  if (preparado !== z) {
    const copia = new Uint8Array(wasm.byteLength);
    copia.set(wasm);
    z.prepareZXingModule({ overrides: { wasmBinary: copia.buffer }, fireImmediately: false });
    preparado = z;
  }
  const r = await z.readBarcodes(imagen, {
    formats: [],
    tryHarder: true,
    tryRotate: true,
    tryInvert: true,
    maxNumberOfSymbols: MAX_CODIGOS,
  });
  const vistos = new Set<string>();
  const salida: CodigoOcr[] = [];
  for (const c of r) {
    if (!c.isValid) continue;
    const texto = limpiarTextoCodigo(c.text);
    const formato = String(c.format)
      .replace(/[^A-Za-z0-9-]/g, '')
      .slice(0, 30);
    if (texto === '' || vistos.has(formato + texto)) continue;
    vistos.add(formato + texto);
    salida.push({ formato, texto });
    if (salida.length >= MAX_CODIGOS) break;
  }
  return salida;
}
