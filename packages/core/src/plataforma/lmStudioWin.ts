import path from 'node:path';
import { esRutaDeUnidad } from './raizSistema';

/**
 * Dónde deja Windows lo de LM Studio (solo rutas absolutas; nunca el PATH):
 *  - la aplicación: `%LOCALAPPDATA%\Programs\LM Studio` (instalación de usuario, la que pide
 *    WolfCore Dev) o `%ProgramFiles%\LM Studio` (de todo el equipo);
 *  - su CLI `lms.exe`: `%USERPROFILE%\.lmstudio\bin` (la crea LM Studio al abrirse la primera vez).
 */
export function rutasLmStudio(
  entorno: NodeJS.ProcessEnv,
  inicio: string,
): { apps: string[]; lms: string | null } {
  const apps: string[] = [];
  const local = entorno.LOCALAPPDATA;
  if (local && esRutaDeUnidad(local)) {
    apps.push(path.win32.join(local, 'Programs', 'LM Studio', 'LM Studio.exe'));
  }
  const pf = entorno.ProgramFiles;
  if (pf && esRutaDeUnidad(pf)) apps.push(path.win32.join(pf, 'LM Studio', 'LM Studio.exe'));
  const lms = esRutaDeUnidad(inicio)
    ? path.win32.join(inicio, '.lmstudio', 'bin', 'lms.exe')
    : null;
  return { apps, lms };
}
