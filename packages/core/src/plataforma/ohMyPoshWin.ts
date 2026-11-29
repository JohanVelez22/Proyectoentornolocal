import { execFile } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { esRutaDeUnidad, raizSistema } from './raizSistema';

/**
 * Lecturas de Windows para «Oh My Posh guiado» (F6). Solo consultan: ni ejecutan el `$PROFILE`
 * (PowerShell siempre con `-NoProfile`) ni escriben nada.
 */

const PLAZO_MS = 8000;

/** Perfiles de PowerShell que se pueden editar: nombre de la marca y carpeta bajo Documentos. */
export const PERFILES_POWERSHELL = {
  pwsh7: { nombre: 'PowerShell 7', carpeta: 'PowerShell' },
  ps5: { nombre: 'Windows PowerShell', carpeta: 'WindowsPowerShell' },
} as const;
export type IdPerfilPowerShellWin = keyof typeof PERFILES_POWERSHELL;
export const ARCHIVO_PERFIL = 'Microsoft.PowerShell_profile.ps1';

/** Ruta del perfil `CurrentUserCurrentHost` de ese PowerShell bajo Documentos (solo se calcula). */
export function rutaPerfilPowerShell(documentos: string, id: IdPerfilPowerShellWin): string {
  return path.win32.join(documentos, PERFILES_POWERSHELL[id].carpeta, ARCHIVO_PERFIL);
}

/** Windows PowerShell 5 del sistema, por ruta absoluta. */
export function powershellSistema(entorno: NodeJS.ProcessEnv): string {
  return path.win32.join(
    raizSistema(entorno),
    'System32',
    'WindowsPowerShell',
    'v1.0',
    'powershell.exe',
  );
}

export type EjecutarSalida = (archivo: string, args: string[], plazoMs: number) => Promise<string>;

const ejecutarReal: EjecutarSalida = (archivo, args, plazoMs) =>
  new Promise((resolver, rechazar) => {
    execFile(
      archivo,
      args,
      { windowsHide: true, timeout: plazoMs, maxBuffer: 64 * 1024, encoding: 'utf8' },
      (e, salida) => (e ? rechazar(e) : resolver(salida)),
    );
  });

/**
 * Carpeta «Documentos» real del usuario (puede estar redirigida a OneDrive). Se pregunta a
 * `[Environment]::GetFolderPath('MyDocuments')` con `-NoProfile`; si falla o la respuesta no es una
 * ruta con unidad, se usa `<USERPROFILE>\Documents`. null si no hay ninguna.
 */
export async function carpetaDocumentos(
  entorno: NodeJS.ProcessEnv = process.env,
  ejecutar: EjecutarSalida = ejecutarReal,
): Promise<string | null> {
  try {
    const salida = await ejecutar(
      powershellSistema(entorno),
      [
        '-NoProfile',
        '-NonInteractive',
        '-NoLogo',
        '-Command',
        "[Console]::Out.Write([Environment]::GetFolderPath('MyDocuments'))",
      ],
      PLAZO_MS,
    );
    const r = salida.trim();
    if (esRutaDeUnidad(r)) return r;
  } catch {
    /* se usa la carpeta por convención */
  }
  const inicio = entorno.USERPROFILE;
  return inicio && esRutaDeUnidad(inicio) ? path.win32.join(inicio, 'Documents') : null;
}

/** Nombres de los archivos de fuentes instaladas (por usuario y del sistema). Solo mira nombres. */
export async function fuentesInstaladas(
  entorno: NodeJS.ProcessEnv = process.env,
): Promise<string[]> {
  const carpetas: string[] = [];
  if (entorno.LOCALAPPDATA && esRutaDeUnidad(entorno.LOCALAPPDATA)) {
    carpetas.push(path.win32.join(entorno.LOCALAPPDATA, 'Microsoft', 'Windows', 'Fonts'));
  }
  carpetas.push(path.win32.join(raizSistema(entorno), 'Fonts'));
  const nombres: string[] = [];
  for (const c of carpetas) {
    nombres.push(...(await readdir(c).catch(() => [] as string[])));
  }
  return nombres;
}

/**
 * ¿Hay una Nerd Font? Los archivos de las Nerd Fonts llevan «NerdFont», «NFM», «NFP» o «NF» en
 * el nombre (p. ej. `MesloLGMNerdFont-Regular.ttf`, `CaskaydiaCoveNFM-Regular.ttf`).
 */
export function hayNerdFont(nombres: readonly string[]): boolean {
  return nombres.some((n) => /nerd ?font|NF[MP]?[-.]/i.test(n));
}
