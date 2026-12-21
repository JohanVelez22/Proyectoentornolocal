import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { EstadoArranqueSistema } from '../shared/api';

/**
 * «Iniciar WolfCore Dev al encender el equipo» (P4). Todo ocurre en la sesión del usuario: el
 * elemento de inicio de Electron (en Windows, la clave Run del usuario) y nada de servicios de
 * Windows ni de UAC. Apagado por defecto.
 *
 * - Windows: el elemento lleva `--en-bandeja` cuando se pide abrir minimizada en la bandeja.
 * - macOS: «Abrir oculta» del elemento de inicio.
 * - Linux: un `.desktop` en la carpeta de inicio del usuario (`~/.config/autostart`), la forma
 *   común a GNOME, KDE y los demás escritorios.
 * - Sin empaquetar (desarrollo, pruebas): no se escribe nada en el sistema; el estado es de
 *   memoria, para poder ver y probar la pantalla sin dejar entradas que apunten a Electron.
 */

/** Argumento de lanzamiento: la ventana se queda oculta y la app vive en la bandeja. */
export const ARG_EN_BANDEJA = '--en-bandeja';

export const abrirEnBandejaPorArgs = (argv: readonly string[]): boolean =>
  argv.includes(ARG_EN_BANDEJA);

/** Lo mínimo que se usa de `app` de Electron (así se prueba sin Electron). */
export interface AppInicio {
  getLoginItemSettings(o?: { path?: string; args?: string[] }): { openAtLogin: boolean };
  setLoginItemSettings(o: {
    openAtLogin: boolean;
    openAsHidden?: boolean;
    path?: string;
    args?: string[];
  }): void;
}

export interface DepsArranqueSistema {
  plataforma: NodeJS.Platform;
  empaquetada: boolean;
  app: AppInicio;
  /** Ejecutable de la app instalada (`process.execPath`). */
  ejecutable: string;
  /** Linux: carpeta de inicio del usuario (`~/.config/autostart`). */
  carpetaInicio?: string;
}

/** El ejecutable que debe quedar guardado: el del AppImage se monta en una carpeta temporal. */
export const ejecutableEstable = (exe: string, env: NodeJS.ProcessEnv): string =>
  env.APPIMAGE && path.isAbsolute(env.APPIMAGE) ? env.APPIMAGE : exe;

/** `~/.config/autostart`, o la que diga XDG_CONFIG_HOME. */
export const carpetaInicioLinux = (home: string, env: NodeJS.ProcessEnv): string =>
  path.join(
    env.XDG_CONFIG_HOME && path.isAbsolute(env.XDG_CONFIG_HOME)
      ? env.XDG_CONFIG_HOME
      : path.join(home, '.config'),
    'autostart',
  );

export const ARCHIVO_INICIO_LINUX = 'wolfcore-dev.desktop';

/** La entrada de inicio de Linux; la ruta va entre comillas con las reglas de `Exec`. */
export function entradaInicioLinux(exe: string, enBandeja: boolean): string {
  if (/[\r\n]/.test(exe)) throw new Error('Ruta de la aplicación no válida.');
  // Primero las reglas de las comillas de `Exec` y después las de los valores del archivo.
  const ruta = exe
    .replace(/[\\"`$]/g, '\\$&')
    .replace(/%/g, '%%')
    .replace(/\\/g, '\\\\');
  return [
    '[Desktop Entry]',
    'Type=Application',
    'Name=WolfCore Dev',
    `Exec="${ruta}"${enBandeja ? ` ${ARG_EN_BANDEJA}` : ''}`,
    'Terminal=false',
    'X-GNOME-Autostart-enabled=true',
    '',
  ].join('\n');
}

export interface ArranqueSistema {
  estado(): EstadoArranqueSistema;
  /** Activa o desactiva el inicio con el equipo; `enBandeja` decide cómo se abre. */
  fijar(activo: boolean, enBandeja: boolean): EstadoArranqueSistema;
}

export const sistemaSoportaInicio = (p: NodeJS.Platform): boolean =>
  p === 'win32' || p === 'darwin' || p === 'linux';

export function crearArranqueSistema(d: DepsArranqueSistema): ArranqueSistema {
  const soportado = sistemaSoportaInicio(d.plataforma);
  const real = soportado && d.empaquetada;
  const archivoLinux =
    d.plataforma === 'linux' && d.carpetaInicio
      ? path.join(d.carpetaInicio, ARCHIVO_INICIO_LINUX)
      : null;
  let memoria = false;
  const variantes: string[][] = [[], [ARG_EN_BANDEJA]];

  const opciones = (args: string[]): { path: string; args: string[] } =>
    d.plataforma === 'win32'
      ? { path: d.ejecutable, args }
      : ({} as { path: string; args: string[] });

  function activo(): boolean {
    if (!soportado) return false;
    if (!real) return memoria;
    if (d.plataforma === 'linux') return archivoLinux !== null && existsSync(archivoLinux);
    try {
      // Con Windows, el elemento se lee con los mismos argumentos con que se escribió.
      return d.plataforma === 'win32'
        ? variantes.some((a) => d.app.getLoginItemSettings(opciones(a)).openAtLogin)
        : d.app.getLoginItemSettings().openAtLogin;
    } catch {
      return false;
    }
  }

  const estado = (): EstadoArranqueSistema => ({
    soportado,
    activo: activo(),
    simulado: soportado && !real,
  });

  return {
    estado,
    fijar(valor, enBandeja) {
      if (!soportado) return estado();
      if (!real) {
        memoria = valor;
        return estado();
      }
      if (d.plataforma === 'linux') {
        if (!archivoLinux) return estado();
        if (valor) {
          mkdirSync(path.dirname(archivoLinux), { recursive: true });
          writeFileSync(archivoLinux, entradaInicioLinux(d.ejecutable, enBandeja), 'utf8');
        } else rmSync(archivoLinux, { force: true });
        return estado();
      }
      // Se quita cualquiera de las dos formas y se escribe la elegida: nunca quedan dos.
      if (d.plataforma === 'win32') {
        for (const a of variantes)
          d.app.setLoginItemSettings({ openAtLogin: false, ...opciones(a) });
        if (valor) {
          d.app.setLoginItemSettings({
            openAtLogin: true,
            ...opciones(enBandeja ? [ARG_EN_BANDEJA] : []),
          });
        }
      } else {
        d.app.setLoginItemSettings({ openAtLogin: valor, openAsHidden: valor && enBandeja });
      }
      return estado();
    },
  };
}
