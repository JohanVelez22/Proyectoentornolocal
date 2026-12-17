import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  docxDeMarkdown,
  ErrorWolf,
  MAX_ARCHIVOS_CHAT,
  MAX_BYTES_ARCHIVOS_CHAT,
  MAX_CODIGO_GUARDAR,
  nombreArchivoChat,
  nombreArchivoLibre,
  tablasACsv,
} from '@pel/core';
import { FORMATOS_RESPUESTA_CHAT, type FormatoRespuestaChat } from '../shared/chatArchivos';

/**
 * Lo que el Chat guarda en el equipo (17-dic). La carpeta o el archivo los elige siempre la persona
 * en un cuadro del sistema; los nombres que propone el modelo pasan por `nombreArchivoChat` y aquí
 * se comprueba otra vez, ya sobre el disco, que nada queda fuera de esa carpeta. Nunca se pisa nada.
 */

const invalido = (campo: string): ErrorWolf =>
  new ErrorWolf('chat.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
const malNombre = (): ErrorWolf =>
  new ErrorWolf('chat.nombre_archivo', 'El nombre de un archivo no se puede usar.');

export interface ArchivoChat {
  nombre: string;
  contenido: string;
}

export function archivosGuardarChat(v: unknown): ArchivoChat[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_ARCHIVOS_CHAT)
    throw invalido('archivos');
  let bytes = 0;
  return v.map((x: unknown) => {
    const { nombre, contenido } = (x ?? {}) as Record<string, unknown>;
    if (typeof contenido !== 'string') throw invalido('contenido');
    bytes += Buffer.byteLength(contenido, 'utf8');
    if (bytes > MAX_BYTES_ARCHIVOS_CHAT) throw invalido('archivos');
    const limpio = nombreArchivoChat(nombre);
    if (!limpio) throw malNombre();
    return { nombre: limpio, contenido };
  });
}

/** Escribe los archivos dentro de `carpeta`; el que ya existe queda como estaba («index (2).html»). */
export async function escribirArchivosChat(
  carpeta: string,
  archivos: readonly ArchivoChat[],
): Promise<string[]> {
  const raiz = await realpath(carpeta);
  const guardados: string[] = [];
  for (const a of archivos) {
    // Carpeta a carpeta: una de dentro podría ser un enlace hacia otro sitio, y entonces se para
    // antes de crear nada al otro lado.
    let padre = raiz;
    for (const tramo of a.nombre.split('/').slice(0, -1)) {
      padre = path.join(padre, tramo);
      await mkdir(padre).catch((e: NodeJS.ErrnoException) => {
        if (e.code !== 'EEXIST') throw e;
      });
      const relativa = path.relative(raiz, await realpath(padre));
      if (relativa.startsWith('..') || path.isAbsolute(relativa)) throw malNombre();
    }
    const nombre = nombreArchivoLibre(a.nombre, (n) => existsSync(path.join(raiz, n)));
    // `wx`: si apareció mientras tanto, falla en vez de pisarlo.
    await writeFile(path.join(raiz, nombre), a.contenido, { encoding: 'utf8', flag: 'wx' });
    guardados.push(nombre);
  }
  return guardados;
}

export function respuestaGuardarChat(
  texto: unknown,
  formato: unknown,
  titulo: unknown,
): { texto: string; formato: FormatoRespuestaChat; nombre: string } {
  if (typeof texto !== 'string' || texto.trim() === '' || texto.length > MAX_CODIGO_GUARDAR)
    throw invalido('texto');
  if (!(FORMATOS_RESPUESTA_CHAT as readonly unknown[]).includes(formato)) throw invalido('formato');
  const nombre = (typeof titulo === 'string' ? titulo : '')
    .replace(/[^\p{L}\p{N}\p{M} _-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)
    .trim();
  return {
    texto,
    formato: formato as FormatoRespuestaChat,
    nombre: nombreArchivoChat(nombre) ?? 'chat',
  };
}

/** Los bytes del documento. PDF, web y Excel los hace el conversor, en una carpeta temporal propia. */
export async function documentoDeRespuesta(
  texto: string,
  formato: FormatoRespuestaChat,
  convertir: (
    origen: string,
    a: 'pdf' | 'html' | 'xlsx',
    destino: string,
  ) => Promise<{ destino: string }>,
): Promise<Buffer> {
  if (formato === 'md') return Buffer.from(texto, 'utf8');
  if (formato === 'docx') return docxDeMarkdown(texto);
  const csv = formato === 'xlsx' ? tablasACsv(texto) : null;
  if (formato === 'xlsx' && csv === null) throw invalido('formato');
  const tmp = await mkdtemp(path.join(tmpdir(), 'wolfcore-chat-'));
  try {
    const origen = path.join(tmp, csv === null ? 'respuesta.md' : 'tabla.csv');
    await writeFile(origen, csv ?? texto, 'utf8');
    const r = await convertir(origen, formato, path.join(tmp, `salida.${formato}`));
    return await readFile(r.destino);
  } finally {
    await rm(tmp, { recursive: true, force: true }).catch(() => undefined);
  }
}
