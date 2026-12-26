/**
 * Archivos locales (ronda 1.0.2): el panel izquierdo del gestor de dos paneles. Navega el disco
 * del usuario (unidades y carpetas), con los mismos datos que el panel remoto (SFTP) para que una
 * sola rejilla sirva a ambos. El borrado va SIEMPRE a la papelera (nunca borrado duro), y las
 * unidades y la papelera salen de la capa Plataforma (en pruebas, de la plataforma falsa).
 *
 * Seguridad: es el explorador de archivos del propio usuario, así que la lectura es amplia a
 * propósito; lo que se acota es la FORMA de las rutas y los nombres (sin saltos de línea ni
 * caracteres de control, sin separadores en los nombres nuevos) y el borrado, que exige confirmación
 * y usa la papelera. Ninguna ruta llega como texto libre a un comando: solo a `node:fs`.
 */
import type { Dirent } from 'node:fs';
import { lstat, mkdir, readdir, rename, stat } from 'node:fs/promises';
import * as path from 'node:path';

import { ErrorWolf } from '../errores';
import type { UnidadDisco } from '../plataforma/tipos';

/** Una entrada de una carpeta, con la misma forma que `EntradaRemota` del panel SFTP. */
export interface EntradaLocal {
  nombre: string;
  carpeta: boolean;
  enlace: boolean;
  bytes: number | null;
  modificado: number | null;
}

/** El contenido de una carpeta local, con la misma forma que `CarpetaRemota`. */
export interface CarpetaLocal {
  /** Ruta absoluta y canónica de la carpeta mostrada. */
  ruta: string;
  /** Carpeta superior, o `null` si ya es la raíz de una unidad (la ventana ofrece ver unidades). */
  superior: string | null;
  entradas: EntradaLocal[];
  /** `true` si la carpeta tenía más entradas que el tope y la lista se cortó. */
  recortada: boolean;
}

/** Tope de entradas de un nivel: una carpeta con más se corta y se avisa. */
export const TOPE_ENTRADAS_LOCAL = 5000;

export interface DepsArchivosLocales {
  /** Unidades del equipo (letras en Windows), de la capa Plataforma. */
  unidadesLocales(): Promise<UnidadDisco[]>;
  /** Envía una ruta a la papelera del sistema; `false` si no se pudo. */
  aPapelera(ruta: string): Promise<boolean>;
  /** Carpeta inicial (la del usuario) cuando no se pide ninguna. */
  inicio(): string;
}

