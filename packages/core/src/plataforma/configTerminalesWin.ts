import path from 'node:path';
import type { DestinoFuenteRuta } from '../herramientas/fuenteTerminales';
import { esRutaDeUnidad } from './raizSistema';

/**
 * Rutas (solo se calculan, no se leen) de los `settings.json` donde «Fuente de las terminales»
 * puede escribir en Windows (G2t):
 * - Windows Terminal (Microsoft Store): `%LOCALAPPDATA%\Packages\Microsoft.WindowsTerminal_8wekyb3d8bbwe\LocalState`
 *   y la de Preview (`Microsoft.WindowsTerminalPreview_8wekyb3d8bbwe`).
 * - VS Code: `%APPDATA%\Code\User\settings.json`.
 * Una variable que no sea una ruta con unidad se ignora (esa terminal sencillamente no se ofrece).
 */
export const PAQUETE_WT = 'Microsoft.WindowsTerminal_8wekyb3d8bbwe';
export const PAQUETE_WT_PREVIEW = 'Microsoft.WindowsTerminalPreview_8wekyb3d8bbwe';

/** En Linux y macOS, VS Code: las demás terminales guardan la fuente en su propia ventana. */
export function destinosFuenteUnix(
  inicio: string,
  sistema: 'linux' | 'macos',
): DestinoFuenteRuta[] {
  const base =
    sistema === 'macos'
      ? path.join(inicio, 'Library', 'Application Support')
      : path.join(inicio, '.config');
  return [{ id: 'vscode', ruta: path.join(base, 'Code', 'User', 'settings.json') }];
}

export function destinosFuente(entorno: NodeJS.ProcessEnv): DestinoFuenteRuta[] {
  const salida: DestinoFuenteRuta[] = [];
  const local = entorno.LOCALAPPDATA;
  if (local && esRutaDeUnidad(local)) {
    for (const [id, paquete] of [
      ['wt', PAQUETE_WT],
      ['wtPreview', PAQUETE_WT_PREVIEW],
    ] as const) {
      salida.push({
        id,
        ruta: path.win32.join(local, 'Packages', paquete, 'LocalState', 'settings.json'),
      });
    }
  }
  const roaming = entorno.APPDATA;
  if (roaming && esRutaDeUnidad(roaming)) {
    salida.push({ id: 'vscode', ruta: path.win32.join(roaming, 'Code', 'User', 'settings.json') });
  }
  return salida;
}
