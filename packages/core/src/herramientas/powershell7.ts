import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream as ReadableStreamWeb } from 'node:stream/web';
import { leerAcotado, pedirConSaltos } from '../catalogo/red';
import { ErrorWolf } from '../errores';
import type { ResultadoEscritura } from '../plataforma/tipos';
import {
  AppsWinget,
  comandoAppWinget,
  type ComandoAppWinget,
  type ResultadoInstalacionApp,
} from './appsWinget';

/**
 * PowerShell 7 en «Personalizar terminal»: versión instalada, la última publicada y si está
 * desactualizado; instalar o actualizar con UN botón.
 *
 *  - Con winget (`Microsoft.PowerShell`, paquete MSIX por usuario: sin UAC).
 *  - Sin winget (ni Tienda): el MSI OFICIAL del release de `PowerShell/PowerShell` en GitHub. Se
 *    descarga solo de github.com (cada redirección se comprueba), se verifica contra el SHA-256
 *    del `hashes.sha256` que publica el propio release (y contra el `digest` de GitHub si lo da)
 *    y se instala con `msiexec` elevado (un UAC: el MSI es para todo el equipo). Sin huella NO se
 *    instala: nunca hay un «confirmar sin huella». El script elevado vuelve a comprobar la huella
 *    con el archivo bloqueado contra escritura justo antes de instalarlo.
 */
export const REPO_PWSH = 'PowerShell/PowerShell';
export const API_RELEASES_PWSH = `https://api.github.com/repos/${REPO_PWSH}/releases`;
const HOSTS_PWSH = new Set([
  'api.github.com',
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
]);
const VERSION = /^\d+\.\d+\.\d+$/;
const HUELLA = /^[0-9a-f]{64}$/;
const PLAZO_API_MS = 15_000;
const PLAZO_DESCARGA_MS = 20 * 60_000;
/** Tope del MSI (pesa ~110 MB): una respuesta más grande no es el instalador. */
const MAX_MSI = 400 * 1024 * 1024;

export type ArquitecturaPwsh = 'x64' | 'arm64' | 'x86';

export const permitidoPwsh = (url: string): boolean => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && HOSTS_PWSH.has(u.hostname);
  } catch {
    return false;
  }
};

/** `7.5.4` de `v7.5.4` (solo versiones estables x.y.z). */
export function versionDeEtiqueta(tag: unknown): string | null {
  if (typeof tag !== 'string') return null;
  const v = tag.replace(/^v/, '');
  return VERSION.test(v) ? v : null;
}

