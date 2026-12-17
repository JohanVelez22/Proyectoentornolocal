import path from 'node:path';
import { esRutaDeUnidad, rutaSistema32 } from './raizSistema';
import type { EditorDisponible, IdEditor } from './tipos';
import { NOMBRES_EDITOR } from './editoresWin';

/**
 * Editores instalados que las rutas conocidas no encuentran (otra unidad, instalación en otra
 * carpeta, un derivado de VS Code como Antigravity): se leen del registro, SOLO lectura, en las
 * claves «Uninstall» de HKCU y HKLM (con `reg.exe` del sistema, por ruta absoluta).
 *
 * El programa que se acepta no sale libremente del registro: el nombre que muestra Windows debe
 * ser el de un editor conocido y el ejecutable debe llamarse como uno de los de ESE editor, estar
 * dentro de una carpeta con letra de unidad (ni UNC ni relativa) y existir como archivo. Nunca se
 * ejecuta nada para detectar.
 */

interface Regla {
  id: IdEditor;
  /** Nombre de la lista «Aplicaciones» de Windows (`DisplayName`). */
  nombre: RegExp;
  /** Ejecutables válidos, relativos a la carpeta de instalación. */
  exes: string[];
}

const REGLAS: Regla[] = [
  { id: 'vscode', nombre: /^Microsoft Visual Studio Code\b/i, exes: ['Code.exe'] },
  { id: 'cursor', nombre: /^Cursor\b/i, exes: ['Cursor.exe'] },
  { id: 'windsurf', nombre: /^Windsurf\b/i, exes: ['Windsurf.exe'] },
  { id: 'phpstorm', nombre: /^PhpStorm\b/i, exes: ['bin\\phpstorm64.exe'] },
  { id: 'sublime', nombre: /^Sublime Text\b/i, exes: ['sublime_text.exe'] },
  { id: 'zed', nombre: /^Zed\b/i, exes: ['zed.exe', 'Zed.exe'] },
  { id: 'notepadpp', nombre: /^Notepad\+\+/i, exes: ['notepad++.exe'] },
  {
    id: 'antigravity',
    nombre: /^Antigravity\b/i,
    exes: ['Antigravity IDE.exe', 'Antigravity.exe'],
  },
  { id: 'vscodium', nombre: /^VSCodium\b/i, exes: ['VSCodium.exe'] },
  { id: 'kiro', nombre: /^Kiro\b/i, exes: ['Kiro.exe'] },
  { id: 'trae', nombre: /^Trae\b/i, exes: ['Trae.exe'] },
];

export const CLAVES_UNINSTALL = [
  'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
  'HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
  'HKLM\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
] as const;

type Valores = Record<string, string>;

/** Bloques de una salida de `reg query <clave> /s`: cada subclave con sus valores de texto. */
export function bloquesDeRegistro(salida: string): Valores[] {
  const bloques: Valores[] = [];
  let actual: Valores | null = null;
  for (const linea of salida.split(/\r?\n/)) {
    if (/^HKEY_/i.test(linea)) {
      actual = {};
      bloques.push(actual);
      continue;
    }
    const m = /^\s+(.+?)\s{2,}REG_(?:EXPAND_)?SZ\s+(.*)$/.exec(linea);
    if (m && actual) actual[m[1]!.trim()] = m[2]!.trim();
  }
  return bloques;
}

const sinComillas = (t: string): string =>
  t.replace(/^"([^"]*)".*$/, '$1').replace(/,\s*-?\d+$/, '');

/** Editores que describen estos bloques del registro (solo los que existen como archivo). */
export function editoresDeBloques(
  bloques: readonly Valores[],
  existe: (ruta: string) => boolean,
): EditorDisponible[] {
  const hallados = new Map<IdEditor, EditorDisponible>();
  for (const b of bloques) {
    const nombre = b.DisplayName;
    if (!nombre) continue;
    const regla = REGLAS.find((r) => r.nombre.test(nombre));
    if (!regla || hallados.has(regla.id)) continue;
    const carpetas: string[] = [];
    if (b.InstallLocation) carpetas.push(sinComillas(b.InstallLocation));
    if (b['Inno Setup: App Path']) carpetas.push(sinComillas(b['Inno Setup: App Path']));
    if (b.DisplayIcon) {
      const icono = sinComillas(b.DisplayIcon);
      if (
        esRutaDeUnidad(icono) &&
        regla.exes.some((e) => path.win32.basename(e) === path.win32.basename(icono))
      ) {
        carpetas.push(path.win32.dirname(icono));
      }
    }
    for (const c of carpetas) {
      if (!esRutaDeUnidad(c)) continue;
      const exe = regla.exes.map((e) => path.win32.join(c, e)).find((r) => existe(r));
      if (exe) {
        hallados.set(regla.id, { id: regla.id, nombre: NOMBRES_EDITOR[regla.id], ruta: exe });
        break;
      }
    }
  }
  return [...hallados.values()];
}

export type EjecutarReg = (archivo: string, args: string[], plazoMs: number) => Promise<string>;

/**
 * Programas que Windows tiene registrados como instalados: las tres claves «Uninstall», solo
 * lectura. Se leen a la vez: una detrás de otra, el menú de editores tardaba segundos en abrirse.
 * Una clave que falta o no se deja leer cuenta como vacía.
 */
export async function programasRegistrados(
  entorno: NodeJS.ProcessEnv,
  ejecutar: EjecutarReg,
): Promise<Valores[]> {
  const reg = rutaSistema32(entorno, 'reg.exe');
  const salidas = await Promise.all(
    CLAVES_UNINSTALL.map((clave) => ejecutar(reg, ['query', clave, '/s'], 15_000).catch(() => '')),
  );
  return salidas.flatMap(bloquesDeRegistro);
}

/** Editores que describen las claves «Uninstall» (solo los que existen como archivo). */
export async function editoresPorRegistro(
  entorno: NodeJS.ProcessEnv,
  ejecutar: EjecutarReg,
  existe: (ruta: string) => boolean,
): Promise<EditorDisponible[]> {
  return editoresDeBloques(await programasRegistrados(entorno, ejecutar), existe);
}
