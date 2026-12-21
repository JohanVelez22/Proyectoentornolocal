import { sistemaBinarios } from '../plataforma/sistema';
import { chmod, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { catalogo, type VersionDisponible } from '../catalogo/catalogo';
import type { Instalador } from '../catalogo/instalador';
import type { Ejecutor, Plataforma } from '../plataforma/tipos';
import type { Rutas } from '../rutas';
import { compararVersiones } from '../servicios/nginx';
import type { Config } from '../tipos';
import { relativaAlShim } from '../plataforma/win';

export interface DepsComposer {
  rutas: Rutas;
  plataforma: Pick<Plataforma, 'ejecutable'>;
  instalador: Pick<Instalador, 'instalar' | 'instalados'>;
  exec: Ejecutor;
  leerConfig: () => Promise<Config>;
  /** php.ini de la rama (lo genera si falta). */
  asegurarPhpIni: (rama: string) => Promise<string>;
}

/** Rama de PHP: "8.4". Evita que una versión escape de bin/php. */
const RAMA = /^\d+\.\d+$/;

export { relativaAlShim } from '../plataforma/win';

/** Contenido de un shim .cmd (CRLF); `phar` null = php.exe a secas. */
export function shim(php: string, ini: string, phar: string | null): string {
  const extra = phar ? ` "${phar}"` : '';
  return [
    '@echo off',
    'if defined WOLFCORE_PHP goto sitio',
    `"${php}" -c "${ini}"${extra} %*`,
    'exit /b %ERRORLEVEL%',
    ':sitio',
    `"%WOLFCORE_PHP%" -c "%WOLFCORE_PHPINI%"${extra} %*`,
    'exit /b %ERRORLEVEL%',
    '',
  ].join('\r\n');
}

const COMILLA = '\u0027';

/** El mismo atajo para `sh` (Linux y macOS), con las rutas relativas a su carpeta. */
export function shimSh(php: string, ini: string, phar: string | null): string {
  // Entre comillas simples; una comilla dentro del nombre se cierra, se escapa y se vuelve a abrir.
  const c = (r: string): string =>
    `"$dir"/${COMILLA}${r.replaceAll(COMILLA, `${COMILLA}\\${COMILLA}${COMILLA}`)}${COMILLA}`;
  const extra = phar ? ` ${c(phar)}` : '';
  return [
    '#!/bin/sh',
    'dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)',
    `if [ -n "$WOLFCORE_PHP" ]; then exec "$WOLFCORE_PHP" -c "$WOLFCORE_PHPINI"${extra} "$@"; fi`,
    `exec ${c(php)} -c ${c(ini)}${extra} "$@"`,
    '',
  ].join('\n');
}

export class Composer {
  constructor(private readonly d: DepsComposer) {}

  /** Descarga composer.phar (SHA-256 verificado) y regenera los shims si ya hay PHP. */
  async instalar(viva: VersionDisponible | null = null): Promise<void> {
    const fija = catalogo.composer[0];
    const v = viva ?? (fija ? { servicio: 'composer' as const, ...fija } : null);
    if (!v) throw new Error('Composer no está en el catálogo');
    await this.d.instalador.instalar(v);
    const php = await this.phpPorDefecto();
    if (php) await this.crearShims(php);
  }

  /** La rama configurada si está instalada; si no, la más reciente; null si no hay PHP. */
  async phpPorDefecto(): Promise<string | null> {
    const cfg = await this.d.leerConfig();
    const instaladas = await this.d.instalador.instalados('php');
    const elegida = cfg.herramientas.phpPorDefecto;
    if (elegida && instaladas.includes(elegida)) return elegida;
    return [...instaladas].sort(compararVersiones).at(-1) ?? null;
  }

  /**
   * composer.phar de la versión predeterminada (si está instalada) o de la más nueva; null si
   * Composer no está instalado.
   */
  async rutaPhar(): Promise<string | null> {
    const instaladas = await this.d.instalador.instalados('composer');
    const elegida = (await this.d.leerConfig()).catalogo.predeterminadas.composer;
    const v =
      elegida && instaladas.includes(elegida)
        ? elegida
        : [...instaladas].sort(compararVersiones).at(-1);
    return v ? path.join(this.d.rutas.bin('composer', v), 'composer.phar') : null;
  }

  private phpExe(rama: string): string {
    if (!RAMA.test(rama)) throw new Error(`Versión de PHP no válida: ${rama}`);
    return path.join(this.d.rutas.bin('php', rama), this.d.plataforma.ejecutable('php'));
  }

  async version(): Promise<string | null> {
    const php = await this.phpPorDefecto();
    const phar = await this.rutaPhar();
    if (!php || !phar) return null;
    const ini = await this.d.asegurarPhpIni(php);
    const r = await this.d.exec(this.phpExe(php), ['-c', ini, phar, '--version'], {
      timeoutMs: 30_000,
    });
    if (r.codigo !== 0) return null;
    return /Composer version (\S+)/.exec(r.stdout)?.[1] ?? null;
  }

  async actualizar(): Promise<string> {
    const php = await this.phpPorDefecto();
    const phar = await this.rutaPhar();
    if (!php || !phar) throw new Error('Instale PHP y Composer antes de actualizar.');
    const ini = await this.d.asegurarPhpIni(php);
    const r = await this.d.exec(this.phpExe(php), ['-c', ini, phar, 'self-update'], {
      timeoutMs: 120_000,
    });
    if (r.codigo !== 0) {
      throw new Error(`No se pudo actualizar Composer. ${(r.stderr || r.stdout).trim()}`.trim());
    }
    return r.stdout.trim();
  }

  /**
   * Escribe tools/bin/php.cmd y, si Composer está instalado, tools/bin/composer.cmd. Prefieren el
   * PHP y el php.ini del sitio (WOLFCORE_PHP / WOLFCORE_PHPINI, que fija la terminal del sitio);
   * si no están definidos, usan el PHP por defecto y su php.ini. Las rutas van relativas al shim
   * (%~dp0): cmd.exe lee el .cmd con la página de códigos OEM y una ruta absoluta con tildes o ñ
   * (una carpeta de usuario "José") llegaría estropeada.
   */
  async crearShims(phpPorDefecto: string): Promise<void> {
    const dir = this.d.rutas.herramientas('bin');
    if (sistemaBinarios() !== 'win32') return this.crearShimsSh(dir, phpPorDefecto);
    const php = relativaAlShim(dir, this.phpExe(phpPorDefecto));
    const ini = relativaAlShim(dir, await this.d.asegurarPhpIni(phpPorDefecto));
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'php.cmd'), shim(php, ini, null), 'utf8');
    const phar = await this.rutaPhar();
    if (phar) {
      const rel = relativaAlShim(dir, phar);
      await writeFile(path.join(dir, 'composer.cmd'), shim(php, ini, rel), 'utf8');
    }
  }

  private async crearShimsSh(dir: string, rama: string): Promise<void> {
    const php = path.relative(dir, this.phpExe(rama));
    const ini = path.relative(dir, await this.d.asegurarPhpIni(rama));
    await mkdir(dir, { recursive: true });
    const escribir = async (nombre: string, texto: string): Promise<void> => {
      await writeFile(path.join(dir, nombre), texto, 'utf8');
      await chmod(path.join(dir, nombre), 0o755);
    };
    await escribir('php', shimSh(php, ini, null));
    const phar = await this.rutaPhar();
    if (phar) await escribir('composer', shimSh(php, ini, path.relative(dir, phar)));
  }

  /** Regenera los shims con el PHP por defecto actual (tras cambiarlo o instalar PHP/Composer). */
  async sincronizarShims(): Promise<void> {
    const php = await this.phpPorDefecto();
    if (php) await this.crearShims(php);
  }
}
