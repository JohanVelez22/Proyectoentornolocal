import path from 'node:path';
import { esRutaDeUnidad } from './raizSistema';

/**
 * Antivirus del equipo para «Revisar archivo»: DÓNDE está y con QUÉ argumentos se le pide revisar
 * un archivo. Aquí no se ejecuta nada; lo ejecutan `win.ts` y `unix.ts` con su ejecutor (sin
 * shell, sin elevar, con plazo). Nunca se busca en el PATH: solo rutas fijas del sistema.
 *
 * - Windows: Microsoft Defender (`MpCmdRun`), primero la versión más nueva de
 *   `%ProgramData%\Microsoft\Windows Defender\Platform\<versión>` y si no, la de
 *   `%ProgramFiles%\Windows Defender`. Escaneo personalizado de UN archivo (`-ScanType 3`) sin
 *   reparar (`-DisableRemediation`): solo informa, no mueve ni borra nada.
 * - Linux y macOS: `clamscan` de ClamAV si está instalado en una carpeta del sistema o de Homebrew.
 */

export type MotorEscanerLocal = 'defender' | 'clamav';

export type EscanerLocal =
  | { disponible: true; motor: MotorEscanerLocal; ejecutable: string }
  /** `instalar`: órdenes para que la persona lo instale ella misma (nunca se ejecutan). */
  | { disponible: false; motor: MotorEscanerLocal; instalar: string[] };

/** Lo que devolvió el antivirus del equipo, sin interpretar (lo interpreta el núcleo). */
export interface SalidaEscanerLocal {
  motor: MotorEscanerLocal;
  codigo: number;
  salida: string;
}

const NOMBRE_DEFENDER = 'MpCmdRun';
/** Plazo de un escaneo: un archivo grande comprimido puede tardar varios minutos. */
export const PLAZO_ESCANER_MS = 10 * 60_000;

/** `4.18.24090.11-0` → [4, 18, 24090, 11, 0]: para elegir la versión más nueva. */
function partesVersion(nombre: string): number[] | null {
  if (!/^\d+(?:\.\d+)+(?:-\d+)?$/.test(nombre)) return null;
  return nombre.split(/[.-]/).map((x) => Number(x));
}

function compararVersiones(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/**
 * Ruta ABSOLUTA de `MpCmdRun` de Defender, o null si no está. Las variables del entorno solo
 * valen si son rutas con unidad (sin UNC ni `..`); si no, se usan las carpetas de siempre.
 */
export function rutaDefender(
  entorno: NodeJS.ProcessEnv,
  existe: (ruta: string) => boolean,
  listar: (carpeta: string) => string[],
): string | null {
  const w = path.win32;
  const exe = `${NOMBRE_DEFENDER}.exe`;
  const datos =
    entorno.ProgramData && esRutaDeUnidad(entorno.ProgramData)
      ? entorno.ProgramData
      : 'C:\\ProgramData';
  const plataforma = w.join(datos, 'Microsoft', 'Windows Defender', 'Platform');
  const versiones = listar(plataforma)
    .map((n) => ({ n, v: partesVersion(n) }))
    .filter((x): x is { n: string; v: number[] } => x.v !== null)
    .sort((a, b) => compararVersiones(b.v, a.v));
  for (const { n } of versiones) {
    const r = w.join(plataforma, n, exe);
    if (existe(r)) return r;
  }
  const programas =
    entorno.ProgramFiles && esRutaDeUnidad(entorno.ProgramFiles)
      ? entorno.ProgramFiles
      : 'C:\\Program Files';
  const fija = w.join(programas, 'Windows Defender', exe);
  return existe(fija) ? fija : null;
}

/** Argumentos de Defender: un solo archivo, sin reparar ni mover nada. */
export const argsDefender = (archivo: string): string[] => [
  '-Scan',
  '-ScanType',
  '3',
  '-File',
  archivo,
  '-DisableRemediation',
];

/** Carpetas fijas donde puede estar `clamscan` (sistema y Homebrew); nunca el PATH. */
const CARPETAS_CLAMSCAN = [
  '/usr/bin',
  '/bin',
  '/usr/local/bin',
  '/opt/homebrew/bin',
  '/usr/sbin',
] as const;

export function rutaClamscan(existe: (ruta: string) => boolean): string | null {
  for (const c of CARPETAS_CLAMSCAN) {
    const r = `${c}/clamscan`;
    if (existe(r)) return r;
  }
  return null;
}

/** Argumentos de clamscan: la ruta es absoluta (empieza por `/`), así que no parece una opción. */
export const argsClamscan = (archivo: string): string[] => ['--no-summary', archivo];

/** Cómo instalar ClamAV en cada sistema (solo se muestran; WolfCore Dev no instala nada). */
export function ordenesInstalarClamav(sistema: 'linux' | 'darwin'): string[] {
  return sistema === 'darwin'
    ? ['brew install clamav']
    : ['sudo apt install clamav', 'sudo dnf install clamav', 'sudo freshclam'];
}
