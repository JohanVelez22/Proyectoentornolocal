/**
 * Claves SSH (P8): ver las claves públicas de la carpeta `.ssh` del usuario y crear una ed25519.
 *
 * Reglas que este módulo no rompe nunca:
 * - La clave PRIVADA no se lee, no se devuelve y no sale del equipo. Solo se leen archivos `.pub`
 *   y solo se entregan si su contenido tiene la forma de una clave pública.
 * - Crear NUNCA sobrescribe: la clave se genera en una carpeta temporal propia y se lleva a su
 *   sitio con una copia que falla si el destino ya existe.
 * - La frase de contraseña nunca viaja por la línea de órdenes (cualquier programa del equipo
 *   puede leer los argumentos de otro). El generador del sistema solo la acepta así, de modo que
 *   con frase la clave se crea aquí dentro, con la biblioteca SSH que ya trae la aplicación. Sin
 *   frase, la crea el generador del sistema (ruta absoluta que da la plataforma).
 * - La frase no se guarda ni se escribe en ningún registro.
 */

import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants as constantesFs } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
// ssh2 es CommonJS: en la app empaquetada solo vale su exportación por defecto.
import ssh2 from 'ssh2';

/** Topes de lectura: una carpeta `.ssh` normal tiene unas pocas claves de unos cientos de bytes. */
export const MAX_CLAVES_SSH = 50;
export const MAX_BYTES_PUBLICA = 16_384;
export const MAX_LARGO_NOMBRE_CLAVE = 64;
export const MAX_LARGO_COMENTARIO_CLAVE = 100;
export const MIN_LARGO_FRASE = 8;
export const MAX_LARGO_FRASE = 256;
export const NOMBRE_CLAVE_POR_DEFECTO = 'id_ed25519';
/** Plazo del generador del sistema: crear una ed25519 tarda décimas de segundo. */
export const PLAZO_GENERADOR_MS = 20_000;

export interface ClavePublicaSsh {
  /** Nombre del archivo `.pub` (sin carpeta). */
  archivo: string;
  /** Algoritmo: `ssh-ed25519`, `ssh-rsa`… */
  tipo: string;
  comentario: string;
  /** Huella SHA-256 en la forma de OpenSSH: `SHA256:…`. */
  huella: string;
  /** La línea completa de la clave pública, lista para pegar. */
  publica: string;
  /** ¿Está a su lado el archivo de la clave privada? (solo se mira si existe; nunca se lee). */
  tienePrivada: boolean;
}

export interface EstadoClavesSsh {
  /** Carpeta `.ssh` del usuario. */
  carpeta: string;
  /** Falso si la carpeta aún no existe (se crea con la primera clave). */
  existe: boolean;
  claves: ClavePublicaSsh[];
  /** ¿Está el generador de claves del sistema? Sin él, las claves se crean dentro de la app. */
  generadorDelSistema: boolean;
}

export interface PeticionClaveSsh {
  nombre?: unknown;
  comentario?: unknown;
  /** Frase de contraseña opcional. Vacía o ausente: clave sin frase. */
  frase?: unknown;
}

export type MotivoClaveSsh = 'nombre' | 'comentario' | 'frase' | 'existe' | 'fallo';
export type ResultadoCrearClaveSsh =
  | {
      ok: true;
      clave: ClavePublicaSsh;
      /** Quién la generó: el generador del sistema o la biblioteca de la aplicación. */
      metodo: 'sistema' | 'interna';
      conFrase: boolean;
    }
  | { ok: false; motivo: MotivoClaveSsh };

/** Ejecuta el generador del sistema; resuelve si terminó bien y rechaza si no. */
export type EjecutarGenerador = (ejecutable: string, argumentos: string[]) => Promise<void>;

export interface DepsClavesSsh {
  /** Carpeta personal del usuario (la da la plataforma). */
  carpetaInicio: () => string;
  /** Ruta ABSOLUTA del generador de claves del sistema, o null si no está. */
  generador: () => string | null;
  /** Solo pruebas: cómo se ejecuta el generador. */
  ejecutar?: EjecutarGenerador;
}

