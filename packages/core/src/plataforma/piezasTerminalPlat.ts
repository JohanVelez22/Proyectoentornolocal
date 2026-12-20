import { execFile, spawn } from 'node:child_process';
import { entornoWindowsPowerShell } from './entornoPowerShell';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { crearLectorProgreso, type AvanceHerramienta } from '../herramientas/lectorProgreso';
import { powershellSistema, rutaPerfilPowerShell } from './ohMyPoshWin';
import { esRutaDeUnidad } from './raizSistema';
import { sistemaActual } from './sistema';
import { rutaWinget } from './winget';

/**
 * Lo que depende del sistema en «Personalizar terminal» y «Utilidades de terminal»: qué gestores
 * de paquetes hay (por RUTA ABSOLUTA, nunca por el PATH), dónde viven los módulos de PowerShell,
 * en qué carpetas un ejecutable es de fiar como para pedirle `--version`, y los argumentos de
 * PowerShell para `Install-Module`. Solo consulta; lo único que ejecuta es `<programa> --version`
 * dentro de una carpeta de confianza (con plazo y sin shell).
 */
export type SistemaPiezas = 'windows' | 'linux' | 'macos';

export function sistemaPiezas(): SistemaPiezas {
  const s = sistemaActual();
  return s === 'win32' ? 'windows' : s === 'darwin' ? 'macos' : 'linux';
}

export interface GestoresLocales {
  winget: string | null;
  brew: string | null;
  apt: string | null;
  dnf: string | null;
  pacman: string | null;
  sudo: string | null;
}

const primera = (rutas: readonly string[], existe: (r: string) => boolean): string | null =>
  rutas.find((r) => existe(r)) ?? null;

/** Gestores de este equipo por su ruta fija (sin buscar en el PATH). */
export function gestoresLocales(
  sistema: SistemaPiezas,
  entorno: NodeJS.ProcessEnv,
  existe: (r: string) => boolean = existsSync,
): GestoresLocales {
  if (sistema === 'windows') {
    return {
      winget: rutaWinget(entorno),
      brew: null,
      apt: null,
      dnf: null,
      pacman: null,
      sudo: null,
    };
  }
  return {
    winget: null,
    brew: primera(
      ['/opt/homebrew/bin/brew', '/usr/local/bin/brew', '/home/linuxbrew/.linuxbrew/bin/brew'],
      existe,
    ),
    apt: sistema === 'linux' ? primera(['/usr/bin/apt-get'], existe) : null,
    dnf: sistema === 'linux' ? primera(['/usr/bin/dnf'], existe) : null,
    pacman: sistema === 'linux' ? primera(['/usr/bin/pacman'], existe) : null,
    sudo: primera(['/usr/bin/sudo', '/bin/sudo'], existe),
  };
}

/** Carpetas donde winget deja los programas portátiles del usuario (se buscan tras el PATH). */
export function carpetasExtraEjecutables(
  sistema: SistemaPiezas,
  entorno: NodeJS.ProcessEnv,
): string[] {
  if (sistema === 'windows') {
    const local = entorno.LOCALAPPDATA;
    return local && esRutaDeUnidad(local)
      ? [path.win32.join(local, 'Microsoft', 'WinGet', 'Links')]
      : [];
  }
  return [
    '/opt/homebrew/bin',
    '/usr/local/bin',
    '/home/linuxbrew/.linuxbrew/bin',
    '/usr/bin',
    '/bin',
  ];
}

/**
 * Carpetas donde un ejecutable lo dejó un gestor oficial: solo a esos se les pide `--version`
 * (un programa cualquiera del PATH no se ejecuta solo para mostrar su versión).
 */
export function raicesConfiables(sistema: SistemaPiezas, entorno: NodeJS.ProcessEnv): string[] {
  if (sistema !== 'windows') {
    return ['/usr/bin', '/bin', '/usr/local/bin', '/opt/homebrew', '/home/linuxbrew/.linuxbrew'];
  }
  const r: string[] = [];
  const local = entorno.LOCALAPPDATA;
  if (local && esRutaDeUnidad(local)) r.push(path.win32.join(local, 'Microsoft', 'WinGet'));
  for (const v of [entorno.ProgramFiles, entorno['ProgramFiles(x86)']]) {
    if (v && esRutaDeUnidad(v)) r.push(v);
  }
  return r;
}

