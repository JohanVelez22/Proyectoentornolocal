import { rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { abrirNuevo } from './salidaNueva';
import { POLITICA_VECTORIZADO, svgPermitido } from './svgSeguro';

/** Tope del texto de un SVG vectorizado (la ventana ya reduce la imagen antes de trazar). */
export const MAX_CARACTERES_SVG = 20 * 1024 * 1024;

const invalido = (): ErrorWolf =>
  new ErrorWolf('herramientas.svg_invalido', 'El SVG contiene elementos que no se pueden guardar.');

/**
 * Guarda un SVG vectorizado en un archivo NUEVO (`destino` sale de «Guardar como»; si existe, usa
 * `nombre (1)`). Lo que manda la ventana nunca se escribe sin pasar por la lista permitida por
 * atributo: es el proceso principal quien decide si el texto es seguro.
 */
export async function guardarSvg(
  destino: string,
  texto: unknown,
): Promise<{ archivo: string; bytes: number }> {
  if (path.extname(destino).toLowerCase() !== '.svg') throw invalido();
  if (typeof texto !== 'string' || texto.length === 0 || texto.length > MAX_CARACTERES_SVG) {
    throw invalido();
  }
  const limpio = texto.trim();
  if (!svgPermitido(limpio, POLITICA_VECTORIZADO)) throw invalido();
  const datos = Buffer.from(limpio, 'utf8');
  const { ruta, handle } = await abrirNuevo(destino);
  try {
    await handle.writeFile(datos);
    await handle.close();
  } catch (e) {
    await handle.close().catch(() => undefined);
    await rm(ruta, { force: true }).catch(() => undefined);
    throw e;
  }
  return { archivo: ruta, bytes: datos.byteLength };
}
