/**
 * Recursos de red SMB/Samba (ronda 1.0.2) — camino 3: la AUTENTICACIÓN la hace el sistema, nunca
 * la app. En Windows el usuario escribe un recurso `\\servidor\recurso` y, si tiene acceso, se lee
 * con `node:fs` como una raíz más; en Linux/Mac se monta con el sistema (Finder, gio) y se navega el
 * punto de montaje como una carpeta local. La app NUNCA ve ni guarda la contraseña: no hay `net use`
 * ni `cmdkey`; cuando Windows deniega el acceso, la ventana ofrece abrir el recurso en el Explorador
 * (shell.openPath) para que Windows pida las credenciales en su propio diálogo, con «Recordar».
 *
 * Seguridad: a diferencia del panel local, aquí SÍ se aceptan rutas UNC, pero SOLO con un formato
 * CERRADO (`\\host\recurso\sub…`, host nombre o IP válidos) y SOLO cuando las teclea la persona.
 * Se rechaza todo lo que no sea eso: rutas de dispositivo (`\\?\`, `\\.\`), `..`, flujos ADS (`:`),
 * nombres reservados y caracteres ilegales o de control. El recorrido se comprueba contra la raíz
 * del recurso: no se puede subir por encima de `\\host\recurso`. Ninguna ruta llega a un comando:
 * solo a `node:fs`.
 *
 * LISTA BLANCA (condición de seguridad de la revisión): la app NUNCA toca una raíz que la persona no
 * haya AÑADIDO antes con `agregar()`, que muestra una confirmación NATIVA en el proceso principal
 * («Conectar a \\host\recurso», con Cancelar por defecto). Así un renderer comprometido no puede
 * hacer que Windows contacte un host cualquiera para filtrar el hash NTLM (descifrado offline o relay).
 * `listar/crearCarpeta/renombrar/rutaParaConectar` comprueban que la raíz esté en la lista ANTES de
 * tocar `node:fs`; si no, lanzan `red.no_agregado` sin ninguna operación de red. Sin confirmador
 * inyectado, `agregar` falla cerrado. La lista vive en memoria (por sesión), no se guarda la clave.
 */
import type { Dirent } from 'node:fs';
import { lstat, mkdir, readdir, rename, stat } from 'node:fs/promises';
import { isIPv4, isIPv6 } from 'node:net';

import { ErrorWolf } from '../errores';
import type { CarpetaLocal, EntradaLocal } from '../archivosLocales/servicio';

export type { CarpetaLocal, EntradaLocal };

/** Tope de entradas de un nivel (igual que el panel local): más, y la lista se corta y se avisa. */
export const TOPE_ENTRADAS_RED = 5000;

/** Datos de la confirmación nativa que el proceso principal muestra al AÑADIR una raíz de red. */
export interface DatosConfirmarRed {
  /** La raíz canónica `\\host\recurso` que se va a añadir. */
  raiz: string;
  /** El host es una IP pública (ni RFC1918, ni loopback, ni enlace-local): avisar en el diálogo. */
  publica: boolean;
}

/**
 * Confirmador nativo (lo inyecta el proceso principal). Devuelve `true` solo si la persona acepta
 * «Conectar». Sin confirmador, `agregar` falla cerrado: nunca se añade una raíz sin consentimiento.
 */
export type ConfirmadorRed = (datos: DatosConfirmarRed) => Promise<boolean>;

let confirmadorRed: ConfirmadorRed | null = null;

/** El proceso principal registra aquí su diálogo nativo de «Conectar a \\host\recurso». */
export function fijarConfirmadorRecursoRed(fn: ConfirmadorRed | null): void {
  confirmadorRed = fn;
}

