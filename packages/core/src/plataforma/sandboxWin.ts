import path from 'node:path';
import type { EdicionWindows } from './edicionWin';
import { esRutaDeUnidad, rutaSistema32 } from './raizSistema';

/**
 * Windows Sandbox (G5c): abrir la carpeta de un proyecto en una máquina desechable de Windows.
 *
 * - Disponible solo si existe `System32\WindowsSandbox.exe` (Windows lo pone al activar la
 *   característica «Espacio aislado de Windows», que solo existe en Pro, Enterprise y Education).
 *   Nunca se ofrece activarla ni cambiar de edición desde aquí.
 * - El `.wsb` lo genera WolfCore Dev: la carpeta del proyecto mapeada en SOLO LECTURA, sin otras
 *   carpetas del usuario, la red desactivada salvo que se pida, sin micrófono, cámara,
 *   impresoras, GPU virtual ni portapapeles compartido, y con el cliente protegido.
 */
export type MotivoSinSandbox = 'no-windows' | 'edicion-home' | 'no-activada';

export interface DisponibilidadSandbox {
  disponible: boolean;
  /** Por qué no está disponible (null si lo está). */
  motivo: MotivoSinSandbox | null;
}

/** Ruta absoluta de `WindowsSandbox.exe`, siempre bajo la carpeta de Windows (raizSistema). */
export const rutaWindowsSandbox = (entorno: NodeJS.ProcessEnv): string =>
  rutaSistema32(entorno, 'WindowsSandbox.exe');

/** Disponibilidad a partir de si existe el ejecutable y de la edición (solo lectura). */
export function disponibilidadSandbox(
  existeEjecutable: boolean,
  edicion: EdicionWindows | null,
): DisponibilidadSandbox {
  if (existeEjecutable) return { disponible: true, motivo: null };
  return { disponible: false, motivo: edicion?.clase === 'home' ? 'edicion-home' : 'no-activada' };
}

/** Carpeta del proyecto dentro del Sandbox (fija: el nombre del proyecto no entra en el XML). */
export const CARPETA_EN_SANDBOX = String.raw`C:\Users\WDAGUtilityAccount\Desktop\Proyecto`;

const escaparXml = (t: string): string =>
  t
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * Contenido del `.wsb`. `carpeta` debe ser una ruta de unidad absoluta (sin UNC ni `..` ni
 * caracteres de control); si no, lanza (nunca se mapea algo que no sea la carpeta del proyecto).
 */
export function generarWsb(carpeta: string, red: boolean): string {
  // eslint-disable-next-line no-control-regex
  if (!esRutaDeUnidad(carpeta) || /[\u0000-\u001f]/.test(carpeta)) {
    throw new Error('Carpeta de proyecto no válida para Windows Sandbox');
  }
  return [
    '<Configuration>',
    `  <Networking>${red ? 'Default' : 'Disable'}</Networking>`,
    '  <VGpu>Disable</VGpu>',
    '  <AudioInput>Disable</AudioInput>',
    '  <VideoInput>Disable</VideoInput>',
    '  <PrinterRedirection>Disable</PrinterRedirection>',
    // Sin portapapeles compartido y con el cliente protegido (AppContainer) de Windows Sandbox.
    '  <ClipboardRedirection>Disable</ClipboardRedirection>',
    '  <ProtectedClient>Enable</ProtectedClient>',
    '  <MappedFolders>',
    '    <MappedFolder>',
    `      <HostFolder>${escaparXml(carpeta)}</HostFolder>`,
    `      <SandboxFolder>${CARPETA_EN_SANDBOX}</SandboxFolder>`,
    '      <ReadOnly>true</ReadOnly>',
    '    </MappedFolder>',
    '  </MappedFolders>',
    '</Configuration>',
    '',
  ].join('\r\n');
}

/**
 * Carpetas que nunca se mapean (B2): las del usuario (el perfil, su carpeta padre y sus carpetas
 * conocidas) no pueden ser ni contener la carpeta mapeada; las del sistema, además, tampoco
 * pueden contenerla.
 */
export interface CarpetasVetadasSandbox {
  usuario: string[];
  sistema: string[];
}

/** Listas de Windows a partir del entorno (más las rutas protegidas del sistema ya conocidas). */
export function carpetasVetadasWindows(
  e: NodeJS.ProcessEnv,
  protegidas: readonly string[],
): CarpetasVetadasSandbox {
  const j = path.win32.join;
  const usuario: string[] = [];
  const perfil = e.USERPROFILE;
  if (perfil && esRutaDeUnidad(perfil)) {
    usuario.push(perfil, path.win32.dirname(perfil));
    for (const c of [
      'Desktop',
      'Documents',
      'Downloads',
      'Pictures',
      'Music',
      'Videos',
      'OneDrive',
      'AppData',
      j('AppData', 'Local'),
      j('AppData', 'LocalLow'),
      j('AppData', 'Roaming'),
      '.ssh',
    ]) {
      usuario.push(j(perfil, c));
    }
  }
  for (const v of [e.PUBLIC, e.OneDrive, e.LOCALAPPDATA, e.APPDATA]) {
    if (v && esRutaDeUnidad(v)) usuario.push(v);
  }
  const sistema = [
    ...protegidas,
    e.ProgramFiles ?? String.raw`C:\Program Files`,
    e['ProgramFiles(x86)'] ?? String.raw`C:\Program Files (x86)`,
    e.ProgramData ?? String.raw`C:\ProgramData`,
  ].filter((r) => esRutaDeUnidad(r));
  return { usuario, sistema };
}

const relWin = (de: string, a: string): string => path.win32.relative(de, a);
/** ¿`hija` es `madre` o está dentro? (rutas de Windows, sin distinguir mayúsculas). */
export function contieneWin(madre: string, hija: string): boolean {
  const r = relWin(madre, hija);
  return r === '' || (!r.startsWith('..') && !path.win32.isAbsolute(r));
}

/**
 * ¿Se puede mapear `carpeta`? No si es o contiene una carpeta vetada (del usuario, del sistema o
 * `extra`, como la carpeta de datos de WolfCore Dev), ni si está dentro de una del sistema.
 */
export function carpetaVetada(
  carpeta: string,
  v: CarpetasVetadasSandbox,
  extra: readonly string[] = [],
): boolean {
  for (const r of [...v.usuario, ...v.sistema, ...extra]) if (contieneWin(carpeta, r)) return true;
  return v.sistema.some((s) => contieneWin(s, carpeta));
}
