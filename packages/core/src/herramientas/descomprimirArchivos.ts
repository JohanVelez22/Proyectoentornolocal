import {
  extraerArchivo,
  listarArchivo,
  type ListaArchivo,
  type OpcionesExtraccion,
  type OpcionesLista,
  type ResultadoDescompresion,
} from './descomprimir';
import {
  esFormatoTar,
  extraerTar,
  formatoDeArchivo,
  listarTar,
  type DepsTar,
} from './descomprimirTar';

/**
 * Punto de entrada de «Descomprimir»: elige el motor por la extensión. ZIP lo abre el lector propio
 * (yauzl, con todas sus defensas); 7z, RAR y tar (.tar, .tar.gz, .tgz, .tar.bz2, .tar.xz) los abre
 * el `tar.exe` de Windows. Cualquier otra cosa sigue el camino del ZIP, que dice qué hace falta.
 */

/** Lista el contenido SIN extraer nada. */
export function listarArchivoComprimido(
  archivo: string,
  o: OpcionesLista = {},
  deps: DepsTar = {},
): Promise<ListaArchivo> {
  const formato = formatoDeArchivo(archivo);
  return esFormatoTar(formato) ? listarTar(archivo, formato, o, deps) : listarArchivo(archivo, o);
}

/** Extrae con las mismas garantías, sea cual sea el formato. */
export function extraerArchivoComprimido(
  o: OpcionesExtraccion,
  deps: DepsTar = {},
): Promise<ResultadoDescompresion> {
  const formato = formatoDeArchivo(o.archivo);
  return esFormatoTar(formato) ? extraerTar(o, formato, deps) : extraerArchivo(o);
}