const dentro = (sistema: SistemaPiezas, carpeta: string, ruta: string): boolean => {
  const m = sistema === 'windows' ? path.win32 : path.posix;
  const rel = m.relative(carpeta, ruta);
  const comparable = sistema === 'windows' ? rel.toLowerCase() : rel;
  return comparable !== '' && !comparable.startsWith('..') && !m.isAbsolute(comparable);
};

export type EjecutarCorto = (
  archivo: string,
  args: string[],
  plazoMs: number,
) => Promise<{ codigo: number; salida: string }>;

export const ejecutarCorto = (
  archivo: string,
  args: string[],
  plazoMs: number,
  /** El proceso ya nació: para atarlo a la vida de la app. */
  alNacer?: (pid: number) => void,
): ReturnType<EjecutarCorto> =>
  new Promise((resolver) => {
    const hijo = execFile(
      archivo,
      args,
      {
        windowsHide: true,
        timeout: plazoMs,
        maxBuffer: 1024 * 1024,
        encoding: 'utf8',
        env: entornoWindowsPowerShell(archivo, process.env) ?? process.env,
      },
      (e, salida, errores) => {
        const codigo = e ? (typeof e.code === 'number' ? e.code : 1) : 0;
        resolver({
          codigo,
          salida: `${salida ?? ''}${errores ? `\n${errores}` : ''}`.slice(-8000),
        });
      },
    );
    if (hijo.pid !== undefined) alNacer?.(hijo.pid);
  });

/**
 * Como `ejecutarCorto` (mismo contrato: nunca rechaza), pero sin esperar al final para enterarse
 * de nada: lee la salida a medida que llega y avisa del avance (fase, porcentaje y bytes) con
 * `alAvance`. Sin shell; si pasa el plazo, se corta el proceso.
 */
