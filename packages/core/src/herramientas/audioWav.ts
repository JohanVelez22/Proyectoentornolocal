/**
 * Cabecera RIFF/WAVE de 16 bits (la que escribe sherpa-onnx y la que arma la grabación del micrófono):
 * devuelve canales, frecuencia y duración, o null si no es un WAV válido de 44 bytes de cabecera.
 */
export interface CabeceraWav {
  canales: number;
  frecuenciaHz: number;
  segundos: number;
}

export function leerCabeceraWav(b: Uint8Array): CabeceraWav | null {
  if (b.byteLength < 44) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (o: number): string => String.fromCharCode(...b.subarray(o, o + 4));
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE' || tag(12) !== 'fmt ') return null;
  const canales = v.getUint16(22, true);
  const hz = v.getUint32(24, true);
  const bits = v.getUint16(34, true);
  if (v.getUint16(20, true) !== 1 || canales < 1 || canales > 2 || bits !== 16) return null;
  if (hz < 8000 || hz > 96_000) return null;
  return { canales, frecuenciaHz: hz, segundos: (b.byteLength - 44) / (hz * canales * 2) };
}

/** Arma un WAV de 16 bits (cabecera de 44 bytes) con muestras PCM s16le ya intercaladas. */
export function pcmAWav(pcm: Uint8Array, frecuenciaHz: number, canales = 1): Uint8Array {
  const datos = pcm.byteLength - (pcm.byteLength % (canales * 2));
  const b = new Uint8Array(44 + datos);
  const v = new DataView(b.buffer);
  const tag = (o: number, t: string): void => {
    for (let i = 0; i < 4; i++) b[o + i] = t.charCodeAt(i);
  };
  tag(0, 'RIFF');
  v.setUint32(4, 36 + datos, true);
  tag(8, 'WAVE');
  tag(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, canales, true);
  v.setUint32(24, frecuenciaHz, true);
  v.setUint32(28, frecuenciaHz * canales * 2, true);
  v.setUint16(32, canales * 2, true);
  v.setUint16(34, 16, true);
  tag(36, 'data');
  v.setUint32(40, datos, true);
  b.set(pcm.subarray(0, datos), 44);
  return b;
}

/**
 * Deja un WAV PCM de 16 bits en su forma canónica (cabecera de 44 bytes): las voces de Windows
 * escriben un `fmt ` de 18 bytes y algunos servicios mandan trozos de más o un `data` sin tamaño
 * (audio por partes). null si no es PCM de 16 bits o no trae `data`.
 */
export function wavCanonico(b: Uint8Array): Uint8Array | null {
  if (b.byteLength < 44) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (o: number): string => String.fromCharCode(...b.subarray(o, o + 4));
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null;
  let pos = 12;
  let formato: { canales: number; hz: number } | null = null;
  while (pos + 8 <= b.byteLength) {
    const id = tag(pos);
    const largo = v.getUint32(pos + 4, true);
    const inicio = pos + 8;
    if (id === 'fmt ') {
      if (largo < 16 || inicio + 16 > b.byteLength) return null;
      const canales = v.getUint16(inicio + 2, true);
      const hz = v.getUint32(inicio + 4, true);
      if (v.getUint16(inicio, true) !== 1 || v.getUint16(inicio + 14, true) !== 16) return null;
      if (canales < 1 || canales > 2 || hz < 8000 || hz > 96_000) return null;
      formato = { canales, hz };
    } else if (id === 'data') {
      if (!formato) return null;
      // Sin tamaño (0 o 0xFFFFFFFF) o mayor que lo recibido: hasta el final.
      const fin = largo === 0 || inicio + largo > b.byteLength ? b.byteLength : inicio + largo;
      return pcmAWav(b.subarray(inicio, fin), formato.hz, formato.canales);
    }
    pos = inicio + largo + (largo % 2);
  }
  return null;
}
