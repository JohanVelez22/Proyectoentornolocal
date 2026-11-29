import path from 'node:path';
import { esRutaDeUnidad } from './raizSistema';
import type { NavegadorRegion } from './tipos';

/**
 * Chrome y Edge instalados, para «Simular región» (F11). Solo mira si el archivo existe en las
 * rutas conocidas (nunca el PATH, que cualquiera puede anteponer) y no ejecuta nada.
 */
export function navegadoresRegionWindows(
  entorno: NodeJS.ProcessEnv,
  existe: (ruta: string) => boolean,
): NavegadorRegion[] {
  const base = (v: string): string | null => {
    const r = entorno[v];
    return r && esRutaDeUnidad(r) ? r : null;
  };
  const programas = ['ProgramFiles', 'ProgramW6432', 'ProgramFiles(x86)']
    .map(base)
    .filter((r): r is string => r !== null);
  const local = base('LOCALAPPDATA');
  const j = (...p: string[]): string => path.win32.join(...p);
  const candidatos: Record<NavegadorRegion['id'], string[]> = {
    chrome: [
      ...programas.map((p) => j(p, 'Google', 'Chrome', 'Application', 'chrome.exe')),
      ...(local ? [j(local, 'Google', 'Chrome', 'Application', 'chrome.exe')] : []),
    ],
    edge: programas.map((p) => j(p, 'Microsoft', 'Edge', 'Application', 'msedge.exe')),
  };
  const nombres = { chrome: 'Google Chrome', edge: 'Microsoft Edge' } as const;
  const res: NavegadorRegion[] = [];
  for (const id of ['chrome', 'edge'] as const) {
    const ruta = candidatos[id].find((r) => existe(r));
    if (ruta) {
      const deUsuario =
        local !== null && ruta.toLowerCase().startsWith(local.toLowerCase() + path.win32.sep);
      res.push({ id, nombre: nombres[id], ruta, deUsuario });
    }
  }
  return res;
}
