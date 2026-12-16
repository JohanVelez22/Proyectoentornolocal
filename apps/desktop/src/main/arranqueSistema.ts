import type { EstadoArranqueSistema } from '../shared/api';

/**
 * «Iniciar WolfCore Dev al encender el equipo» (P4). Todo ocurre en la sesión del usuario: el
 * elemento de inicio de Electron (en Windows, la clave Run del usuario) y nada de servicios de
 * Windows ni de UAC. Apagado por defecto.
 *
 * - Windows: el elemento lleva `--en-bandeja` cuando se pide abrir minimizada en la bandeja.
 * - macOS: «Abrir oculta» del elemento de inicio.
 * - Linux: Electron no ofrece elemento de inicio: la opción no se muestra.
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
}

export interface ArranqueSistema {
  estado(): EstadoArranqueSistema;
  /** Activa o desactiva el inicio con el equipo; `enBandeja` decide cómo se abre. */
  fijar(activo: boolean, enBandeja: boolean): EstadoArranqueSistema;
}

export const sistemaSoportaInicio = (p: NodeJS.Platform): boolean =>
  p === 'win32' || p === 'darwin';

export function crearArranqueSistema(d: DepsArranqueSistema): ArranqueSistema {
  const soportado = sistemaSoportaInicio(d.plataforma);
  const real = soportado && d.empaquetada;
  let memoria = false;
  const variantes: string[][] = [[], [ARG_EN_BANDEJA]];

  const opciones = (args: string[]): { path: string; args: string[] } =>
    d.plataforma === 'win32'
      ? { path: d.ejecutable, args }
      : ({} as { path: string; args: string[] });

  function activo(): boolean {
    if (!soportado) return false;
    if (!real) return memoria;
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
