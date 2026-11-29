import { enmascararSecretos, ErrorWolf } from '@pel/core';
import type { MotorActualizacion, VersionPublicada } from './actualizador';
import { CLAVE_PUBLICA_RELEASES, claveConfigurada, verificarFirma } from './claveFirma';

/**
 * Repositorio de GitHub del que se aceptan actualizaciones. Es lo único a lo que se conecta el
 * actualizador: coincide con `publish` de `electron-builder.yml` (una prueba lo comprueba).
 */
export const REPO_ACTUALIZACIONES = {
  owner: 'JohanVelez22',
  repo: 'Proyectoentornolocal',
} as const;

/** Página de las versiones: lo único que se abre en el navegador mientras no haya clave. */
export const URL_RELEASES = `https://github.com/${REPO_ACTUALIZACIONES.owner}/${REPO_ACTUALIZACIONES.repo}/releases`;

/** Hosts de los que puede venir un archivo de una release (GitHub y su CDN de descargas). */
const HOSTS_PERMITIDOS: ReadonlySet<string> = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
]);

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
    updateInfo: { version: string; releaseNotes?: unknown; files?: unknown; path?: unknown };
  } | null>;
  downloadUpdate(): Promise<unknown>;
  quitAndInstall(silencioso?: boolean, reabrir?: boolean): void;
  on(evento: 'download-progress', f: (p: { percent: number }) => void): unknown;
  off(evento: 'download-progress', f: (p: { percent: number }) => void): unknown;
}

export interface OpcionesMotor {
  /** Clave pública Ed25519 (base64). Por omisión, la embebida (vacía hasta que se genere). */
  clavePublica?: string;
  fetch?: typeof fetch;
}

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
      return (
        x.protocol === 'https:' &&
        x.username === '' &&
        x.password === '' &&
        HOSTS_PERMITIDOS.has(x.hostname)
      );
    } catch {
      return false;
    }
  }
  if (u.startsWith('/')) return false;
  return !u.split('/').includes('..');
}

const urlsNoPermitidas = (): ErrorWolf =>
  new ErrorWolf(
    'actualizador.url_no_permitida',
    'La release trae una dirección de descarga que no es de GitHub: se rechazó.',
  );

/** Valida `files[*].url` (y `path`) de `latest.yml` y devuelve los sha512 de esos archivos. */
function validarArchivos(info: { files?: unknown; path?: unknown }): string[] {
  if (!Array.isArray(info.files)) throw urlsNoPermitidas();
  const shas: string[] = [];
  for (const f of info.files as unknown[]) {
    const o = f as { url?: unknown; sha512?: unknown } | null;
    if (o === null || typeof o !== 'object' || !urlPermitida(o.url)) throw urlsNoPermitidas();
    if (typeof o.sha512 === 'string' && o.sha512 !== '') shas.push(o.sha512);
  }
  if (info.path !== undefined && !urlPermitida(info.path)) throw urlsNoPermitidas();
  return shas;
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
async function leerPublicacion(f: typeof fetch, url: string): Promise<string> {
  let r: Response;
  try {
    r = await f(url, { redirect: 'follow', signal: AbortSignal.timeout(PLAZO_PUBLICACION_MS) });
  } catch {
    throw new ErrorWolf('actualizador.sin_red', 'No se pudo conectar con GitHub.');
  }
  if (!r.ok) throw firmaInvalida();
  try {
    const final = new URL(r.url || url);
    if (final.protocol !== 'https:' || !HOSTS_PERMITIDOS.has(final.hostname)) throw firmaInvalida();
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

/**
 * Motor real del actualizador sobre `electron-updater`. Fija un comportamiento seguro:
 * - nada se descarga ni se instala solo (`autoDownload` y `autoInstallOnAppQuit` apagados);
 * - sin prerelease ni downgrade ni instaladores web sin firma;
 * - solo el repositorio fijo, sin `token` ni `private`: nunca se lee `GH_TOKEN`;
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
  const registrar = (m: unknown): void =>
    log(enmascararSecretos(m instanceof Error ? m.message : String(m)));
  actualizador.autoDownload = false;
  actualizador.autoInstallOnAppQuit = false;
  actualizador.allowDowngrade = false;
  actualizador.allowPrerelease = false;
  actualizador.disableWebInstaller = true;
  actualizador.logger = { info: registrar, warn: registrar, error: registrar, debug: registrar };
  actualizador.setFeedURL({ provider: 'github', ...REPO_ACTUALIZACIONES });

  /** Lo que `comprobar` encontró: contra esto se comprueba lo firmado. */
  let ultima: { version: string; shas: string[] } | null = null;

  return {
    async comprobar(): Promise<VersionPublicada | null> {
      ultima = null;
      const r = await actualizador.checkForUpdates();
      if (!r) return null;
      const shas = validarArchivos(r.updateInfo);
      ultima = { version: r.updateInfo.version, shas };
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
      const { version, shas } = ultima;
      const base = `https://github.com/${REPO_ACTUALIZACIONES.owner}/${REPO_ACTUALIZACIONES.repo}/releases/download/v${version}`;
      const yml = await leerPublicacion(pedir, `${base}/latest.yml`);
      const firma = await leerPublicacion(pedir, `${base}/latest.yml.sig`);
      const versionFirmada = /^version:\s*['"]?([0-9.]+)['"]?\s*$/m.exec(yml)?.[1];
      if (
        !verificarFirma(Buffer.from(yml, 'utf8'), firma, clave) ||
        versionFirmada !== version ||
        shas.length === 0 ||
        !shas.every((s) => yml.includes(s))
      ) {
        throw firmaInvalida();
      }
      const oyente = (p: { percent: number }): void => progreso(p.percent);
      actualizador.on('download-progress', oyente);
      try {
        await actualizador.downloadUpdate();
      } finally {
        actualizador.off('download-progress', oyente);
      }
    },
    instalar(): void {
      // Instalador visible (no silencioso) y la app se vuelve a abrir al terminar.
      actualizador.quitAndInstall(false, true);
    },
  };
}