// eslint-disable-next-line no-control-regex -- se rechazan justamente los caracteres de control.
const CONTROL = /[\u0000-\u001f\u007f]/;
const SEGMENTO_ILEGAL = /[/\\:*?"<>|]/;
const RESERVADO = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/** Un segmento de recurso o carpeta válido (recurso, subcarpeta o nombre nuevo). */
function segmentoValido(s: string): boolean {
  return (
    s !== '' &&
    s.length <= 255 &&
    s !== '.' &&
    s !== '..' &&
    !CONTROL.test(s) &&
    !SEGMENTO_ILEGAL.test(s) &&
    !RESERVADO.test(s) &&
    !/[. ]$/.test(s)
  );
}

/**
 * Un host de recurso válido: un nombre (una o varias etiquetas) o una IP. Nunca vacío ni con
 * caracteres raros. No se admite IPv6 literal en UNC con `[]`: Windows usa el formato especial
 * `nombre.ipv6-literal.net`, que encaja como nombre normal.
 */
function hostValido(h: string): boolean {
  if (h.length > 253) return false;
  if (isIPv4(h) || isIPv6(h)) return true;
  return /^(?=.{1,253}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(
    h,
  );
}

/**
 * ¿El host es una IP PÚBLICA? Solo para avisar en el diálogo. Un nombre (no IP) no se considera
 * público aquí: puede ser un equipo de la LAN. Privadas: RFC1918, loopback, enlace-local y CGNAT en
 * IPv4; loopback, enlace-local (fe80::/10) y ULA (fc00::/7) en IPv6.
 */
function esPublica(host: string): boolean {
  if (isIPv4(host)) {
    const o = host.split('.').map(Number);
    if (o[0] === 10 || o[0] === 127) return false;
    if (o[0] === 192 && o[1] === 168) return false;
    if (o[0] === 172 && o[1]! >= 16 && o[1]! <= 31) return false;
    if (o[0] === 169 && o[1] === 254) return false;
    if (o[0] === 100 && o[1]! >= 64 && o[1]! <= 127) return false;
    return true;
  }
  if (isIPv6(host)) {
    const h = host.toLowerCase();
    if (h === '::1' || h === '::') return false;
    if (h.startsWith('fe8') || h.startsWith('fe9') || h.startsWith('fea') || h.startsWith('feb'))
      return false; // fe80::/10 enlace-local
    if (h.startsWith('fc') || h.startsWith('fd')) return false; // fc00::/7 ULA
    return true;
  }
  return false;
}

/** `\\host\recurso[\sub…]` ya validado y partido. */
export interface RutaUnc {
  host: string;
  recurso: string;
  /** Subcarpetas bajo el recurso (puede ir vacío: la raíz del recurso). */
  sub: string[];
}

/**
 * Valida y parte una ruta UNC con formato cerrado. Devuelve `null` si no vale. Acepta `/` como
 * separador escrito por comodidad pero lo normaliza a `\`. Rechaza `\\?\`, `\\.\`, `..`, ADS y demás.
 */
export function partirUnc(v: unknown): RutaUnc | null {
  if (typeof v !== 'string' || v.length > 4096 || CONTROL.test(v)) return null;
  const texto = v.replace(/\//g, '\\');
  if (!texto.startsWith('\\\\')) return null;
  // Rutas de dispositivo: `\\?\…`, `\\.\…`.
  if (/^\\\\[?.]\\/.test(texto) || texto === '\\\\?' || texto === '\\\\.') return null;
  const resto = texto.slice(2);
  if (resto.includes('\\\\')) return null; // segmentos vacíos (`\\host\\\\x`)
  const partes = resto.split('\\').filter((_, i, a) => !(i === a.length - 1 && a[i] === ''));
  if (partes.length < 2) return null; // hace falta al menos host y recurso
  const [host, recurso, ...sub] = partes;
  if (!hostValido(host!) || !segmentoValido(recurso!)) return null;
  if (!sub.every(segmentoValido)) return null;
  return { host: host!, recurso: recurso!, sub };
}

/** Reconstruye la ruta UNC canónica de una `RutaUnc`. */
export function unirUnc(r: RutaUnc): string {
  return `\\\\${[r.host, r.recurso, ...r.sub].join('\\')}`;
}

function exigirUnc(v: unknown): RutaUnc {
  const r = partirUnc(v);
  if (!r) throw new ErrorWolf('red.ruta_invalida', 'Ese recurso de red no vale.', {});
  return r;
}

function exigirNombre(v: unknown): string {
  if (typeof v !== 'string' || !segmentoValido(v))
    throw new ErrorWolf('red.nombre_invalido', 'Ese nombre no vale.', {});
  return v;
}

/** Traduce un error de `node:fs` a uno con texto claro, distinguiendo el acceso denegado. */
function errorRed(e: unknown): Error {
  const c = (e as { code?: string } | null)?.code;
  // En un recurso de red sin credenciales Windows da EACCES/EPERM, y a veces ENOENT en la raíz.
  if (c === 'EACCES' || c === 'EPERM')
    return new ErrorWolf('red.sin_acceso', 'Windows aún no tiene acceso a ese recurso.');
  if (c === 'ENOENT' || c === 'ENOTFOUND' || c === 'EHOSTUNREACH' || c === 'ETIMEDOUT')
    return new ErrorWolf('red.no_encontrado', 'No se encontró ese recurso de red.');
  if (c === 'ENOTDIR') return new ErrorWolf('red.no_carpeta', 'Eso no es una carpeta.');
  if (e instanceof ErrorWolf) return e;
  return new ErrorWolf('red.fallo', 'No se pudo leer el recurso de red.');
}

async function existe(ruta: string): Promise<boolean> {
  try {
    await lstat(ruta);
    return true;
  } catch {
    return false;
  }
}

/** La raíz canónica `\\host\recurso` (sin subcarpetas) de una ruta ya partida. */
function raizDe(r: RutaUnc): string {
  return unirUnc({ host: r.host, recurso: r.recurso, sub: [] });
}

export class ServicioArchivosRed {
  /** Raíces añadidas por la persona en esta sesión: clave en minúsculas → raíz canónica original. */
  private agregadas = new Map<string, string>();

  /**
   * Comprueba que la raíz de `r` esté en la lista blanca. Lanza `red.no_agregado` ANTES de cualquier
   * operación de red si no lo está: así un renderer comprometido no puede forzar a Windows a contactar
   * un host arbitrario (fuga del hash NTLM).
   */
  private exigirAgregado(r: RutaUnc): string {
    const raiz = raizDe(r);
    if (!this.agregadas.has(raiz.toLowerCase()))
      throw new ErrorWolf('red.no_agregado', 'Ese recurso de red no está en la lista.', {});
    return raiz;
  }

  /**
   * Añade una raíz `\\host\recurso` a la lista blanca tras una confirmación NATIVA en el proceso
   * principal. Devuelve la raíz canónica si se acepta, o `null` si la persona cancela. Idempotente.
   * Sin confirmador inyectado falla cerrado (`red.sin_confirmar`): nunca añade sin consentimiento.
   */
  async agregar(ruta: unknown): Promise<string | null> {
    const r = exigirUnc(ruta);
    const raiz = raizDe(r);
    const clave = raiz.toLowerCase();
    if (this.agregadas.has(clave)) return raiz;
    if (!confirmadorRed)
      throw new ErrorWolf('red.sin_confirmar', 'No se puede confirmar el recurso de red.', {});
    const ok = await confirmadorRed({ raiz, publica: esPublica(r.host) });
    if (!ok) return null;
    this.agregadas.set(clave, raiz);
    return raiz;
  }

  /** Quita una raíz de la lista blanca (no toca la red). */
  quitar(ruta: unknown): void {
    const r = partirUnc(ruta);
    if (r) this.agregadas.delete(raizDe(r).toLowerCase());
  }

  /** Las raíces añadidas en esta sesión, en orden alfabético, para mostrarlas en el panel. */
  agregados(): string[] {
    return [...this.agregadas.values()].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' }),
    );
  }

  /**
   * La RAÍZ del recurso (`\\host\recurso`, sin subcarpetas) de una ruta UNC válida y AÑADIDA, para
   * «Conectar con Windows»: el proceso principal la abre en el Explorador y Windows pide las
   * credenciales en su propio diálogo. Lanza si la ruta no vale o no está añadida.
   */
  rutaParaConectar(ruta: unknown): string {
    const r = exigirUnc(ruta);
    return this.exigirAgregado(r);
  }

  /**
   * Lista una carpeta de un recurso de red. La ruta debe ser UNC de formato cerrado y su raíz debe
   * estar añadida. La «carpeta superior» nunca sube por encima de la raíz del recurso.
   */
  async listar(ruta: unknown): Promise<CarpetaLocal> {
    const r = exigirUnc(ruta);
    this.exigirAgregado(r);
    const real = unirUnc(r);
    try {
      const st = await stat(real);
      if (!st.isDirectory()) throw new ErrorWolf('red.no_carpeta', 'Eso no es una carpeta.');
    } catch (e) {
      throw errorRed(e);
    }
    let crudas: Dirent[];
    try {
      crudas = await readdir(real, { withFileTypes: true });
    } catch (e) {
      throw errorRed(e);
    }
    const recortada = crudas.length > TOPE_ENTRADAS_RED;
    const entradas = await Promise.all(
      crudas.slice(0, TOPE_ENTRADAS_RED).map((d) => this.describir(r, d.name)),
    );
    entradas.sort(
      (a, b) =>
        Number(b.carpeta) - Number(a.carpeta) ||
        a.nombre.localeCompare(b.nombre, undefined, { numeric: true, sensitivity: 'base' }),
    );
    // La raíz del recurso no tiene «superior» (no se sale a `\\host`).
    const superior = r.sub.length === 0 ? null : unirUnc({ ...r, sub: r.sub.slice(0, -1) });
    return { ruta: real, superior, entradas, recortada };
  }

  private async describir(r: RutaUnc, nombre: string): Promise<EntradaLocal> {
    const completa = unirUnc({ ...r, sub: [...r.sub, nombre] });
    let info;
    try {
      info = await lstat(completa);
    } catch {
      return { nombre, carpeta: false, enlace: false, bytes: null, modificado: null };
    }
    const enlace = info.isSymbolicLink();
    let carpetaFlag = info.isDirectory();
    if (enlace) {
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

  /** Crea una carpeta dentro de un recurso. Falla si ya hay algo con ese nombre. */
  async crearCarpeta(carpeta: unknown, nombre: unknown): Promise<void> {
    const r = exigirUnc(carpeta);
    this.exigirAgregado(r);
    const nom = exigirNombre(nombre);
    const destino = unirUnc({ ...r, sub: [...r.sub, nom] });
    if (await existe(destino))
      throw new ErrorWolf('red.ya_existe', 'Ya hay algo con ese nombre.', { nombre: nom });
    try {
      await mkdir(destino);
    } catch (e) {
      throw errorRed(e);
    }
  }

  /** Cambia el nombre de un archivo o carpeta dentro de su misma carpeta del recurso. */
  async renombrar(ruta: unknown, nombre: unknown): Promise<void> {
    const r = exigirUnc(ruta);
    this.exigirAgregado(r);
    if (r.sub.length === 0)
      throw new ErrorWolf('red.nombre_invalido', 'No se puede cambiar el nombre de la raíz.', {});
    const nom = exigirNombre(nombre);
    const destino = unirUnc({ ...r, sub: [...r.sub.slice(0, -1), nom] });
    const origen = unirUnc(r);
    if (destino === origen) return;
    const soloMayusculas = destino.toLowerCase() === origen.toLowerCase();
    if (!soloMayusculas && (await existe(destino)))
      throw new ErrorWolf('red.ya_existe', 'Ya hay algo con ese nombre.', { nombre: nom });
    try {
      await rename(origen, destino);
    } catch (e) {
      throw errorRed(e);
    }
  }
}
