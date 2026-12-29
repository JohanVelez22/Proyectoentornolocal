import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { bloquesDeRegistro, type EjecutarReg } from './editoresRegistroWin';
import { esRutaDeUnidad, rutaSistema32 } from './raizSistema';
import type { CarpetaNubeDetectada } from './tipos';

/**
 * Carpetas que sincronizan OneDrive, Google Drive (Drive para escritorio) y Dropbox en Windows,
 * leídas SOLO de donde cada cliente las anota: variables de entorno y registro de OneDrive, el
 * registro de Drive para escritorio (`PerAccountPreferences`, `DefaultMountPoint`) y el
 * `info.json` de Dropbox. Nada se escribe ni se ejecuta salvo `reg.exe query` (solo lectura), y
 * solo se devuelven carpetas que existen.
 */

/** `UserFolder` de cada cuenta de OneDrive (salida de `reg query …\OneDrive\Accounts /s`). */
export function onedriveDeRegistro(salida: string): string[] {
  return bloquesDeRegistro(salida)
    .map((b) => b['UserFolder'])
    .filter((r): r is string => typeof r === 'string' && esRutaDeUnidad(r));
}

/** Puntos de montaje de Drive para escritorio (letra `G` o ruta `G:\`). */
export function montajesDrive(salida: string): string[] {
  const res: string[] = [];
  const agregar = (v: string): void => {
    const t = v.trim();
    if (/^[A-Za-z]$/.test(t)) res.push(`${t.toUpperCase()}:\\`);
    else if (/^[A-Za-z]:\\?$/.test(t)) res.push(`${t.slice(0, 1).toUpperCase()}:\\`);
    else if (esRutaDeUnidad(t)) res.push(t);
  };
  for (const b of bloquesDeRegistro(salida)) {
    if (b['DefaultMountPoint']) agregar(b['DefaultMountPoint']);
    const pref = b['PerAccountPreferences'];
    if (!pref) continue;
    try {
      const j = JSON.parse(pref) as {
        per_account_preferences?: { value?: { mount_point_path?: unknown } }[];
      };
      for (const p of j.per_account_preferences ?? []) {
        const m = p?.value?.mount_point_path;
        if (typeof m === 'string') agregar(m);
      }
    } catch {
      // un valor que no es JSON: se ignora
    }
  }
  return [...new Set(res)];
}

/** Nombre de «Mi unidad» en los idiomas más corrientes de Drive para escritorio. */
const MI_UNIDAD = [
  'My Drive',
  'Mi unidad',
  'Meu Drive',
  'Mon Drive',
  'Meine Ablage',
  'Il mio Drive',
  'Mijn Drive',
  'Mój dysk',
  'Мой диск',
  'マイドライブ',
  '我的云端硬盘',
  '내 드라이브',
  "Drive'ım",
  'Мій диск',
  'Drive Saya',
  'मेरी ड्राइव',
  'O meu disco',
  '我的雲端硬碟',
];

/**
 * «Mi unidad» dentro de lo que monta Drive para escritorio: por su nombre y, si está en un idioma
 * que no se conoce, la única carpeta visible. En la raíz del montaje no se puede escribir.
 */
export async function miUnidadDe(
  raiz: string,
  listar: (ruta: string) => Promise<string[]>,
): Promise<string | null> {
  const hay = (await listar(raiz).catch(() => [])).filter((n) => !/^[.$]/.test(n));
  const conocida = MI_UNIDAD.find((n) => hay.some((h) => h.normalize('NFC') === n));
  if (conocida) return hay.find((h) => h.normalize('NFC') === conocida) ?? null;
  return hay.length === 1 ? (hay[0] ?? null) : null;
}

/** Carpetas (no archivos) que hay en una ruta. */
export const carpetasDe = async (ruta: string): Promise<string[]> =>
  (await readdir(ruta, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);

/** Rutas de Dropbox de su `info.json` (cuenta personal y de empresa). */
export function dropboxDeInfo(texto: string): string[] {
  try {
    const j = JSON.parse(texto) as Record<string, { path?: unknown } | undefined>;
    return ['personal', 'business']
      .map((k) => j[k]?.path)
      .filter((r): r is string => typeof r === 'string' && esRutaDeUnidad(r));
  } catch {
    return [];
  }
}

export interface DepsCarpetasNube {
  entorno: NodeJS.ProcessEnv;
  ejecutar: EjecutarReg;
  leer?: (ruta: string) => Promise<string>;
  esCarpeta?: (ruta: string) => Promise<boolean>;
  listar?: (ruta: string) => Promise<string[]>;
}

const esCarpetaReal = (r: string): Promise<boolean> =>
  stat(r).then(
    (s) => s.isDirectory(),
    () => false,
  );

export async function detectarCarpetasNubeWin(
  d: DepsCarpetasNube,
): Promise<CarpetaNubeDetectada[]> {
  const reg = rutaSistema32(d.entorno, 'reg.exe');
  const leer = d.leer ?? ((r: string) => readFile(r, 'utf8'));
  const esCarpeta = d.esCarpeta ?? esCarpetaReal;
  const candidatas: CarpetaNubeDetectada[] = [];

  // OneDrive: variables de entorno que pone el cliente y la carpeta de cada cuenta.
  for (const v of ['OneDrive', 'OneDriveConsumer', 'OneDriveCommercial']) {
    const r = d.entorno[v];
    if (r && esRutaDeUnidad(r)) candidatas.push({ servicio: 'onedrive', ruta: r });
  }
  const od = await d
    .ejecutar(
      reg,
      ['query', 'HKCU\\Software\\Microsoft\\OneDrive\\Accounts', '/s', '/v', 'UserFolder'],
      10_000,
    )
    .catch(() => '');
  for (const r of onedriveDeRegistro(od)) candidatas.push({ servicio: 'onedrive', ruta: r });

  // Google Drive para escritorio: la unidad que monta y su «Mi unidad».
  const montajes: string[] = [];
  for (const clave of ['HKCU\\Software\\Google\\DriveFS', 'HKLM\\Software\\Google\\DriveFS']) {
    const s = await d.ejecutar(reg, ['query', clave], 10_000).catch(() => '');
    montajes.push(...montajesDrive(s));
  }
  for (const m of new Set(montajes)) {
    const n = await miUnidadDe(m, d.listar ?? carpetasDe);
    if (n) candidatas.push({ servicio: 'google-drive', ruta: path.win32.join(m, n) });
  }

  // Dropbox: su info.json (en LOCALAPPDATA o APPDATA).
  for (const base of [d.entorno['LOCALAPPDATA'], d.entorno['APPDATA']]) {
    if (!base || !esRutaDeUnidad(base)) continue;
    const t = await leer(path.win32.join(base, 'Dropbox', 'info.json')).catch(() => '');
    for (const r of dropboxDeInfo(t)) candidatas.push({ servicio: 'dropbox', ruta: r });
  }

  const vistas = new Set<string>();
  const res: CarpetaNubeDetectada[] = [];
  for (const c of candidatas) {
    const clave = path.win32.normalize(c.ruta).toLowerCase();
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    if (await esCarpeta(c.ruta)) res.push(c);
  }
  return res;
}
