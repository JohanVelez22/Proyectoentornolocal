import { access, lstat, open, readdir, realpath, stat, type FileHandle } from 'node:fs/promises';
import type { Stats } from 'node:fs';
import path from 'node:path';
import type { DetectorSensible } from '../herramientas/archivoSensible';
import { rutaDentroDe } from '../plataforma/sistema';
import { segmentosDeRuta } from '../rutas/nombreDeRuta';
import {
  esBinarioGrande,
  esCarpetaProhibida,
  firmaCoincide,
  MARCAS_PERFIL_NAVEGADOR,
  nombreSeguro,
  tramosDePerfilNavegador,
  type EntradaListado,
} from './contenido';

/**
 * Lo que se ve de una carpeta o un archivo compartido (D52), común al enlace HTTP (`servidor.ts`) y
 * al FTP de la red local (`ftpLocal.ts`, ronda usuario): qué ruta pedida existe y se puede abrir,
 * qué sale en un listado y qué archivo se puede leer. Nunca `.git`, `.ssh`, AppData, perfiles de
 * navegador, archivos con nombre o contenido de secreto, con más de un enlace duro ni datos reales de
 * un sitio; nada que por `realpath` salga de la raíz.
 */

/** Se analiza entero el contenido de un archivo hasta este tamaño; de ahí en adelante, el inicio. */
export const MAX_ANALISIS_BYTES = 8 * 1024 * 1024;
const ANALISIS_INICIO_BYTES = 1024 * 1024;
/** En un listado, solo se analiza el contenido de los archivos pequeños (el resto, por nombre). */
const MAX_ANALISIS_LISTADO = 256 * 1024;
export const MAX_ENTRADAS_LISTADO = 1000;

/** ¿Es una carpeta de perfil de navegador (Firefox o Chromium), aunque sea una copia suelta? */
export async function esPerfilNavegador(dir: string): Promise<boolean> {
  for (const grupo of MARCAS_PERFIL_NAVEGADOR) {
    const hay = await Promise.all(
      grupo.map((n) =>
        access(path.join(dir, n)).then(
          () => true,
          () => false,
        ),
      ),
    );
    if (hay.every(Boolean)) return true;
  }
  return false;
}

/** Los primeros bytes de un archivo (para comprobar su firma). */
export async function primerosBytes(fh: FileHandle, n = 16): Promise<Buffer> {
  const b = Buffer.alloc(n);
  const { bytesRead } = await fh.read(b, 0, n, 0);
  return b.subarray(0, bytesRead);
}

/** ¿Es de verdad un medio o un paquete? Lista blanca de extensión y firma del archivo. */
async function medioDeVerdad(ruta: string, nombre: string): Promise<boolean> {
  if (!esBinarioGrande(nombre)) return false;
  const fh = await open(ruta, 'r').catch(() => null);
  if (!fh) return false;
  try {
    return firmaCoincide(nombre, await primerosBytes(fh));
  } finally {
    await fh.close().catch(() => undefined);
  }
}

export type Destino =
  | { tipo: 'carpeta'; real: string; relativa: string[] }
  | { tipo: 'archivo'; real: string; relativa: string[] };

export interface ArchivoAbierto {
  fh: FileHandle;
  info: Stats;
  /** Nombre REAL del archivo (no el corto 8.3 que se pidiera). */
  nombre: string;
}

export interface VistaCompartida {
  /** Lo pedido ya resuelto con `realpath`, o null si no existe, sale de la raíz o está prohibido. */
  resolver(tramos: string[]): Promise<Destino | null>;
  listar(d: { real: string }): Promise<{ entradas: EntradaListado[]; hayMas: boolean }>;
  /**
   * Abre un archivo ya resuelto y lo revisa con ese mismo descriptor (enlaces duros, nombre y
   * contenido de secreto, tamaño revisable o medio de verdad). null si no se sirve; si no, quien
   * llama cierra `fh` (o lo pasa a un stream que lo cierre).
   */
  abrirArchivo(destino: Destino, tramos: string[]): Promise<ArchivoAbierto | null>;
  /** Solo por la ruta (sin abrir el archivo): ¿la veta el detector de lo sensible? */
  vetadoPorRuta(destino: Destino, tramos: string[], nlink: number): boolean;
}

