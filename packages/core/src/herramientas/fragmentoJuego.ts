import { open, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { EXTENSION_JUEGO, LIMITES_JUEGO, esLenguajeJuego, type LenguajeJuego } from './areaJuego';
import { abrirNuevo } from './salidaNueva';

/**
 * Guardar y abrir fragmentos del «Área de juego de código» (G2e) como archivos sueltos (no hay
 * biblioteca de fragmentos). La ruta sale de un diálogo del sistema (el proceso principal ya la
 * validó). Guardar pone la extensión del lenguaje si falta y nunca pisa un archivo (si existe, `nombre (1).ext`); abrir solo lee texto de
 * un tamaño acotado.
 */

const invalido = (): ErrorWolf =>
  new ErrorWolf('herramientas.juego_archivo', 'Ese archivo no se puede guardar ni abrir aquí.');

/** Extensiones que se reconocen al abrir, con su lenguaje. */
const LENGUAJE_POR_EXTENSION: Record<string, LenguajeJuego> = {
  php: 'php',
  js: 'javascript',
  cjs: 'javascript',
  mjs: 'javascript',
  py: 'python',
  sql: 'sql',
  go: 'go',
  java: 'java',
  sh: 'bash',
  ts: 'typescript',
  mts: 'typescript',
  rb: 'ruby',
  dart: 'dart',
  rs: 'rust',
  zig: 'zig',
  cs: 'csharp',
};

export async function guardarFragmento(
  destino: string,
  codigo: unknown,
  lenguaje: unknown,
): Promise<{ archivo: string; bytes: number }> {
  if (
    !esLenguajeJuego(lenguaje) ||
    typeof destino !== 'string' ||
    typeof codigo !== 'string' ||
    codigo.includes('\0') ||
    Buffer.byteLength(codigo, 'utf8') > LIMITES_JUEGO.codigoMax
  ) {
    throw invalido();
  }
  const bytes = Buffer.from(codigo, 'utf8');
  // La extensión es la del lenguaje: si el diálogo no la añadió, se añade aquí.
  const ext = `.${EXTENSION_JUEGO[lenguaje]}`;
  const { ruta, handle } = await abrirNuevo(
    path.extname(destino).toLowerCase() === ext ? destino : `${destino}${ext}`,
  );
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

export interface FragmentoAbierto {
  codigo: string;
  /** El lenguaje que dice la extensión. */
  lenguaje: LenguajeJuego;
  nombre: string;
}

export async function abrirFragmento(ruta: string): Promise<FragmentoAbierto> {
  if (typeof ruta !== 'string') throw invalido();
  const lenguaje = LENGUAJE_POR_EXTENSION[path.extname(ruta).slice(1).toLowerCase()];
  if (lenguaje === undefined) throw invalido();
  let texto: string;
  const fh = await open(ruta, 'r').catch(() => null);
  if (fh === null) throw invalido();
  try {
    const buf = Buffer.alloc(LIMITES_JUEGO.codigoMax + 1);
    const { bytesRead } = await fh.read(buf, 0, buf.length, 0);
    if (bytesRead > LIMITES_JUEGO.codigoMax) throw invalido();
    const datos = buf.subarray(0, bytesRead);
    if (datos.includes(0)) throw invalido();
    texto = datos.toString('utf8');
  } finally {
    await fh.close().catch(() => undefined);
  }
  return {
    codigo: texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto,
    lenguaje,
    nombre: path.basename(ruta),
  };
}