// eslint-disable-next-line no-control-regex -- se rechazan justamente los caracteres de control.
const CONTROL = /[\u0000-\u001f\u007f]/;
const NOMBRE_ILEGAL = /[/\\:*?"<>|]/;
/**
 * Nombres de dispositivo reservados de Windows (con o sin extensión, sin distinguir mayúsculas):
 * `nul`, `nul.txt`, `COM1`… no son archivos y abrirlos confunde o cuelga. Se rechazan como nombre.
 */
const NOMBRE_RESERVADO = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/** Un nombre nuevo válido: sin separadores de ruta ni caracteres ilegales de Windows. */
export function nombreLocalValido(v: unknown): v is string {
  return (
    typeof v === 'string' &&
    v.trim() !== '' &&
    v.length <= 255 &&
    v !== '.' &&
    v !== '..' &&
    !CONTROL.test(v) &&
    !NOMBRE_ILEGAL.test(v) &&
    !NOMBRE_RESERVADO.test(v) &&
    // Ni punto ni espacio al final: Windows los recorta y confunde.
    !/[. ]$/.test(v)
  );
}

/**
 * Una ruta válida para navegar: absoluta, acotada y sin caracteres de control. Se rechazan las
 * rutas de red (UNC, `\\servidor\recurso`) y de dispositivo (`\\?\`, `\\.\`): aunque
 * `path.isAbsolute` las dé por absolutas, abrir `\\atacante\x` desde el panel local haría que
 * Windows mandara el hash NTLM del usuario a ese servidor. Los recursos de red van por el panel SMB.
 */
export function rutaLocalValida(v: unknown): v is string {
  return (
    typeof v === 'string' &&
    v !== '' &&
    v.length <= 4096 &&
    !CONTROL.test(v) &&
    !/^[\\/]{2}/.test(v) &&
    path.isAbsolute(v)
  );
}

function exigirRuta(v: unknown): string {
  if (!rutaLocalValida(v)) throw new ErrorWolf('archivos.ruta_invalida', 'Esa ruta no vale.', {});
  return path.normalize(v);
}

function exigirNombre(v: unknown): string {
  if (!nombreLocalValido(v))
    throw new ErrorWolf('archivos.nombre_invalido', 'Ese nombre no vale.', {});
  return v;
}

/** Traduce un error de `node:fs` a uno con texto claro para la ventana. */
function errorFs(e: unknown): Error {
  const c = (e as { code?: string } | null)?.code;
  if (c === 'ENOENT') return new ErrorWolf('archivos.no_existe', 'Eso ya no está aquí.');
  if (c === 'EACCES' || c === 'EPERM')
    return new ErrorWolf('archivos.sin_permiso', 'No tiene permiso para eso.');
  if (c === 'ENOTDIR') return new ErrorWolf('archivos.no_carpeta', 'Eso no es una carpeta.');
  if (c === 'ENOSPC') return new ErrorWolf('archivos.disco_lleno', 'No queda espacio en el disco.');
  if (e instanceof ErrorWolf) return e;
  return new ErrorWolf('archivos.fallo', 'No se pudo completar la operación.');
}

async function existe(ruta: string): Promise<boolean> {
  try {
    await lstat(ruta);
    return true;
  } catch {
    return false;
  }
}

export class ServicioArchivosLocales {
  constructor(private readonly deps: DepsArchivosLocales) {}

  /** Unidades del equipo (para la vista de unidades del panel). */
  async unidades(): Promise<UnidadDisco[]> {
    return this.deps.unidadesLocales();
  }

  /** Lista una carpeta (o la del usuario si no se pide ninguna). Carpetas primero, con tope. */
  async listar(ruta: unknown): Promise<CarpetaLocal> {
    const pedida = ruta === null || ruta === undefined ? this.deps.inicio() : exigirRuta(ruta);
    let real: string;
    try {
      const st = await stat(pedida);
      if (!st.isDirectory()) throw new ErrorWolf('archivos.no_carpeta', 'Eso no es una carpeta.');
      real = path.resolve(pedida);
    } catch (e) {
      throw errorFs(e);
    }

    let crudas: Dirent[];
    try {
      crudas = await readdir(real, { withFileTypes: true });
    } catch (e) {
      throw errorFs(e);
    }
    const recortada = crudas.length > TOPE_ENTRADAS_LOCAL;
    const entradas = await Promise.all(
      crudas.slice(0, TOPE_ENTRADAS_LOCAL).map((d) => this.describir(real, d.name)),
    );
    entradas.sort(
      (a, b) =>
        Number(b.carpeta) - Number(a.carpeta) ||
        a.nombre.localeCompare(b.nombre, undefined, { numeric: true, sensitivity: 'base' }),
    );
    const sup = path.dirname(real);
    return { ruta: real, superior: sup === real ? null : sup, entradas, recortada };
  }

  private async describir(carpeta: string, nombre: string): Promise<EntradaLocal> {
    const completa = path.join(carpeta, nombre);
    let info;
    try {
      info = await lstat(completa);
    } catch {
      // Entrada ilegible (p. ej. permiso denegado): se muestra como archivo vacío, nunca rompe la lista.
      return { nombre, carpeta: false, enlace: false, bytes: null, modificado: null };
    }
    const enlace = info.isSymbolicLink();
    let carpetaFlag = info.isDirectory();
    if (enlace) {
      // Un enlace a una carpeta se puede abrir como carpeta; uno roto queda como archivo.
      try {
        carpetaFlag = (await stat(completa)).isDirectory();
      } catch {
        carpetaFlag = false;
      }
    }
    return {
      nombre,
      carpeta: carpetaFlag,
      enlace,
      bytes: carpetaFlag ? null : info.size,
      modificado: info.mtimeMs ? Math.round(info.mtimeMs) : null,
    };
  }

  /** Crea una carpeta nueva dentro de otra. Falla si ya hay algo con ese nombre. */
  async crearCarpeta(carpeta: unknown, nombre: unknown): Promise<void> {
    const base = exigirRuta(carpeta);
    const nom = exigirNombre(nombre);
    const destino = path.join(base, nom);
    if (await existe(destino))
      throw new ErrorWolf('archivos.ya_existe', 'Ya hay algo con ese nombre.', { nombre: nom });
    try {
      await mkdir(destino);
    } catch (e) {
      throw errorFs(e);
    }
  }

  /** Renombra un archivo o carpeta dentro de su misma carpeta. */
  async renombrar(ruta: unknown, nombre: unknown): Promise<void> {
    const origen = exigirRuta(ruta);
    const nom = exigirNombre(nombre);
    const destino = path.join(path.dirname(origen), nom);
    if (destino === origen) return;
    // Cambiar solo las mayúsculas (`a.txt`→`A.txt`) es la MISMA entrada en Windows: no es un
    // choque, así que no se comprueba `existe()` (diría que ya existe) y se deja pasar el renombre.
    const soloMayusculas = destino.toLowerCase() === origen.toLowerCase();
    if (!soloMayusculas && (await existe(destino)))
      throw new ErrorWolf('archivos.ya_existe', 'Ya hay algo con ese nombre.', { nombre: nom });
    try {
      await rename(origen, destino);
    } catch (e) {
      throw errorFs(e);
    }
  }

  /**
   * Envía a la papelera del sistema (nunca borrado duro). Exige confirmación explícita de la ventana.
   */
  async borrar(ruta: unknown, confirmado: unknown): Promise<void> {
    if (confirmado !== true)
      throw new ErrorWolf('archivos.sin_confirmar', 'Falta confirmar el borrado.');
    const r = exigirRuta(ruta);
    if (!(await existe(r))) throw new ErrorWolf('archivos.no_existe', 'Eso ya no está aquí.');
    const ok = await this.deps.aPapelera(r);
    if (!ok) throw new ErrorWolf('archivos.no_borrado', 'No se pudo enviar a la papelera.');
  }
}
