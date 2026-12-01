import { randomBytes } from 'node:crypto';
import { copyFile, lstat, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { comprobarCarpetaNube } from '../respaldoNube/respaldoNube';
import { leerNombre } from './nombres';
import { ClienteS3, type CredencialesS3, type OpcionesClienteS3 } from './s3';
import type { DestinoCopias } from './tipos';

/**
 * Dónde viven las copias: una carpeta (la que sincroniza OneDrive, Google Drive o Dropbox, u otra
 * elegida con el diálogo) o un almacenamiento compatible con S3. Las operaciones solo aceptan
 * NOMBRES de copia válidos (`wolfcore-copia-…`): nunca una ruta ni otra clave del bucket.
 */
export interface Almacen {
  listar(): Promise<{ nombre: string; bytes: number }[]>;
  /** Sube `archivo` como `nombre` y comprueba que quedó entero. */
  subir(archivo: string, nombre: string, huella: { sha256: string; md5: string }): Promise<void>;
  /** Baja la copia sin pasar de `tope` bytes (el tamaño del listado más un margen). */
  bajar(nombre: string, destino: string, tope?: number): Promise<void>;
  borrar(nombre: string): Promise<void>;
  probar(): Promise<void>;
}

const exigirNombre = (nombre: string): string => {
  if (path.basename(nombre) !== nombre || !leerNombre(nombre)) {
    throw new ErrorWolf('copias.no_encontrada', 'La copia no existe.');
  }
  return nombre;
};

class AlmacenCarpeta implements Almacen {
  constructor(
    private readonly ruta: string,
    private readonly baseDatos: string,
    private readonly sha256: (archivo: string) => Promise<string>,
  ) {}

  private carpeta(): Promise<string> {
    return comprobarCarpetaNube(this.ruta, this.baseDatos);
  }

  async probar(): Promise<void> {
    const c = await this.carpeta();
    // Que se pueda escribir: un archivo vacío con nombre que nunca se lista, y fuera.
    const prueba = path.join(c, `.wolfcore-prueba-${randomBytes(4).toString('hex')}`);
    try {
      await writeFile(prueba, '', { flag: 'wx' });
    } catch (e) {
      throw new ErrorWolf('copias.no_escribe', 'No se pudo escribir en la carpeta.', undefined, {
        cause: e,
      });
    } finally {
      await rm(prueba, { force: true }).catch(() => undefined);
    }
  }

  async listar(): Promise<{ nombre: string; bytes: number }[]> {
    const c = await this.carpeta();
    const res: { nombre: string; bytes: number }[] = [];
    for (const n of await readdir(c).catch(() => [] as string[])) {
      if (!leerNombre(n)) continue;
      const info = await lstat(path.join(c, n)).catch(() => null);
      if (info?.isFile()) res.push({ nombre: n, bytes: info.size });
    }
    return res;
  }

  async subir(archivo: string, nombre: string, huella: { sha256: string }): Promise<void> {
    const c = await this.carpeta();
    const destino = path.join(c, exigirNombre(nombre));
    const parcial = `${destino}.${randomBytes(4).toString('hex')}.parcial`;
    try {
      await copyFile(archivo, parcial);
      // Se relee lo escrito: el cliente de la nube subirá exactamente esto.
      if ((await this.sha256(parcial)) !== huella.sha256) {
        throw new ErrorWolf('copias.verificacion', 'La copia no pasó la verificación.');
      }
      await rename(parcial, destino);
    } catch (e) {
      await rm(parcial, { force: true }).catch(() => undefined);
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf('copias.no_escribe', 'No se pudo escribir en la carpeta.', undefined, {
        cause: e,
      });
    }
  }

  async bajar(nombre: string, destino: string, tope?: number): Promise<void> {
    const c = await this.carpeta();
    const origen = path.join(c, exigirNombre(nombre));
    const info = await lstat(origen).catch(() => null);
    if (!info?.isFile()) throw new ErrorWolf('copias.no_encontrada', 'La copia no existe.');
    if (tope !== undefined && info.size > tope) {
      throw new ErrorWolf('copias.copia_danada', 'La copia está dañada o fue modificada.');
    }
    await copyFile(origen, destino);
  }

  async borrar(nombre: string): Promise<void> {
    const c = await this.carpeta();
    const ruta = path.join(c, exigirNombre(nombre));
    const info = await lstat(ruta).catch(() => null);
    if (info?.isFile()) await rm(ruta, { force: true });
  }
}

class AlmacenS3 implements Almacen {
  constructor(private readonly cliente: ClienteS3) {}

  probar(): Promise<void> {
    return this.cliente.probar();
  }

  async listar(): Promise<{ nombre: string; bytes: number }[]> {
    return (await this.cliente.listar('wolfcore-copia-')).filter((x) => leerNombre(x.nombre));
  }

  subir(archivo: string, nombre: string, huella: { sha256: string; md5: string }): Promise<void> {
    return this.cliente.subir(archivo, exigirNombre(nombre), huella);
  }

  bajar(nombre: string, destino: string, tope?: number): Promise<void> {
    return this.cliente.bajar(exigirNombre(nombre), destino, tope);
  }

  borrar(nombre: string): Promise<void> {
    return this.cliente.borrar(exigirNombre(nombre));
  }
}

export interface DepsAlmacen {
  baseDatos: string;
  sha256: (archivo: string) => Promise<string>;
  /** Claves de S3 (del almacén de secretos); null si faltan. */
  credenciales: () => Promise<CredencialesS3 | null>;
  opcionesS3?: OpcionesClienteS3;
}

export async function crearAlmacen(destino: DestinoCopias, d: DepsAlmacen): Promise<Almacen> {
  if (destino.tipo === 'carpeta') return new AlmacenCarpeta(destino.ruta, d.baseDatos, d.sha256);
  const cred = await d.credenciales();
  if (!cred) throw new ErrorWolf('copias.s3_sin_claves', 'Faltan las claves de acceso de S3.');
  return new AlmacenS3(new ClienteS3(destino, cred, d.opcionesS3));
}
