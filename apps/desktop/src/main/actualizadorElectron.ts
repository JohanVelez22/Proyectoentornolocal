import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { load } from 'js-yaml';
import { enmascararSecretos, ErrorWolf } from '@pel/core';
import type { MotorActualizacion, VersionPublicada } from './actualizador';
import { CLAVE_PUBLICA_RELEASES, claveConfigurada, verificarFirma } from './claveFirma';
import { PREFIJO_DESCARGAS, REPO_PUBLICO_RELEASES, urlDescargaVersion } from './repoPublico';

/** Hosts de los que puede venir un archivo de una release (GitHub y su CDN de descargas). */
const HOSTS_PERMITIDOS: ReadonlySet<string> = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
]);

/** Índice de la release que lee electron-updater en cada sistema (Windows no lleva sufijo). */
export function nombreIndice(
  plataforma: string = process.platform,
  arquitectura: string = process.arch,
): string {
  if (plataforma === 'linux') {
    return arquitectura === 'x64' ? 'latest-linux.yml' : `latest-linux-${arquitectura}.yml`;
  }
  return plataforma === 'darwin' ? 'latest-mac.yml' : 'latest.yml';
}

/** `latest.yml` y su firma son pequeños: más de esto no es una release nuestra. */
const MAX_BYTES_PUBLICACION = 1024 * 1024;
const PLAZO_PUBLICACION_MS = 30_000;

/** Lo que usamos de `autoUpdater` de electron-updater (en las pruebas, un doble). */
export interface AutoUpdaterMinimo {
  autoDownload: boolean;
  autoInstallOnAppQuit: boolean;
  allowDowngrade: boolean;
  allowPrerelease: boolean;
  disableWebInstaller: boolean;
  logger: unknown;
  setFeedURL(opciones: { provider: 'github'; owner: string; repo: string }): void;
  checkForUpdates(): Promise<{
    updateInfo: {
      version: string;
      releaseNotes?: unknown;
      files?: unknown;
      path?: unknown;
      packages?: unknown;
      sha512?: unknown;
      /** Etiqueta de la release de la que salió `latest.yml` (la pone el proveedor de GitHub). */
      tag?: unknown;
    };
  } | null>;
  downloadUpdate(): Promise<unknown>;
  quitAndInstall(silencioso?: boolean, reabrir?: boolean): void;
  on(evento: 'download-progress', f: (p: { percent: number }) => void): unknown;
  off(evento: 'download-progress', f: (p: { percent: number }) => void): unknown;
}

/**
 * SOLO PRUEBAS: de dónde se leen `latest.yml` y su firma en lugar de GitHub (un servidor local de
 * prueba). La aplicación nunca lo pasa: una prueba lo vigila. Todo lo demás (firma Ed25519,
 * sha512, coincidencia con lo que ve el actualizador) se comprueba igual.
 */
export interface FuentePruebas {
  urlBase(version: string): string;
  permitida(u: URL): boolean;
}

export interface OpcionesMotor {
  /** Clave pública Ed25519 (base64). Por omisión, la embebida (vacía hasta que se genere). */
  clavePublica?: string;
  fetch?: typeof fetch;
  /** Archivo índice de la release; por omisión, el de este sistema. */
  indice?: string;
  fuentePruebas?: FuentePruebas;
}

const hostDeGitHub = (u: URL): boolean =>
  u.protocol === 'https:' && HOSTS_PERMITIDOS.has(u.hostname);

/**
 * ¿Es una URL de un archivo de release aceptable? Relativa (se resuelve contra la release) o
 * `https` con host de GitHub, sin usuario ni contraseña. Nada de `..`, rutas absolutas ni
 * protocolo relativo.
 */