const utilidadesSsh = ssh2.utils;

const TIPOS_PUBLICA =
  /^(ssh-ed25519|ssh-rsa|ssh-dss|ecdsa-sha2-nistp(?:256|384|521)|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com) ([A-Za-z0-9+/]{16,}={0,2})(?: (.*))?$/;

/** Nombres de `.ssh` que no son claves, y nombres que Windows reserva. */
const NOMBRES_VETADOS = new Set([
  'config',
  'known_hosts',
  'known_hosts.old',
  'authorized_keys',
  'authorized_keys2',
  'environment',
  'rc',
  'con',
  'prn',
  'aux',
  'nul',
]);

/** Nombre de archivo para una clave: letras, números, punto, guion y guion bajo; nunca una ruta. */
export function nombreDeClaveValido(nombre: unknown): nombre is string {
  if (typeof nombre !== 'string') return false;
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(nombre)) return false;
  if (nombre.length > MAX_LARGO_NOMBRE_CLAVE) return false;
  const minusculas = nombre.toLowerCase();
  if (minusculas.endsWith('.pub') || minusculas.endsWith('.')) return false;
  if (/^(?:com|lpt)[0-9](?:\.|$)/.test(minusculas)) return false;
  return !NOMBRES_VETADOS.has(minusculas.split('.')[0] ?? '') && !NOMBRES_VETADOS.has(minusculas);
}

/** Etiqueta de la clave: texto corto de una línea, sin caracteres de control. */
export function comentarioDeClaveValido(comentario: unknown): comentario is string {
  return (
    typeof comentario === 'string' &&
    comentario.length <= MAX_LARGO_COMENTARIO_CLAVE &&
    /^[\p{L}\p{N} @._+-]*$/u.test(comentario) &&
    !comentario.startsWith('-')
  );
}

/** La frase: vacía (sin frase) o de 8 a 256 caracteres, sin caracteres de control. */
export function fraseDeClaveValida(frase: unknown): frase is string {
  if (typeof frase !== 'string') return false;
  if (frase === '') return true;
  // eslint-disable-next-line no-control-regex -- se rechazan justo los caracteres de control
  if (/[\x00-\x1f\x7f]/.test(frase)) return false;
  return frase.length >= MIN_LARGO_FRASE && frase.length <= MAX_LARGO_FRASE;
}

/**
 * Lee UNA línea de clave pública. Null si el texto no es una clave pública bien formada: así un
 * archivo `.pub` que en realidad guarde otra cosa (una privada mal nombrada) nunca se entrega.
 */
export function interpretarPublica(
  texto: string,
): Pick<ClavePublicaSsh, 'tipo' | 'comentario' | 'huella' | 'publica'> | null {
  const linea = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l !== '' && !l.startsWith('#'));
  if (!linea || linea.length > MAX_BYTES_PUBLICA) return null;
  const m = TIPOS_PUBLICA.exec(linea);
  if (!m) return null;
  const tipo = m[1] ?? '';
  const cuerpo = Buffer.from(m[2] ?? '', 'base64');
  // El cuerpo empieza por el nombre del algoritmo (largo de 4 bytes y texto): debe coincidir.
  if (cuerpo.length < 4 + tipo.length) return null;
  const largo = cuerpo.readUInt32BE(0);
  if (largo !== tipo.length || cuerpo.subarray(4, 4 + largo).toString('latin1') !== tipo) {
    return null;
  }
  // eslint-disable-next-line no-control-regex -- la etiqueta se entrega sin caracteres de control
  const comentario = (m[3] ?? '').replace(/[\x00-\x1f\x7f]/g, ' ').trim();
  const huella = `SHA256:${createHash('sha256').update(cuerpo).digest('base64').replace(/=+$/, '')}`;
  return {
    tipo,
    comentario: comentario.slice(0, MAX_LARGO_COMENTARIO_CLAVE * 2),
    huella,
    publica: comentario ? `${tipo} ${m[2]} ${comentario}` : `${tipo} ${m[2]}`,
  };
}

