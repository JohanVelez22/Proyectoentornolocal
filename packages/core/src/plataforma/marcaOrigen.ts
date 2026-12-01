import { writeFile } from 'node:fs/promises';
import { sistemaActual } from './sistema';

/**
 * «Mark-of-the-Web» (G5a): marca un archivo como llegado de internet (zona 3) para que Windows,
 * SmartScreen y Office lo traten con la misma cautela que una descarga del navegador. En Windows se
 * escribe el flujo alternativo `archivo:Zone.Identifier`; en otros sistemas no hay equivalente y no
 * se hace nada. El contenido es fijo: ni la dirección del enlace ni su código secreto.
 *
 * Devuelve `true` si quedó marcado, `false` si no aplica; lanza si la escritura falla (p. ej. una
 * unidad FAT o de red sin flujos alternativos): quien llama decide qué hacer.
 */
export const CONTENIDO_ZONA = '[ZoneTransfer]\r\nZoneId=3\r\n';

export async function marcarZonaInternet(
  ruta: string,
  sistema: NodeJS.Platform = sistemaActual(),
): Promise<boolean> {
  if (sistema !== 'win32') return false;
  await writeFile(`${ruta}:Zone.Identifier`, CONTENIDO_ZONA, { encoding: 'utf8', flag: 'w' });
  return true;
}
