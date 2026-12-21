import { rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { codificarOggOpus, pcmDeWav } from '../voz/oggOpus';
import { leerCabeceraWav } from './audioWav';
import { abrirNuevo } from './salidaNueva';

/**
 * Guarda lo que producen las herramientas de voz (G2d) en un archivo NUEVO: el texto de una imagen
 * o de una transcripción (`.txt`), los subtítulos (`.srt`) o el audio de una voz (`.wav`, o `.ogg` con Opus: llega como WAV y se comprime aquí). El
 * destino sale de «Guardar como» (el proceso principal ya lo validó); aquí se exige la extensión
 * que corresponde al tipo, un tamaño acotado y, para el audio, un WAV de verdad. Nunca pisa un
 * archivo: si existe, usa `nombre (1).ext`.
 */
export type TipoSalidaLocal = 'txt' | 'srt' | 'wav' | 'ogg';

export const MAX_TEXTO_SALIDA = 10 * 1024 * 1024;
export const MAX_WAV_SALIDA = 120 * 1024 * 1024;
/** Lo más largo que se pasa a OGG. */
const MAX_MINUTOS_OGG = 30;

const invalido = (): ErrorWolf =>
  new ErrorWolf('herramientas.salida_invalida', 'Eso no se puede guardar con ese tipo de archivo.');

export async function guardarSalidaLocal(
  destino: string,
  datos: unknown,
  tipo: unknown,
): Promise<{ archivo: string; bytes: number }> {
  if (tipo !== 'txt' && tipo !== 'srt' && tipo !== 'wav' && tipo !== 'ogg') throw invalido();
  if (typeof destino !== 'string' || path.extname(destino).toLowerCase() !== `.${tipo}`) {
    throw invalido();
  }
  let bytes: Buffer;
  if (tipo === 'wav' || tipo === 'ogg') {
    if (
      !(datos instanceof Uint8Array) ||
      datos.byteLength > MAX_WAV_SALIDA ||
      leerCabeceraWav(datos) === null
    ) {
      throw invalido();
    }
    if (tipo === 'ogg') {
      const audio = pcmDeWav(datos);
      // Más de 30 minutos no es una nota de voz: codificarlo ocuparía la app durante mucho rato.
      if (!audio || audio.pcm.length / audio.hz > MAX_MINUTOS_OGG * 60) throw invalido();
      const { ogg } = await codificarOggOpus(audio.pcm, audio.hz, { calidad: 'alta' });
      bytes = Buffer.from(ogg);
    } else bytes = Buffer.from(datos);
  } else {
    if (typeof datos !== 'string' || datos.length > MAX_TEXTO_SALIDA) throw invalido();
    // Un NUL en un texto no es texto; se quita en vez de guardarlo.
    bytes = Buffer.from(datos.replaceAll('\0', ''), 'utf8');
  }
  const { ruta, handle } = await abrirNuevo(destino);
  try {
    await handle.writeFile(bytes);
    await handle.close();
  } catch (e) {
    await handle.close().catch(() => undefined);
    await rm(ruta, { force: true }).catch(() => undefined);
    throw e;
  }
  return { archivo: ruta, bytes: bytes.byteLength };
}