const ejecutarDelSistema: EjecutarGenerador = (ejecutable, argumentos) =>
  new Promise((resolver, rechazar) => {
    const hijo = execFile(
      ejecutable,
      argumentos,
      { windowsHide: true, timeout: PLAZO_GENERADOR_MS, maxBuffer: 64 * 1024 },
      (error) => (error ? rechazar(new Error('generador')) : resolver()),
    );
    // Sin entrada: si el generador preguntara algo, termina en vez de quedarse esperando.
    hijo.stdin?.end();
  });

const existe = async (ruta: string): Promise<boolean> => {
  try {
    await fs.lstat(ruta);
    return true;
  } catch {
    return false;
  }
};

/**
 * Par ed25519 comprobado. La biblioteca crea una clave ilegible de cada 256 (pierde los ceros del
 * principio): sin esta revisión, al usuario le quedaba una clave que no abría nunca.
 */
export function generarParQueAbre(
  comentario: string,
  frase: string,
  generar: typeof utilidadesSsh.generateKeyPairSync = utilidadesSsh.generateKeyPairSync,
): { private: string; public: string } {
  for (let i = 0; i < 10; i++) {
    const par = generar('ed25519', {
      comment: comentario,
      ...(frase !== '' ? { passphrase: frase, cipher: 'aes256-ctr', rounds: 16 } : {}),
    });
    const privada = utilidadesSsh.parseKey(par.private, frase === '' ? undefined : frase);
    const publica = utilidadesSsh.parseKey(par.public);
    if (privada instanceof Error || publica instanceof Error) continue;
    try {
      const prueba = Buffer.from('wolfcore');
      const firma = privada.sign(prueba);
      if (publica.verify(prueba, firma) === true) return par;
    } catch {
      // No firma: se genera otra.
    }
  }
  throw new Error('No se pudo generar una clave SSH válida');
}

export class ClavesSsh {
  private creando = false;

  constructor(private readonly deps: DepsClavesSsh) {}

  private carpeta(): string {
    return path.join(this.deps.carpetaInicio(), '.ssh');
  }

  /** Las claves públicas de `.ssh`, por nombre. Solo lee archivos `.pub` normales y pequeños. */
  async estado(): Promise<EstadoClavesSsh> {
    const carpeta = this.carpeta();
    const generadorDelSistema = this.deps.generador() !== null;
    let nombres: string[];
    try {
      nombres = (await fs.readdir(carpeta, { withFileTypes: true }))
        .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.pub'))
        .map((e) => e.name)
        .sort((a, b) => a.localeCompare(b));
    } catch {
      return { carpeta, existe: await existe(carpeta), claves: [], generadorDelSistema };
    }
    const claves: ClavePublicaSsh[] = [];
    for (const archivo of nombres) {
      if (claves.length >= MAX_CLAVES_SSH) break;
      const clave = await this.leerPublica(carpeta, archivo);
      if (clave) claves.push(clave);
    }
    return { carpeta, existe: true, claves, generadorDelSistema };
  }

  private async leerPublica(carpeta: string, archivo: string): Promise<ClavePublicaSsh | null> {
    const ruta = path.join(carpeta, archivo);
    try {
      const info = await fs.lstat(ruta);
      if (!info.isFile() || info.size === 0 || info.size > MAX_BYTES_PUBLICA) return null;
      const datos = interpretarPublica(await fs.readFile(ruta, 'utf8'));
      if (!datos) return null;
      return {
        archivo,
        ...datos,
        tienePrivada: await existe(path.join(carpeta, archivo.slice(0, -'.pub'.length))),
      };
    } catch {
      return null;
    }
  }

