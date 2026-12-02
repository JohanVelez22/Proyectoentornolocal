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