export const ejecutarConProgreso = (
  archivo: string,
  args: string[],
  plazoMs: number,
  alAvance: (a: AvanceHerramienta) => void,
): Promise<{ codigo: number; salida: string }> =>
  new Promise((resolver) => {
    const lector = crearLectorProgreso();
    let salida = '';
    let terminado = false;
    const fin = (codigo: number): void => {
      if (terminado) return;
      terminado = true;
      clearTimeout(reloj);
      resolver({ codigo, salida: salida.slice(-8000) });
    };
    let hijo: ReturnType<typeof spawn>;
    try {
      hijo = spawn(archivo, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch {
      resolver({ codigo: 1, salida: '' });
      return;
    }
    const reloj = setTimeout(() => {
      hijo.kill();
      fin(1);
    }, plazoMs);
    const trozo = (b: Buffer): void => {
      const t = b.toString('utf8');
      salida = (salida + t).slice(-16_000);
      const a = lector.alimentar(t);
      if (a) alAvance(a);
    };
    hijo.stdout?.on('data', trozo);
    hijo.stderr?.on('data', trozo);
    hijo.once('error', () => fin(1));
    hijo.once('close', (codigo) => fin(codigo ?? 1));
  });

/** Como `ejecutarCorto`, con el entorno COMPLETO del hijo dado (sin heredar el de la app). */
export const ejecutarConEntorno = (
  archivo: string,
  args: string[],
  plazoMs: number,
  env: NodeJS.ProcessEnv,
): Promise<{ codigo: number; salida: string }> =>
  new Promise((resolver) => {
    execFile(
      archivo,
      args,
      { windowsHide: true, timeout: plazoMs, maxBuffer: 1024 * 1024, encoding: 'utf8', env },
      (e, salida, errores) => {
        const codigo = e ? (typeof e.code === 'number' ? e.code : 1) : 0;
        resolver({
          codigo,
          salida: `${salida ?? ''}${errores ? `\n${errores}` : ''}`.slice(-8000),
        });
      },
    );
  });

/** `x.y[.z]` de la salida de `--version`; null si no hay. */
export function versionDeSalida(salida: string): string | null {
  const m = /(\d+\.\d+(?:\.\d+)?)/.exec(salida);
  return m ? m[1]! : null;
}

/** Versión de un ejecutable de confianza (`--version`, 5 s); null fuera de las carpetas de confianza. */
export async function versionEjecutable(
  ruta: string,
  sistema: SistemaPiezas,
  entorno: NodeJS.ProcessEnv,
  ejecutar: EjecutarCorto = ejecutarCorto,
): Promise<string | null> {
  if (!raicesConfiables(sistema, entorno).some((c) => dentro(sistema, c, ruta))) return null;
  try {
    const r = await ejecutar(ruta, ['--version'], 5000);
    return r.codigo === 0 ? versionDeSalida(r.salida.split(/\r?\n/).slice(0, 3).join(' ')) : null;
  } catch {
    return null;
  }
}

/** Carpetas de módulos de PowerShell del usuario y del sistema (para ver versiones sin ejecutarlo). */
export function carpetasModulosPs(documentos: string | null, entorno: NodeJS.ProcessEnv): string[] {
  const r: string[] = [];
  if (documentos) {
    r.push(path.win32.join(documentos, 'PowerShell', 'Modules'));
    r.push(path.win32.join(documentos, 'WindowsPowerShell', 'Modules'));
  }
  for (const v of [entorno.ProgramFiles]) {
    if (v && esRutaDeUnidad(v)) {
      r.push(path.win32.join(v, 'WindowsPowerShell', 'Modules'));
      r.push(path.win32.join(v, 'PowerShell', '7', 'Modules'));
    }
  }
  const raiz = entorno.SystemRoot;
  if (raiz && esRutaDeUnidad(raiz)) {
    r.push(path.win32.join(raiz, 'System32', 'WindowsPowerShell', 'v1.0', 'Modules'));
  }
  return r;
}

/** Ruta del perfil `CurrentUserCurrentHost` (pwsh7 / ps5) bajo Documentos. */
export const rutaPerfilPs = (documentos: string, id: 'pwsh7' | 'ps5'): string =>
  rutaPerfilPowerShell(documentos, id);

const MODULO_VALIDO = /^[A-Za-z0-9][A-Za-z0-9._-]{0,60}$/;

/**
 * PowerShell para `Install-Module`: el de la ruta absoluta de PowerShell 7 si está (trae
 * PowerShellGet al día) o el Windows PowerShell del sistema. Sin perfil y sin preguntas; el
 * nombre del módulo sale del catálogo y se valida.
 */
export function comandoInstalarModulo(
  modulo: string,
  argsModulo: readonly string[],
  entorno: NodeJS.ProcessEnv,
  pwsh7: string | null,
): { ejecutable: string; args: string[] } {
  if (!MODULO_VALIDO.test(modulo)) throw new Error('Módulo no válido');
  const partes = argsModulo.map((a) => (a.startsWith('-') ? a : `'${a.replace(/'/g, "''")}'`));
  return {
    ejecutable: pwsh7 ?? powershellSistema(entorno),
    args: [
      '-NoProfile',
      '-NonInteractive',
      '-NoLogo',
      '-Command',
      `Install-Module ${partes.join(' ')}`,
    ],
  };
}

/** Nombre del ejecutable de este sistema (`fzf` → `fzf.exe` en Windows). */
export const nombreEjecutablePiezas = (base: string, sistema: SistemaPiezas): string =>
  sistema === 'windows' && !/\.exe$/i.test(base) ? `${base}.exe` : base;

/** Busca un ejecutable en el PATH y en las carpetas extra, solo en rutas absolutas. */
export function buscarEjecutablePiezas(
  base: string,
  sistema: SistemaPiezas,
  entorno: NodeJS.ProcessEnv,
  existe: (r: string) => boolean = existsSync,
): string | null {
  const m = sistema === 'windows' ? path.win32 : path.posix;
  const clave = Object.keys(entorno).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
  const sep = sistema === 'windows' ? ';' : ':';
  const dirs = [
    ...(entorno[clave] ?? '').split(sep).map((d) => d.trim().replace(/^"|"$/g, '')),
    ...carpetasExtraEjecutables(sistema, entorno),
  ].filter((d) => (sistema === 'windows' ? /^[A-Za-z]:[\\/]/.test(d) : d.startsWith('/')));
  const nombre = nombreEjecutablePiezas(base, sistema);
  for (const d of dirs) {
    const r = m.join(d, nombre);
    if (existe(r)) return r;
  }
  return null;
}