/** `raiz`: la carpeta o el archivo compartido, ya canónico (`realpath`). */
export function crearVista(o: {
  raiz: string;
  tipo: 'carpeta' | 'archivo';
  detector: DetectorSensible;
}): VistaCompartida {
  const raiz = o.raiz;
  const esArchivo = o.tipo === 'archivo';
  const nombreArchivo = esArchivo ? path.basename(raiz) : '';

  /** Lo pedido ya resuelto con `realpath`, o null si no existe, sale de la raíz o está prohibido. */
  async function resolver(tramos: string[]): Promise<Destino | null> {
    if (esArchivo) {
      if (tramos.length === 0) return { tipo: 'carpeta', real: path.dirname(raiz), relativa: [] };
      if (tramos.length === 1 && tramos[0]!.toLowerCase() === nombreArchivo.toLowerCase()) {
        return { tipo: 'archivo', real: raiz, relativa: tramos };
      }
      return null;
    }
    if (tramos.some(esCarpetaProhibida) || tramosDePerfilNavegador(tramos)) return null;
    const abs = path.join(raiz, ...tramos);
    let real: string;
    try {
      real = await realpath(abs);
    } catch {
      return null;
    }
    if (!rutaDentroDe(raiz, real)) return null;
    const rel = segmentosDeRuta(path.relative(raiz, real));
    if (rel.some(esCarpetaProhibida) || tramosDePerfilNavegador(rel)) return null;
    let info;
    try {
      info = await stat(real);
    } catch {
      return null;
    }
    if (!info.isDirectory() && !info.isFile()) return null;
    // Nada que esté dentro de una copia de un perfil de navegador (ni ella misma), a ningún nivel.
    for (
      let d = info.isDirectory() ? real : path.dirname(real);
      rutaDentroDe(raiz, d);
      d = path.dirname(d)
    ) {
      if (await esPerfilNavegador(d)) return null;
      if (path.dirname(d) === d) break;
    }
    if (info.isDirectory()) {
      // Una carpeta de un sitio con datos reales (o con nombre de secreto) tampoco se abre.
      if (o.detector.porRuta(real, 0)) return null;
      return { tipo: 'carpeta', real, relativa: tramos };
    }
    return { tipo: 'archivo', real, relativa: tramos };
  }

  async function listar(d: {
    real: string;
  }): Promise<{ entradas: EntradaListado[]; hayMas: boolean }> {
    if (esArchivo) {
      const info = await stat(raiz).catch(() => null);
      return {
        entradas: info ? [{ nombre: nombreArchivo, carpeta: false, bytes: info.size }] : [],
        hayMas: false,
      };
    }
    const nombres = await readdir(d.real).catch(() => [] as string[]);
    const entradas: EntradaListado[] = [];
    let hayMas = false;
    for (const nombre of nombres) {
      if (!nombreSeguro(nombre) || esCarpetaProhibida(nombre)) continue;
      const abs = path.join(d.real, nombre);
      let real: string;
      try {
        real = await realpath(abs);
      } catch {
        continue;
      }
      if (!rutaDentroDe(raiz, real)) continue;
      const relReal = segmentosDeRuta(path.relative(raiz, real));
      if (relReal.some(esCarpetaProhibida) || tramosDePerfilNavegador(relReal)) continue;
      const info = await lstat(real).catch(() => null);
      if (!info) continue;
      if (info.isDirectory()) {
        if (o.detector.porRuta(abs, 0) || o.detector.porRuta(real, 0)) continue;
        if (await esPerfilNavegador(real)) continue;
        entradas.push({ nombre, carpeta: true, bytes: null });
      } else if (info.isFile()) {
        if (o.detector.porRuta(abs, info.nlink) || o.detector.porRuta(real, info.nlink)) continue;
        if (info.size <= MAX_ANALISIS_LISTADO && info.size > 0) {
          const fh = await open(real, 'r').catch(() => null);
          if (!fh) continue;
          try {
            const b = Buffer.alloc(info.size);
            const { bytesRead } = await fh.read(b, 0, info.size, 0);
            if (o.detector.porContenido(b.subarray(0, bytesRead))) continue;
          } finally {
            await fh.close().catch(() => undefined);
          }
        }
        entradas.push({
          nombre,
          carpeta: false,
          bytes: info.size,
          ...(info.size > MAX_ANALISIS_BYTES && !(await medioDeVerdad(real, nombre))
            ? { grande: true }
            : {}),
        });
      }
      if (entradas.length >= MAX_ENTRADAS_LISTADO) {
        hayMas = true;
        break;
      }
    }
    entradas.sort(
      (a, b) =>
        Number(b.carpeta) - Number(a.carpeta) ||
        a.nombre.localeCompare(b.nombre, 'en', { numeric: true }),
    );
    return { entradas, hayMas };
  }

  async function abrirArchivo(destino: Destino, tramos: string[]): Promise<ArchivoAbierto | null> {
    if (destino.tipo !== 'archivo') return null;
    const abs = path.join(raiz, ...(esArchivo ? [] : tramos));
    const fh = await open(destino.real, 'r');
    try {
      const info = await fh.stat();
      if (!info.isFile()) return cerrarYNulo(fh);
      if (o.detector.porRuta(destino.real, info.nlink) || o.detector.porRuta(abs, info.nlink)) {
        return cerrarYNulo(fh);
      }
      const nombre = path.basename(destino.real);
      // Lo que pasa del tamaño revisable solo se sirve si es un medio o un paquete DE VERDAD:
      // la extensión de la lista blanca y la firma del archivo tienen que coincidir.
      if (
        info.size > MAX_ANALISIS_BYTES &&
        !(esBinarioGrande(nombre) && firmaCoincide(nombre, await primerosBytes(fh)))
      ) {
        return cerrarYNulo(fh);
      }
      const leer = Math.min(
        info.size,
        info.size <= MAX_ANALISIS_BYTES ? info.size : ANALISIS_INICIO_BYTES,
      );
      if (leer > 0) {
        const b = Buffer.alloc(leer);
        const { bytesRead } = await fh.read(b, 0, leer, 0);
        if (o.detector.porContenido(b.subarray(0, bytesRead))) return cerrarYNulo(fh);
      }
      return { fh, info, nombre };
    } catch (e) {
      await fh.close().catch(() => undefined);
      throw e;
    }
  }

  function vetadoPorRuta(destino: Destino, tramos: string[], nlink: number): boolean {
    const abs = path.join(raiz, ...(esArchivo ? [] : tramos));
    return o.detector.porRuta(destino.real, nlink) || o.detector.porRuta(abs, nlink);
  }

  return { resolver, listar, abrirArchivo, vetadoPorRuta };
}

async function cerrarYNulo(fh: FileHandle): Promise<null> {
  await fh.close().catch(() => undefined);
  return null;
}
