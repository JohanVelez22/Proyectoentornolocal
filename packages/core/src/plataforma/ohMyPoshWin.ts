import { execFile } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { esRutaDeUnidad, raizSistema, rutaSistema32 } from './raizSistema';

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
  return path.join(documentos, PERFILES_POWERSHELL[id].carpeta, ARCHIVO_PERFIL);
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

export const ejecutarSalida: EjecutarSalida = (archivo, args, plazoMs) =>
  new Promise((resolver, rechazar) => {
    execFile(
      archivo,
      args,
      { windowsHide: true, timeout: plazoMs, maxBuffer: 1024 * 1024, encoding: 'utf8' },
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
  ejecutar: EjecutarSalida = ejecutarSalida,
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

const CLAVE_FUENTES_HKCU = 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts';
const CLAVE_FUENTES_HKLM = 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts';

/** Nombres y archivos de una consulta `reg query` (valor «Nombre (TrueType)  REG_SZ  archivo»). */
function nombresDeRegistro(salida: string): string[] {
  const nombres: string[] = [];
  for (const linea of salida.split(/\r?\n/)) {
    const m = /^\s+(.+?)\s{2,}REG_\w+\s+(.*)$/.exec(linea);
    if (!m) continue;
    nombres.push(m[1]!.trim());
    const dato = m[2]!.trim();
    if (dato) nombres.push(path.win32.basename(dato));
  }
  return nombres;
}

/**
 * Nombres de las fuentes instaladas: archivos de las carpetas (usuario y sistema) y valores del
 * registro de fuentes de HKCU y HKLM (solo lectura con `reg.exe` del sistema). Las fuentes
 * instaladas por usuario viven en HKCU, no en la carpeta Fonts del sistema.
 */
export async function fuentesInstaladas(
  entorno: NodeJS.ProcessEnv = process.env,
  ejecutar: EjecutarSalida = ejecutarSalida,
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
  const reg = rutaSistema32(entorno, 'reg.exe');
  for (const clave of [CLAVE_FUENTES_HKCU, CLAVE_FUENTES_HKLM]) {
    const salida = await ejecutar(reg, ['query', clave], PLAZO_MS).catch(() => '');
    nombres.push(...nombresDeRegistro(salida));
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

export interface EstadoPolitica {
  /** Política efectiva de esta sesión de PowerShell (la que decide si corre el perfil). */
  efectiva: string;
  /** Lo que hay en el ámbito CurrentUser (solo el usuario actual). */
  currentUser: string;
  /** Con esa política el perfil NO se ejecuta (Restricted o AllSigned). */
  bloquea: boolean;
  /** Una directiva de grupo (MachinePolicy o UserPolicy) la fija: la app no puede cambiarla. */
  porDirectiva: boolean;
  /** Bloquea y se puede arreglar solo en CurrentUser, sin administrador. */
  puedeCorregir: boolean;
  /**
   * El cambio rebaja una política más estricta que la de fábrica (AllSigned, o LocalMachine/CurrentUser
   * ya definidos): la confirmación lo avisa de forma explícita.
   */
  rebaja: boolean;
}

const POLITICAS_QUE_BLOQUEAN = new Set(['restricted', 'allsigned']);

/** Interpreta la salida de `Efectiva=…` y `Ámbito=…`; null si no se entiende. */
export function evaluarPolitica(salida: string): EstadoPolitica | null {
  const v = new Map<string, string>();
  for (const l of salida.split(/\r?\n/)) {
    const m = /^([A-Za-z]+)=([A-Za-z]+)\s*$/.exec(l.trim());
    if (m) v.set(m[1]!, m[2]!);
  }
  const efectiva = v.get('Efectiva');
  if (!efectiva) return null;
  const definido = (k: string): boolean => {
    const x = v.get(k);
    return x !== undefined && x !== 'Undefined';
  };
  const bloquea = POLITICAS_QUE_BLOQUEAN.has(efectiva.toLowerCase());
  const porDirectiva = definido('MachinePolicy') || definido('UserPolicy');
  const puedeCorregir = bloquea && !porDirectiva;
  const rebaja =
    puedeCorregir &&
    (efectiva.toLowerCase() === 'allsigned' || definido('CurrentUser') || definido('LocalMachine'));
  return {
    efectiva,
    currentUser: v.get('CurrentUser') ?? 'Undefined',
    bloquea,
    porDirectiva,
    puedeCorregir,
    rebaja,
  };
}

/** Lee la política de ejecución (solo lectura, PowerShell del sistema con `-NoProfile`). */
export async function leerPolitica(
  entorno: NodeJS.ProcessEnv = process.env,
  ejecutar: EjecutarSalida = ejecutarSalida,
): Promise<EstadoPolitica | null> {
  try {
    const salida = await ejecutar(
      powershellSistema(entorno),
      [
        '-NoProfile',
        '-NonInteractive',
        '-NoLogo',
        '-Command',
        '[Console]::Out.Write(\'Efectiva=\' + (Get-ExecutionPolicy) + "`n"); Get-ExecutionPolicy -List | ForEach-Object { [Console]::Out.Write($_.Scope.ToString() + \'=\' + $_.ExecutionPolicy.ToString() + "`n") }',
      ],
      PLAZO_MS,
    );
    return evaluarPolitica(salida);
  } catch {
    return null;
  }
}

/**
 * Pone RemoteSigned SOLO en el ámbito CurrentUser (sin administrador). Nunca LocalMachine. Quien
 * llama ya pidió la confirmación explícita de la persona.
 */
export async function ponerPoliticaCurrentUser(
  entorno: NodeJS.ProcessEnv = process.env,
  ejecutar: EjecutarSalida = ejecutarSalida,
): Promise<void> {
  await ejecutar(
    powershellSistema(entorno),
    [
      '-NoProfile',
      '-NonInteractive',
      '-NoLogo',
      '-Command',
      'Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force',
    ],
    PLAZO_MS,
  );
}

/**
 * `oh-my-posh font install meslo` con el programa ya verificado (ruta absoluta y nombre exacto),
 * sin administrador: la fuente queda para el usuario actual. Argumentos fijos.
 */
export async function instalarFuenteMeslo(
  ejecutable: string,
  ejecutar: EjecutarSalida = ejecutarSalida,
): Promise<void> {
  if (
    !esRutaDeUnidad(ejecutable) ||
    path.win32.basename(ejecutable).toLowerCase() !== 'oh-my-posh.exe'
  ) {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: ejecutable', {
      campo: 'ejecutable',
    });
  }
  await ejecutar(ejecutable, ['font', 'install', 'meslo'], 5 * 60_000);
}
