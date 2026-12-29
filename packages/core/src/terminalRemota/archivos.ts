/**
 * Archivos del servidor (SFTP) por la MISMA conexión SSH ya autenticada: no hay otra contraseña ni
 * otra huella que confirmar. Listar, bajar, subir, crear carpeta, cambiar nombre y borrar.
 *
 * Nada se pisa sin que la persona lo confirme, borrar una carpeta exige que esté vacía, y una
 * transferencia cancelada o cortada no deja un archivo a medias que parezca bueno.
 */
import { createReadStream } from 'node:fs';
import { rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { SFTPWrapper, Stats } from 'ssh2';
import { ErrorWolf } from '../errores';
import { abrirNuevo } from '../herramientas/salidaNueva';
import {
  LIMITES_TERMINAL,
  type CarpetaRemota,
  type EntradaRemota,
  type TransferenciaRemota,
} from './tipos';

/** Ruta absoluta del servidor, sin caracteres de control. */
export function rutaRemotaValida(v: unknown): v is string {
  return (
    typeof v === 'string' &&
    v.startsWith('/') &&
    v.length <= 4096 &&
    // eslint-disable-next-line no-control-regex -- se rechazan justamente los caracteres de control.
    !/[\u0000-\u001f\u007f]/.test(v)
  );
}

/** Nombre de un archivo o carpeta: sin barras ni `.`/`..`. */
export function nombreRemotoValido(v: unknown): v is string {
  return (
    typeof v === 'string' &&
    v.trim() !== '' &&
    v.length <= 255 &&
    v !== '.' &&
    v !== '..' &&
    // eslint-disable-next-line no-control-regex -- se rechazan justamente los caracteres de control.
    !/[/\u0000-\u001f\u007f]/.test(v)
  );
}

const rutaMala = (): ErrorWolf =>
  new ErrorWolf('sftp.nombre_invalido', 'Ese nombre o esa ruta no valen en el servidor.');

function exigirRuta(v: unknown): string {
  if (!rutaRemotaValida(v)) throw rutaMala();
  return path.posix.normalize(v);
}

/** Códigos de estado de SFTP (RFC draft-ietf-secsh-filexfer-02, sección 7). */
const SIN_ARCHIVO = 2;
const SIN_PERMISO = 3;

export function errorSftp(e: unknown): Error {
  if (e instanceof ErrorWolf) return e;
  const c = (e as { code?: unknown } | null)?.code;
  if ((e as { name?: unknown } | null)?.name === 'AbortError')
    return new ErrorWolf('sftp.cancelado', 'La transferencia se canceló.');
  if (c === SIN_ARCHIVO) return new ErrorWolf('sftp.no_existe', 'Eso ya no está en el servidor.');
  if (c === SIN_PERMISO)
    return new ErrorWolf('sftp.sin_permiso', 'Su usuario no tiene permiso para eso.');
  if (c === 'ENOSPC') return new ErrorWolf('sftp.disco_lleno', 'No queda espacio en el disco.');
  return new ErrorWolf('sftp.fallo', 'El servidor no pudo completar la operación.');
}

const pedir = <T>(fn: (cb: (e: Error | null | undefined, r?: T) => void) => void): Promise<T> =>
  new Promise((ok, no) => fn((e, r) => (e ? no(errorSftp(e)) : ok(r as T))));

const existe = (s: SFTPWrapper, ruta: string): Promise<Stats | null> =>
  pedir<Stats>((cb) => s.lstat(ruta, cb)).catch((e: unknown) => {
    if (e instanceof ErrorWolf && e.codigo === 'sftp.no_existe') return null;
    throw e;
  });

export async function listarRemota(s: SFTPWrapper, ruta: unknown): Promise<CarpetaRemota> {
  const pedida = ruta === null || ruta === undefined ? '.' : exigirRuta(ruta);
  const real = await pedir<string>((cb) => s.realpath(pedida, cb));
  const filas = await pedir<{ filename: string; attrs: Stats }[]>((cb) => s.readdir(real, cb));
  const tope = LIMITES_TERMINAL.entradasCarpeta;
  const visibles = filas.filter((f) => f.filename !== '.' && f.filename !== '..');
  const entradas = await Promise.all(
    visibles.slice(0, tope).map(async (f): Promise<EntradaRemota> => {
      const enlace = f.attrs.isSymbolicLink();
      // Un enlace a una carpeta se puede abrir como carpeta.
      const a = enlace
        ? await pedir<Stats>((cb) => s.stat(path.posix.join(real, f.filename), cb)).catch(
            () => f.attrs,
          )
        : f.attrs;
      return {
        nombre: f.filename,
        carpeta: a.isDirectory(),
        enlace,
        bytes: a.isDirectory() ? null : a.size,
        modificado: a.mtime ? a.mtime * 1000 : null,
      };
    }),
  );
  entradas.sort(
    (a, b) =>
      Number(b.carpeta) - Number(a.carpeta) ||
      a.nombre.localeCompare(b.nombre, undefined, { numeric: true, sensitivity: 'base' }),
  );
  return {
    ruta: real,
    superior: real === '/' ? null : path.posix.dirname(real),
    entradas,
    recortada: visibles.length > tope,
  };
}

/** Cuenta lo que pasa y lo avisa, sin saturar la ventana. */
function contador(total: number, avisar: (hechos: number) => void): Transform {
  let hechos = 0;
  let ultimo = 0;
  return new Transform({
    transform(trozo: Buffer, _c, cb) {
      hechos += trozo.length;
      const ahora = Date.now();
      if (ahora - ultimo > 150 || hechos >= total) {
        ultimo = ahora;
        avisar(hechos);
      }
      cb(null, trozo);
    },
  });
}

export interface OpcionesTransferencia {
  senal: AbortSignal;
  avisar(t: Pick<TransferenciaRemota, 'nombre' | 'hechos' | 'total'>): void;
}

/** Baja un archivo a uno NUEVO (nunca pisa: «nombre (1).ext»). */
export async function bajarRemoto(
  s: SFTPWrapper,
  ruta: unknown,
  destino: string,
  o: OpcionesTransferencia,
): Promise<{ ruta: string }> {
  const origen = exigirRuta(ruta);
  const st = await pedir<Stats>((cb) => s.stat(origen, cb));
  if (!st.isFile()) throw new ErrorWolf('sftp.solo_archivos', 'Solo se pueden bajar archivos.');
  const nombre = path.posix.basename(origen);
  o.avisar({ nombre, hechos: 0, total: st.size });
  const { ruta: final, handle } = await abrirNuevo(destino);
  try {
    await pipeline(
      s.createReadStream(origen),
      contador(st.size, (hechos) => o.avisar({ nombre, hechos, total: st.size })),
      handle.createWriteStream(),
      { signal: o.senal },
    );
    return { ruta: final };
  } catch (e) {
    await handle.close().catch(() => undefined);
    await rm(final, { force: true }).catch(() => undefined);
    throw errorSftp(e);
  }
}

/** Sube un archivo a una carpeta del servidor. Si ya existe, solo con `reemplazar`. */
export async function subirRemoto(
  s: SFTPWrapper,
  local: string,
  carpeta: unknown,
  reemplazar: boolean,
  o: OpcionesTransferencia,
): Promise<{ nombre: string }> {
  const nombre = path.basename(local);
  if (!nombreRemotoValido(nombre)) throw rutaMala();
  const destino = path.posix.join(exigirRuta(carpeta), nombre);
  const st = await stat(local).catch(() => null);
  if (!st?.isFile()) throw new ErrorWolf('sftp.solo_archivos', 'Solo se pueden subir archivos.');
  const previo = await existe(s, destino);
  if (previo && !reemplazar) {
    throw new ErrorWolf('sftp.ya_existe', 'Ya hay algo con ese nombre en el servidor.', { nombre });
  }
  if (previo && !previo.isFile()) {
    throw new ErrorWolf('sftp.no_reemplazable', 'En el servidor eso no es un archivo.', { nombre });
  }
  // Se sube con otro nombre y se cambia al final: cortado a la mitad, el original sigue intacto.
  const parcial = `${destino}.${Date.now().toString(36)}.parcial`;
  o.avisar({ nombre, hechos: 0, total: st.size });
  try {
    await pipeline(
      createReadStream(local),
      contador(st.size, (hechos) => o.avisar({ nombre, hechos, total: st.size })),
      s.createWriteStream(parcial, {
        flags: 'wx',
        // Sin esto ssh2 pone 0666: cualquier usuario del servidor podría cambiar el archivo.
        mode: previo ? previo.mode & 0o777 : 0o644,
      }),
      { signal: o.senal },
    );
    if (previo) await reemplazarRemoto(s, parcial, destino);
    else await pedir<void>((cb) => s.rename(parcial, destino, cb));
    return { nombre };
  } catch (e) {
    // Si el original no se pudo devolver a su sitio, lo subido es la única copia buena: se deja.
    if (!(e instanceof OriginalApartado))
      await pedir<void>((cb) => s.unlink(parcial, cb)).catch(() => undefined);
    throw errorSftp(e);
  }
}

/** El original quedó apartado y no se pudo devolver (se cortó la conexión justo entonces). */
class OriginalApartado extends Error {}

/** El servidor no ofrece la extensión (ssh2 lanza) o la rechaza por no soportada (código 8). */
const NO_SOPORTADO = 8;

/**
 * `posix-rename` de OpenSSH reemplaza de una vez. Solo si el servidor no lo ofrece, el original se
 * aparta con otro nombre, entra el nuevo y al final se borra el apartado: si algo falla, vuelve.
 */
async function reemplazarRemoto(s: SFTPWrapper, parcial: string, destino: string): Promise<void> {
  const hecho = await new Promise<boolean>((ok, no) => {
    try {
      s.ext_openssh_rename(parcial, destino, (e) => {
        if (!e) ok(true);
        else if ((e as { code?: unknown }).code === NO_SOPORTADO) ok(false);
        else no(errorSftp(e));
      });
    } catch {
      ok(false);
    }
  });
  if (hecho) return;
  const apartado = `${parcial}.anterior`;
  await pedir<void>((cb) => s.rename(destino, apartado, cb));
  try {
    await pedir<void>((cb) => s.rename(parcial, destino, cb));
  } catch (e) {
    await pedir<void>((cb) => s.rename(apartado, destino, cb)).catch(() => {
      throw new OriginalApartado();
    });
    throw e;
  }
  await pedir<void>((cb) => s.unlink(apartado, cb)).catch(() => undefined);
}

export async function crearCarpetaRemota(
  s: SFTPWrapper,
  carpeta: unknown,
  nombre: unknown,
): Promise<void> {
  if (!nombreRemotoValido(nombre)) throw rutaMala();
  const ruta = path.posix.join(exigirRuta(carpeta), nombre);
  if (await existe(s, ruta)) {
    throw new ErrorWolf('sftp.ya_existe', 'Ya hay algo con ese nombre en el servidor.', { nombre });
  }
  await pedir<void>((cb) => s.mkdir(ruta, cb));
}

export async function renombrarRemoto(
  s: SFTPWrapper,
  ruta: unknown,
  nombre: unknown,
): Promise<void> {
  if (!nombreRemotoValido(nombre)) throw rutaMala();
  const origen = exigirRuta(ruta);
  const destino = path.posix.join(path.posix.dirname(origen), nombre);
  if (destino === origen) return;
  if (await existe(s, destino)) {
    throw new ErrorWolf('sftp.ya_existe', 'Ya hay algo con ese nombre en el servidor.', { nombre });
  }
  await pedir<void>((cb) => s.rename(origen, destino, cb));
}

/** Borra un archivo, un enlace (no lo que apunta) o una carpeta VACÍA. */
export async function borrarRemoto(s: SFTPWrapper, ruta: unknown): Promise<void> {
  const r = exigirRuta(ruta);
  if (r === '/') throw rutaMala();
  const st = await pedir<Stats>((cb) => s.lstat(r, cb));
  if (!st.isDirectory()) return pedir<void>((cb) => s.unlink(r, cb));
  const dentro = await pedir<{ filename: string }[]>((cb) => s.readdir(r, cb));
  if (dentro.some((f) => f.filename !== '.' && f.filename !== '..')) {
    throw new ErrorWolf('sftp.carpeta_no_vacia', 'La carpeta no está vacía.');
  }
  await pedir<void>((cb) => s.rmdir(r, cb));
}
