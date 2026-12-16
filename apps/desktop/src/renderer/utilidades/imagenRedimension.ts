import type { ModoRedimension } from '@pel/core';
import { abrirBitmapVerificado, MIME_IMAGEN } from './imagenCanvas';

/**
 * Redimensionar imágenes con Lanczos (IMG). El remuestreo lo hace `pica` (MIT) en modo `js`: sin
 * workers ni WASM, que la política de seguridad de la ventana no admite. El tamaño de salida lo
 * calcula el núcleo (`tamanoRedimensionado`), que también comprueba los topes; aquí solo se
 * decodifica, se remuestrea y se codifica. Nada sale del equipo y el original nunca se escribe.
 */
export type FormatoSalida = 'png' | 'jpeg' | 'webp';

/** Formato de salida según el original: lo que no admite el guardado (gif, bmp, ico) sale en PNG. */
export function formatoDeSalida(tipo: string): FormatoSalida {
  return tipo === 'jpeg' || tipo === 'webp' ? tipo : 'png';
}

/** Sufijo por defecto de la copia redimensionada. */
export const SUFIJO_REDIMENSIONADA = '-redim';

type Lienzo = OffscreenCanvas;
export type Remuestrear = (origen: ImageBitmap, ancho: number, alto: number) => Promise<Lienzo>;

let picaInstancia: { resize: (a: ImageBitmap, b: Lienzo) => Promise<Lienzo> } | null = null;

/** Lanczos3 con `pica`; se carga la primera vez que hace falta (no pesa en el arranque). */
export const remuestrearLanczos: Remuestrear = async (origen, ancho, alto) => {
  if (!picaInstancia) {
    const { Pica } = await import('pica');
    const motor = new Pica({ features: ['js'] });
    picaInstancia = {
      resize: (a, b) => motor.resize(a, b, { filter: 'lanczos3' }) as Promise<Lienzo>,
    };
  }
  return picaInstancia.resize(origen, new OffscreenCanvas(ancho, alto));
};

/** Codifica el lienzo; JPEG no tiene transparencia, así que va sobre blanco. */
export async function lienzoABytes(lienzo: Lienzo, formato: FormatoSalida): Promise<Uint8Array> {
  let fuente = lienzo;
  if (formato === 'jpeg') {
    fuente = new OffscreenCanvas(lienzo.width, lienzo.height);
    const ctx = fuente.getContext('2d');
    if (!ctx) throw new Error('canvas unavailable');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.drawImage(lienzo, 0, 0);
  }
  const tipo = MIME_IMAGEN[formato]!;
  const blob = await fuente.convertToBlob(
    formato === 'png' ? { type: tipo } : { type: tipo, quality: 0.92 },
  );
  if (blob.type !== tipo) throw new Error('format unavailable');
  return new Uint8Array(await blob.arrayBuffer());
}

/** Lo que el lote necesita del núcleo (la parte de `api().herramientas` que usa). */
export interface ApiRedimension {
  leerImagen(ruta: string): Promise<{
    nombre: string;
    tipo: string;
    ancho: number;
    alto: number;
    bytes: Uint8Array;
  }>;
  tamanoRedimensionado(
    origen: { ancho: number; alto: number },
    modo: ModoRedimension,
  ): Promise<{ ancho: number; alto: number }>;
  guardarImagenJunto(
    origen: string,
    sufijo: string,
    datos: Uint8Array,
  ): Promise<{ archivo: string; bytes: number }>;
}

export interface Dependencias {
  api: ApiRedimension;
  decodificar?: typeof abrirBitmapVerificado;
  remuestrear?: Remuestrear;
  codificar?: typeof lienzoABytes;
}

export interface CopiaRedimensionada {
  ruta: string;
  archivo: string;
  ancho: number;
  alto: number;
  bytes: number;
}

/**
 * Una imagen del disco: la lee (el núcleo rechaza lo enorme sin decodificar), calcula el tamaño,
 * remuestrea y guarda una COPIA junto al original con el sufijo. Solo llama a
 * `guardarImagenJunto`, que nunca pisa nada: el original no se puede sobrescribir por aquí.
 */
export async function redimensionarArchivo(
  ruta: string,
  modo: ModoRedimension,
  sufijo: string,
  d: Dependencias,
): Promise<CopiaRedimensionada> {
  const leida = await d.api.leerImagen(ruta);
  const destino = await d.api.tamanoRedimensionado({ ancho: leida.ancho, alto: leida.alto }, modo);
  const bitmap = await (d.decodificar ?? abrirBitmapVerificado)(leida.bytes, leida.tipo, leida);
  try {
    const lienzo = await (d.remuestrear ?? remuestrearLanczos)(bitmap, destino.ancho, destino.alto);
    const bytes = await (d.codificar ?? lienzoABytes)(lienzo, formatoDeSalida(leida.tipo));
    const g = await d.api.guardarImagenJunto(ruta, sufijo, bytes);
    return { ruta, archivo: g.archivo, ancho: destino.ancho, alto: destino.alto, bytes: g.bytes };
  } finally {
    bitmap.close();
  }
}

export interface ResultadoLote<T = CopiaRedimensionada> {
  ruta: string;
  copia?: T;
  error?: unknown;
}

/**
 * Procesa las rutas una a una (nunca en paralelo: cada decodificación puede pesar cientos de MB).
 * El fallo de una no detiene las demás; `senal` corta el lote entre una imagen y la siguiente.
 */
export async function procesarLote<T = CopiaRedimensionada>(
  rutas: string[],
  una: (ruta: string) => Promise<T>,
  opciones: { alProgreso?: (hechas: number, total: number) => void; senal?: AbortSignal } = {},
): Promise<ResultadoLote<T>[]> {
  const res: ResultadoLote<T>[] = [];
  for (const ruta of rutas) {
    if (opciones.senal?.aborted) break;
    try {
      res.push({ ruta, copia: await una(ruta) });
    } catch (error) {
      res.push({ ruta, error });
    }
    opciones.alProgreso?.(res.length, rutas.length);
  }
  return res;
}