  /**
   * Crea una clave ed25519 nueva. Nunca sobrescribe: si ya hay un archivo con ese nombre (la
   * privada o su `.pub`), no toca nada y lo dice. Una creación a la vez.
   */
  async crear(peticion: PeticionClaveSsh): Promise<ResultadoCrearClaveSsh> {
    const p = peticion !== null && typeof peticion === 'object' ? peticion : {};
    const nombre = p.nombre ?? NOMBRE_CLAVE_POR_DEFECTO;
    const comentario = p.comentario ?? '';
    const frase = p.frase ?? '';
    if (!nombreDeClaveValido(nombre)) return { ok: false, motivo: 'nombre' };
    if (!comentarioDeClaveValido(comentario)) return { ok: false, motivo: 'comentario' };
    if (!fraseDeClaveValida(frase)) return { ok: false, motivo: 'frase' };
    if (this.creando) return { ok: false, motivo: 'fallo' };
    this.creando = true;
    try {
      return await this.crearValidada(nombre, comentario.trim(), frase);
    } catch {
      // Sin la causa: no debe llegar a la interfaz ni a un registro nada de la clave ni la frase.
      return { ok: false, motivo: 'fallo' };
    } finally {
      this.creando = false;
    }
  }

  private async crearValidada(
    nombre: string,
    comentario: string,
    frase: string,
  ): Promise<ResultadoCrearClaveSsh> {
    const carpeta = this.carpeta();
    const privada = path.join(carpeta, nombre);
    const publica = `${privada}.pub`;
    if ((await existe(privada)) || (await existe(publica))) return { ok: false, motivo: 'existe' };

    await fs.mkdir(carpeta, { recursive: true, mode: 0o700 });
    // Carpeta temporal propia DENTRO de `.ssh`: mismos permisos y nada que pisar.
    const temporal = await fs.mkdtemp(path.join(carpeta, '.wolfcore-nueva-'));
    try {
      const privadaTemporal = path.join(temporal, 'clave');
      const generador = frase === '' ? this.deps.generador() : null;
      let metodo: 'sistema' | 'interna';
      if (generador !== null && path.isAbsolute(generador)) {
        await (this.deps.ejecutar ?? ejecutarDelSistema)(generador, [
          '-q',
          '-t',
          'ed25519',
          '-N',
          '',
          '-C',
          comentario,
          '-f',
          privadaTemporal,
        ]);
        metodo = 'sistema';
      } else {
        const par = generarParQueAbre(comentario, frase);
        await fs.writeFile(
          privadaTemporal,
          par.private.endsWith('\n') ? par.private : `${par.private}\n`,
          {
            flag: 'wx',
            mode: 0o600,
          },
        );
        await fs.writeFile(`${privadaTemporal}.pub`, `${par.public.trim()}\n`, {
          flag: 'wx',
          mode: 0o644,
        });
        metodo = 'interna';
      }
      // Lo generado debe ser una clave pública ed25519 de verdad antes de dejar nada en `.ssh`.
      const datos = interpretarPublica(await fs.readFile(`${privadaTemporal}.pub`, 'utf8'));
      if (!datos || datos.tipo !== 'ssh-ed25519' || !(await existe(privadaTemporal))) {
        return { ok: false, motivo: 'fallo' };
      }

      // COPYFILE_EXCL: la copia falla si el destino existe. Jamás se sobrescribe una clave.
      try {
        await fs.copyFile(privadaTemporal, privada, constantesFs.COPYFILE_EXCL);
      } catch (e) {
        return {
          ok: false,
          motivo: (e as { code?: string }).code === 'EEXIST' ? 'existe' : 'fallo',
        };
      }
      try {
        await fs.chmod(privada, 0o600);
        await fs.copyFile(`${privadaTemporal}.pub`, publica, constantesFs.COPYFILE_EXCL);
      } catch (e) {
        // La privada recién copiada es nuestra (el destino no existía): se retira para no dejar
        // media clave. Lo que ya estaba (el `.pub` ajeno) no se toca.
        await fs.rm(privada, { force: true });
        return {
          ok: false,
          motivo: (e as { code?: string }).code === 'EEXIST' ? 'existe' : 'fallo',
        };
      }
      return {
        ok: true,
        clave: { archivo: `${nombre}.pub`, ...datos, tienePrivada: true },
        metodo,
        conFrase: frase !== '',
      };
    } finally {
      await fs.rm(temporal, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}
