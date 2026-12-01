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
