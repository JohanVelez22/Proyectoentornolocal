import path from 'node:path';
import { esRutaDeUnidad } from './raizSistema';
import type { InstalacionAjena } from './tipos';

/**
 * Dónde buscar los programas de desarrollo local ajenos en Windows (solo rutas: aquí no se abre ni
 * se ejecuta nada). Fuentes:
 * - FlyEnv: su carpeta de datos es `FlyEnv-Data` (o la antigua `PhpWebStudy-Data`), hermana de la
 *   carpeta del programa, salvo que `FLYENV_DATA_ROOT` diga otra (github.com/xpf0000/FlyEnv,
 *   `src/main/utils/RunPath.ts`). El instalador lo pone en `%LOCALAPPDATA%\Programs\FlyEnv` (solo
 *   para el usuario) o en `Program Files\FlyEnv`.
 * - WampServer: `C:\wamp64` (o `C:\wamp`, la de 32 bits).
 * - ServBay: `C:\ServBay` (support.servbay.com, preguntas frecuentes).
 * - EnvKit: carpeta de datos `%ProgramData%\envkit` (envkit.net/docs).
 */
export function candidatasAjenasWin(
  entorno: NodeJS.ProcessEnv,
  unidad: string,
  inicio: string,
): InstalacionAjena[] {
  const w = path.win32;
  const local = entorno.LOCALAPPDATA || w.join(inicio, 'AppData', 'Local');
  const programas = [entorno.ProgramFiles, entorno.ProgramW6432]
    .filter((d): d is string => typeof d === 'string' && esRutaDeUnidad(d))
    .filter((d, i, a) => a.indexOf(d) === i);
  if (programas.length === 0) programas.push(w.join(unidad, '\\', 'Program Files'));
  const datos =
    entorno.ProgramData && esRutaDeUnidad(entorno.ProgramData)
      ? entorno.ProgramData
      : w.join(unidad, '\\', 'ProgramData');
  const flyenv = entorno.FLYENV_DATA_ROOT;
  return [
    ...(flyenv && esRutaDeUnidad(flyenv) ? [{ programa: 'flyenv' as const, raiz: flyenv }] : []),
    ...[w.join(local, 'Programs'), ...programas].flatMap((padre) =>
      ['FlyEnv-Data', 'PhpWebStudy-Data'].map((d) => ({
        programa: 'flyenv' as const,
        raiz: w.join(padre, d),
      })),
    ),
    { programa: 'wampserver', raiz: w.join(unidad, '\\', 'wamp64') },
    { programa: 'wampserver', raiz: w.join(unidad, '\\', 'wamp') },
    { programa: 'servbay', raiz: w.join(unidad, '\\', 'ServBay') },
    { programa: 'envkit', raiz: w.join(datos, 'envkit') },
  ];
}

/**
 * Instalaciones que dice el registro («Aplicaciones», claves Uninstall, solo lectura): FlyEnv o
 * PhpWebStudy instalados en otra carpeta (su carpeta de datos es la hermana `FlyEnv-Data`),
 * WampServer y ServBay en otra unidad. Solo rutas con letra de unidad.
 */
export function ajenasDeRegistro(bloques: readonly Record<string, string>[]): InstalacionAjena[] {
  const w = path.win32;
  const salida: InstalacionAjena[] = [];
  const carpetaDe = (b: Record<string, string>): string | null => {
    const limpia = (t: string | undefined): string | null => {
      const r = (t ?? '')
        .replace(/^"([^"]*)".*$/, '$1')
        .replace(/,\s*-?\d+$/, '')
        .trim();
      return r && esRutaDeUnidad(r) ? r.replace(/[\\/]+$/, '') : null;
    };
    const lugar = limpia(b.InstallLocation);
    if (lugar) return lugar;
    const icono = limpia(b.DisplayIcon);
    return icono && /\.exe$/i.test(icono) ? w.dirname(icono) : null;
  };
  for (const b of bloques) {
    const nombre = b.DisplayName ?? '';
    const carpeta = carpetaDe(b);
    if (!carpeta) continue;
    if (/^(?:FlyEnv|PhpWebStudy)\b/i.test(nombre)) {
      const padre = w.dirname(carpeta);
      salida.push({ programa: 'flyenv', raiz: w.join(padre, 'FlyEnv-Data') });
      salida.push({ programa: 'flyenv', raiz: w.join(padre, 'PhpWebStudy-Data') });
    } else if (/^Wampserver/i.test(nombre)) {
      salida.push({ programa: 'wampserver', raiz: carpeta });
    } else if (/^ServBay\b/i.test(nombre)) {
      salida.push({ programa: 'servbay', raiz: carpeta });
    }
  }
  return salida;
}