/** Compara x.y.z (negativo si a < b). Las partes que falten cuentan como 0. */
export function compararVersiones(a: string, b: string): number {
  const x = a.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const y = b.split('.').map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/** `PowerShell 7.5.4` → `7.5.4`. */
export function versionDeSalidaPwsh(salida: string): string | null {
  return /PowerShell\s+(\d+\.\d+\.\d+)/i.exec(salida)?.[1] ?? null;
}

/** Huella del `hashes.sha256` del release para un archivo (`<hex> *<nombre>`), o null. */
export function huellaDeHashes(texto: string, archivo: string): string | null {
  for (const linea of texto.split(/\r?\n/)) {
    const m = /^([0-9a-fA-F]{64})\s+\*?(\S+)\s*$/.exec(linea.trim());
    if (m && m[2] === archivo) return m[1]!.toLowerCase();
  }
  return null;
}

export const nombreMsiPwsh = (version: string, arq: ArquitecturaPwsh): string =>
  `PowerShell-${version}-win-${arq}.msi`;

interface ActivoRelease {
  name: string;
  url: string;
  digest: string | null;
}
interface ReleasePwsh {
  version: string;
  activos: ActivoRelease[];
}

function leerRelease(x: unknown): ReleasePwsh | null {
  const r = x as Record<string, unknown> | null;
  if (!r || r['prerelease'] === true || r['draft'] === true) return null;
  const version = versionDeEtiqueta(r['tag_name']);
  if (!version || !Array.isArray(r['assets'])) return null;
  const activos: ActivoRelease[] = [];
  for (const a of r['assets'] as unknown[]) {
    const o = a as Record<string, unknown> | null;
    const name = o?.['name'];
    const url = o?.['browser_download_url'];
    const digest = o?.['digest'];
    if (typeof name !== 'string' || typeof url !== 'string' || !permitidoPwsh(url)) continue;
    activos.push({
      name,
      url,
      digest:
        typeof digest === 'string' && /^sha256:[0-9a-f]{64}$/.test(digest) ? digest.slice(7) : null,
    });
  }
  return { version, activos };
}

/** El release estable más nuevo que trae el MSI de esa arquitectura y su `hashes.sha256`. */
export function elegirReleaseMsi(
  releases: unknown,
  arq: ArquitecturaPwsh,
): { version: string; msi: ActivoRelease; hashes: ActivoRelease } | null {
  if (!Array.isArray(releases)) return null;
  const validos = releases
    .map(leerRelease)
    .filter((r): r is ReleasePwsh => r !== null)
    .sort((a, b) => compararVersiones(b.version, a.version));
  for (const r of validos) {
    const msi = r.activos.find((a) => a.name === nombreMsiPwsh(r.version, arq));
    const hashes = r.activos.find((a) => a.name === 'hashes.sha256');
    if (msi && hashes) return { version: r.version, msi, hashes };
  }
  return null;
}

export interface DepsPowerShell7 {
  apps: AppsWinget;
  winget: () => string | null;
  /** pwsh.exe instalado (ruta absoluta) o null. */
  pwsh7: () => Promise<string | null>;
  /** Salida de `pwsh --version` (null si no se pudo). */
  version: (ruta: string) => Promise<string | null>;
  fetch: typeof fetch;
  arquitectura: () => ArquitecturaPwsh;
  /** Carpeta propia de WolfCore Dev donde se deja el MSI (nunca %TEMP%). */
  carpetaDescargas: () => Promise<string>;
  /** `msiexec` elevado (un UAC) que vuelve a comprobar la huella con el archivo bloqueado. */
  instalarMsi: (ruta: string, sha256: string) => Promise<ResultadoEscritura>;
}

export interface EstadoPowerShell7 {
  instalado: boolean;
  ruta: string | null;
  version: string | null;
  /** Última versión estable publicada (null si no se pudo consultar). */
  ultima: string | null;
  desactualizado: boolean;
  /** Cómo se instalaría desde aquí. */
  via: 'winget' | 'msi';
  /** Con winget: el comando exacto y los acuerdos. */
  comando: ComandoAppWinget | null;
}

export interface ResultadoPowerShell7 {
  via: 'winget' | 'msi';
  resultado: ResultadoInstalacionApp['resultado'];
  /** Versión del MSI instalado (vía msi). */
  version?: string;
  salida: string;
}

export class PowerShell7 {
  private instalando = false;

  constructor(private readonly d: DepsPowerShell7) {}

  private async pedirJson(url: string): Promise<unknown> {
    const r = await pedirConSaltos(
      this.d.fetch,
      url,
      {
        headers: { accept: 'application/vnd.github+json', 'user-agent': 'WolfCoreDev' },
        signal: AbortSignal.timeout(PLAZO_API_MS),
      },
      permitidoPwsh,
    );
    if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
    return JSON.parse(await leerAcotado(r, 2 * 1024 * 1024)) as unknown;
  }

  /** Última versión estable (`releases/latest`); null sin red. */
  async ultimaVersion(): Promise<string | null> {
    try {
      const j = (await this.pedirJson(`${API_RELEASES_PWSH}/latest`)) as Record<string, unknown>;
      return versionDeEtiqueta(j?.['tag_name']);
    } catch {
      return null;
    }
  }

  async estado(): Promise<EstadoPowerShell7> {
    const [ruta, ultima] = await Promise.all([
      this.d.pwsh7().catch(() => null),
      this.ultimaVersion(),
    ]);
    const salida = ruta ? await this.d.version(ruta).catch(() => null) : null;
    const version = salida ? versionDeSalidaPwsh(salida) : null;
    const desactualizado =
      ruta !== null &&
      version !== null &&
      ultima !== null &&
      compararVersiones(version, ultima) < 0;
    const via = this.d.winget() ? 'winget' : 'msi';
    return {
      instalado: ruta !== null,
      ruta,
      version,
      ultima,
      desactualizado,
      via,
      comando: via === 'winget' ? comandoAppWinget('pwsh', ruta ? 'upgrade' : 'install') : null,
    };
  }

  /** Instala o actualiza. Exige `confirmado === true`. */
  async instalar(confirmado: unknown): Promise<ResultadoPowerShell7> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    if (this.instalando) {
      throw new ErrorWolf('herramientas.pieza_ocupado', 'Ya hay una instalación en curso.');
    }
    this.instalando = true;
    try {
      if (this.d.winget()) {
        const instalado = (await this.d.pwsh7().catch(() => null)) !== null;
        const r = await this.d.apps.instalar('pwsh', true, instalado ? 'upgrade' : 'install');
        return { via: 'winget', ...r };
      }
      return await this.instalarMsi();
    } finally {
      this.instalando = false;
    }
  }

  /** Vía sin winget: MSI oficial con su huella publicada, y `msiexec` elevado. */
  private async instalarMsi(): Promise<ResultadoPowerShell7> {
    let releases: unknown;
    try {
      releases = await this.pedirJson(`${API_RELEASES_PWSH}?per_page=30`);
    } catch {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        'No se pudo consultar los releases de PowerShell.',
        { servicio: 'PowerShell', version: 'MSI' },
      );
    }
    const elegido = elegirReleaseMsi(releases, this.d.arquitectura());
    if (!elegido) {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        'No hay un MSI de PowerShell para este equipo.',
        { servicio: 'PowerShell', version: 'MSI' },
      );
    }
    const hashes = await leerAcotado(
      await this.descargar(elegido.hashes.url, AbortSignal.timeout(PLAZO_API_MS)),
      1024 * 1024,
    );
    const huella = huellaDeHashes(hashes, elegido.msi.name);
    if (!huella || !HUELLA.test(huella)) {
      throw new ErrorWolf(
        'catalogo.sin_huella',
        'No hay huella publicada para verificar la descarga',
        { servicio: 'PowerShell', version: elegido.version },
      );
    }
    // Si GitHub también publica el digest del archivo, los dos deben decir lo mismo.
    if (elegido.msi.digest && elegido.msi.digest !== huella) {
      throw new ErrorWolf(
        'catalogo.huella_no_coincide',
        'La huella del archivo descargado no coincide.',
      );
    }
    const carpeta = path.join(await this.d.carpetaDescargas(), 'powershell7');
    await mkdir(carpeta, { recursive: true });
    const destino = path.join(carpeta, elegido.msi.name);
    try {
      const calculada = await this.guardar(elegido.msi.url, destino);
      if (calculada !== huella) {
        throw new ErrorWolf(
          'catalogo.huella_no_coincide',
          'La huella del archivo descargado no coincide.',
        );
      }
      const r = await this.d.instalarMsi(destino, huella);
      if (!r.ok) {
        if (r.motivo === 'cancelado' || r.motivo === 'tiempo') {
          throw new ErrorWolf(
            'herramientas.instalacion_cancelada',
            'Se canceló el permiso de administrador: no se instaló nada.',
          );
        }
        const codigo = Number(/(\d+)/.exec(r.detalle ?? '')?.[1] ?? 1);
        throw new ErrorWolf(
          'herramientas.pieza_instalacion_fallo',
          'La instalación no terminó bien.',
          { codigo },
        );
      }
      return {
        via: 'msi',
        resultado: 'instalado',
        version: elegido.version,
        salida: `${elegido.msi.name} (SHA-256 ${huella})`,
      };
    } finally {
      await rm(destino, { force: true }).catch(() => undefined);
    }
  }

  private async descargar(url: string, signal: AbortSignal): Promise<Response> {
    const r = await pedirConSaltos(
      this.d.fetch,
      url,
      { headers: { 'user-agent': 'WolfCoreDev' }, signal },
      permitidoPwsh,
    );
    if (!r.ok || !r.body) throw new Error(`Descarga fallida (${r.status})`);
    return r;
  }

  /** Guarda la descarga con tope de tamaño y devuelve su SHA-256. */
  private async guardar(url: string, destino: string): Promise<string> {
    const r = await this.descargar(url, AbortSignal.timeout(PLAZO_DESCARGA_MS));
    if (Number(r.headers.get('content-length') ?? 0) > MAX_MSI) {
      await r.body?.cancel().catch(() => undefined);
      throw new ErrorWolf('catalogo.respuesta_grande', 'La respuesta pasa del máximo.', {
        maximo: MAX_MSI,
      });
    }
    const hash = createHash('sha256');
    let total = 0;
    const origen = Readable.fromWeb(r.body as unknown as ReadableStreamWeb<Uint8Array>);
    origen.on('data', (c: Buffer) => {
      total += c.length;
      if (total > MAX_MSI) {
        origen.destroy(
          new ErrorWolf('catalogo.respuesta_grande', 'La respuesta pasa del máximo.', {
            maximo: MAX_MSI,
          }),
        );
        return;
      }
      hash.update(c);
    });
    await pipeline(origen, createWriteStream(destino, { flags: 'w', mode: 0o600 }));
    return hash.digest('hex');
  }
}