export function urlPermitida(u: unknown): boolean {
  if (typeof u !== 'string' || u === '' || u.includes('\\') || u.startsWith('//')) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u)) {
    try {
      const x = new URL(u);
      if (
        x.protocol !== 'https:' ||
        x.username !== '' ||
        x.password !== '' ||
        x.port !== '' ||
        !HOSTS_PERMITIDOS.has(x.hostname)
      ) {
        return false;
      }
      // Se mira el TEXTO original: `new URL` ya habría resuelto %2e%2e y `..`. Nada codificado en la
      // ruta (%2e%2e, %2f…) ni segmentos `..`: no hay nada legítimo que lo necesite.
      const rutaCruda = u.split(/[?#]/)[0]!;
      if (rutaCruda.includes('%') || rutaCruda.split('/').some((t) => t === '..' || t === '.')) {
        return false;
      }
      // En github.com, solo las descargas del repositorio fijo.
      return x.hostname !== 'github.com' || x.pathname.startsWith(PREFIJO_DESCARGAS);
    } catch {
      return false;
    }
  }
  if (u.startsWith('/') || u.includes('%')) return false;
  return !u.split('/').includes('..');
}

const urlsNoPermitidas = (): ErrorWolf =>
  new ErrorWolf(
    'actualizador.url_no_permitida',
    'La release trae una dirección de descarga que no es de GitHub: se rechazó.',
  );

/** Valida `files[*].url` (y `path`) de `latest.yml`. */
function validarArchivos(info: { files?: unknown; path?: unknown }): void {
  if (!Array.isArray(info.files)) throw urlsNoPermitidas();
  for (const f of info.files as unknown[]) {
    const o = f as { url?: unknown } | null;
    if (o === null || typeof o !== 'object' || !urlPermitida(o.url)) throw urlsNoPermitidas();
  }
  if (info.path !== undefined && !urlPermitida(info.path)) throw urlsNoPermitidas();
}

/** Lo que `electron-updater` va a usar de `latest.yml`, en una forma comparable. */
interface DatosPublicados {
  version: unknown;
  files: unknown;
  path: unknown;
  packages: unknown;
  sha512: unknown;
}

/** JSON con las claves ordenadas: dos datos iguales dan el mismo texto. */
function estable(v: unknown): string {
  return JSON.stringify(v, (_k, x: unknown) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : x,
  );
}

const recortar = (o: {
  version?: unknown;
  files?: unknown;
  path?: unknown;
  packages?: unknown;
  sha512?: unknown;
}): DatosPublicados => ({
  version: o.version,
  files: o.files,
  path: o.path,
  packages: o.packages,
  sha512: o.sha512,
});

/** Nombre de archivo de la URL de una entrada (sin consulta ni carpetas). */
const nombreDe = (url: string): string =>
  decodeURIComponent(url.split(/[?#]/)[0]!.split('/').pop() ?? '');

/** sha512 en base64 de un archivo, leído en flujo. */
async function sha512DeArchivo(ruta: string): Promise<string> {
  const h = createHash('sha512');
  for await (const trozo of createReadStream(ruta)) h.update(trozo as Buffer);
  return h.digest('base64');
}

/** Notas de la release como texto plano (GitHub las manda en HTML o como lista). */
function notasComoTexto(n: unknown): string | null {
  const t =
    typeof n === 'string'
      ? n
      : Array.isArray(n)
        ? n
            .map((x) =>
              x && typeof (x as { note?: unknown }).note === 'string'
                ? (x as { note: string }).note
                : '',
            )
            .filter((x) => x !== '')
            .join('\n\n')
        : '';
  const limpio = t.replace(/<[^>]*>/g, '').trim();
  return limpio === '' ? null : limpio;
}

const firmaInvalida = (): ErrorWolf =>
  new ErrorWolf(
    'actualizador.firma_invalida',
    'La firma de la release no es válida: no se descargó nada.',
  );

/** Lee un archivo de la release (https de GitHub, hasta `MAX_BYTES_PUBLICACION`). */
async function leerPublicacion(
  f: typeof fetch,
  url: string,
  permitida: (u: URL) => boolean = hostDeGitHub,
): Promise<string> {
  let r: Response;
  try {
    r = await f(url, { redirect: 'follow', signal: AbortSignal.timeout(PLAZO_PUBLICACION_MS) });
  } catch {
    throw new ErrorWolf('actualizador.sin_red', 'No se pudo conectar con GitHub.');
  }
  if (!r.ok) throw firmaInvalida();
  try {
    if (!permitida(new URL(r.url || url))) throw firmaInvalida();
  } catch {
    throw firmaInvalida();
  }
  const largo = Number(r.headers.get('content-length') ?? '0');
  if (largo > MAX_BYTES_PUBLICACION) throw firmaInvalida();
  const partes: Uint8Array[] = [];
  let total = 0;
  const lector = r.body?.getReader();
  if (!lector) throw firmaInvalida();
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.length;
    if (total > MAX_BYTES_PUBLICACION) {
      await lector.cancel().catch(() => undefined);
      throw firmaInvalida();
    }
    partes.push(value);
  }
  return Buffer.concat(partes).toString('utf8');
}

/** Lee el `latest.yml` ya firmado: debe ser de esa versión y cada archivo traer sha512 y URL permitida. */
function leerFirmado(
  yml: string,
  version: string,
): {
  version: unknown;
  files: { url: string; sha512: string }[];
  path: unknown;
  packages: unknown;
  sha512: unknown;
} {
  let doc: unknown;
  try {
    doc = load(yml);
  } catch {
    throw firmaInvalida();
  }
  const o = doc as {
    version?: unknown;
    files?: unknown;
    path?: unknown;
    packages?: unknown;
    sha512?: unknown;
  } | null;
  if (o === null || typeof o !== 'object' || o.version !== version) throw firmaInvalida();
  if (!Array.isArray(o.files) || o.files.length === 0) throw firmaInvalida();
  for (const f of o.files as unknown[]) {
    const e = f as { url?: unknown; sha512?: unknown } | null;
    if (
      e === null ||
      typeof e !== 'object' ||
      !urlPermitida(e.url) ||
      typeof e.sha512 !== 'string' ||
      e.sha512 === ''
    ) {
      throw firmaInvalida();
    }
  }
  if (o.path !== undefined && !urlPermitida(o.path)) throw firmaInvalida();
  return { ...o, version, files: o.files as { url: string; sha512: string }[] } as never;
}

/**
 * Después de descargar: cada archivo que dejó electron-updater debe llamarse como una entrada del
 * `latest.yml` firmado y tener el sha512 de esa entrada. Si no, se BORRA y no se da por buena.
 */
async function verificarDescargados(
  descargados: unknown,
  entradas: { url: string; sha512: string }[],
): Promise<{ ruta: string; sha512: string }[]> {
  const rutas = Array.isArray(descargados)
    ? descargados.filter((x): x is string => typeof x === 'string')
    : [];
  let bien = rutas.length > 0 && rutas.length === (descargados as unknown[]).length;
  for (const ruta of rutas) {
    const entrada = entradas.find((e) => nombreDe(e.url) === path.basename(ruta));
    const ok =
      entrada !== undefined && (await sha512DeArchivo(ruta).catch(() => '')) === entrada.sha512;
    if (!ok) {
      bien = false;
      await rm(ruta, { force: true }).catch(() => undefined);
    }
  }
  if (!bien) throw firmaInvalida();
  return rutas.map((ruta) => ({
    ruta,
    sha512: entradas.find((e) => nombreDe(e.url) === path.basename(ruta))!.sha512,
  }));
}

/**
 * Motor real del actualizador sobre `electron-updater`. Fija un comportamiento seguro:
 * - nada se descarga ni se instala solo (`autoDownload` y `autoInstallOnAppQuit` apagados);
 * - sin prerelease ni downgrade ni instaladores web sin firma;
 * - solo el repositorio público de instaladores (`REPO_PUBLICO_RELEASES`), sin `token` ni `private`: nunca se lee `GH_TOKEN`;
 * - las URLs de `latest.yml` se validan (relativas o https de GitHub);
 * - AUTENTICIDAD: `latest.yml.sig` (Ed25519, clave pública embebida) debe firmar el `latest.yml`
 *   de esa versión, que lleva el sha512 del instalador; la librería comprueba ese sha512 sobre el
 *   archivo descargado. Sin clave, firma ausente o que no coincide: no se descarga nada;
 * - todo lo que registra pasa por `enmascararSecretos`.
 */
export function crearMotorElectron(
  actualizador: AutoUpdaterMinimo,
  log: (texto: string) => void,
  opciones: OpcionesMotor = {},
): MotorActualizacion {
  const clave = opciones.clavePublica ?? CLAVE_PUBLICA_RELEASES;
  const pedir = opciones.fetch ?? fetch;
  const indice = opciones.indice ?? nombreIndice();
  const registrar = (m: unknown): void =>
    log(enmascararSecretos(m instanceof Error ? m.message : String(m)));
  actualizador.autoDownload = false;
  actualizador.autoInstallOnAppQuit = false;
  actualizador.allowDowngrade = false;
  actualizador.allowPrerelease = false;
  actualizador.disableWebInstaller = true;
  actualizador.logger = { info: registrar, warn: registrar, error: registrar, debug: registrar };
  actualizador.setFeedURL({ provider: 'github', ...REPO_PUBLICO_RELEASES });

  /** Lo que `comprobar` encontró (lo que electron-updater va a usar): contra esto se comprueba lo firmado. */
  let ultima: { version: string; tag: unknown; datos: DatosPublicados } | null = null;
  /** Lo descargado y verificado, con el sha512 firmado: se vuelve a comprobar justo antes de instalar. */
  let verificados: { ruta: string; sha512: string }[] = [];

  return {
    async comprobar(): Promise<VersionPublicada | null> {
      ultima = null;
      const r = await actualizador.checkForUpdates();
      if (!r) return null;
      validarArchivos(r.updateInfo);
      ultima = {
        version: r.updateInfo.version,
        tag: r.updateInfo.tag,
        datos: recortar(r.updateInfo),
      };
      return { version: r.updateInfo.version, notas: notasComoTexto(r.updateInfo.releaseNotes) };
    },
    async descargar(progreso): Promise<void> {
      if (!claveConfigurada(clave)) {
        throw new ErrorWolf('actualizador.sin_clave', 'No hay una clave de publicación.');
      }
      if (!ultima || !/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(ultima.version)) {
        throw new ErrorWolf(
          'actualizador.sin_actualizacion',
          'No hay una actualización por descargar.',
        );
      }
      const { version, tag, datos } = ultima;
      const fp = opciones.fuentePruebas;
      const base = fp ? fp.urlBase(version) : urlDescargaVersion(version);
      const yml = await leerPublicacion(pedir, `${base}/${indice}`, fp?.permitida);
      const firma = await leerPublicacion(pedir, `${base}/${indice}.sig`, fp?.permitida);
      if (!verificarFirma(Buffer.from(yml, 'utf8'), firma, clave)) throw firmaInvalida();
      const firmados = leerFirmado(yml, version);
      // La release de la que salió lo que ve electron-updater es la de la etiqueta v<versión>.
      if (tag !== `v${version}`) throw firmaInvalida();
      // Lo que electron-updater va a descargar es EXACTAMENTE lo firmado (archivos, sha512, tamaños,
      // path y packages): nada de entradas extra ni de otra release «latest» con la misma versión.
      if (estable(datos) !== estable(recortar(firmados))) throw firmaInvalida();
      const oyente = (p: { percent: number }): void => progreso(p.percent);
      actualizador.on('download-progress', oyente);
      let descargados: unknown;
      try {
        descargados = await actualizador.downloadUpdate();
      } finally {
        actualizador.off('download-progress', oyente);
      }
      verificados = await verificarDescargados(descargados, firmados.files);
    },
    async instalar(): Promise<void> {
      // Entre la descarga y este momento pudo pasar mucho tiempo: el instalador que se va a
      // ejecutar tiene que seguir siendo, byte a byte, el firmado. Si no, se borra y no se instala.
      const pendientes = verificados;
      let bien = pendientes.length > 0;
      for (const v of pendientes) {
        if ((await sha512DeArchivo(v.ruta).catch(() => '')) !== v.sha512) {
          bien = false;
          await rm(v.ruta, { force: true }).catch(() => undefined);
        }
      }
      if (!bien) {
        verificados = [];
        throw firmaInvalida();
      }
      // Instalación silenciosa (sin el asistente de NSIS ni sus páginas «Siguiente >») y la app se
      // vuelve a abrir sola al terminar. Windows puede pedir permiso de administrador (UAC).
      actualizador.quitAndInstall(true, true);
    },
  };
}
