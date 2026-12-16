import { execFile } from 'node:child_process';
import { readdir, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { rutaSistema32 } from './raizSistema';
import { rutaDentroDe } from './sistema';

/**
 * Lenguajes y herramientas instalados en el equipo FUERA de WolfCore Dev (un Node.js del
 * instalador oficial, el Python de python.org, un JDK…). Solo lectura: se busca el ejecutable por
 * ruta absoluta en las carpetas del PATH y en las rutas de instalación habituales, y se le pide
 * la versión. Nunca instala, cambia ni borra nada del sistema.
 *
 * Reglas de seguridad:
 * - el ejecutable se localiza con su ruta completa; no se lanza nada por nombre a secas, ni se
 *   mira el directorio de trabajo ni las entradas relativas del PATH;
 * - los alias vacíos de la Tienda de Microsoft (`WindowsApps\python.exe`, 0 bytes) se descartan
 *   sin ejecutarlos (lanzarlos abre la Tienda);
 * - lo que vive dentro de las carpetas de WolfCore Dev no cuenta: eso ya es «gestionado»;
 * - la versión se lee con un proceso sin `shell`, con plazo corto, directorio neutro, sin entrada
 *   y con la salida limitada. Los lanzadores por lotes (`mvn.cmd`, `gradle.bat`) no se ejecutan:
 *   se informa de que están, con la versión desconocida.
 */

/** Los que se saben detectar (mismos ids que la pestaña Versiones). */
export const LENGUAJES_DETECTABLES = [
  'node',
  'python',
  'java',
  'dotnet',
  'go',
  'rust',
  'bun',
  'deno',
  'zig',
  'kotlin',
  'dart',
  'ruby',
  'maven',
  'gradle',
  'composer',
] as const;
export type LenguajeDetectable = (typeof LENGUAJES_DETECTABLES)[number];

/** Un lenguaje encontrado en el sistema. `version` es null si no respondió o no se pregunta. */
export interface LenguajeSistema {
  servicio: LenguajeDetectable;
  /** Ruta absoluta del ejecutable encontrado. */
  ruta: string;
  version: string | null;
}

interface Candidato {
  /** Nombres de archivo, por orden de preferencia. Solo los `.exe` se ejecutan. */
  archivos: readonly string[];
  /** Argumentos para pedir la versión. */
  args: readonly string[];
  /** Carpetas habituales (además del PATH); `*` al final lista las subcarpetas con ese prefijo. */
  habituales: (env: NodeJS.ProcessEnv) => (string | undefined)[];
}

const unir = (base: string | undefined, ...resto: string[]): string | undefined =>
  base ? path.join(base, ...resto) : undefined;

const esWindows = (): boolean => process.platform === 'win32';
const exe = (nombre: string): string[] => (esWindows() ? [`${nombre}.exe`] : [nombre]);
const lote = (nombre: string, ...sufijos: string[]): string[] =>
  esWindows() ? sufijos.map((s) => `${nombre}${s}`) : [nombre];

function candidatos(): Record<LenguajeDetectable, Candidato> {
  return {
    node: {
      archivos: exe('node'),
      args: ['--version'],
      habituales: (e) => [unir(e['ProgramFiles'], 'nodejs')],
    },
    python: {
      archivos: esWindows() ? ['python.exe'] : ['python3', 'python'],
      args: ['--version'],
      habituales: (e) => [
        unir(e['LOCALAPPDATA'], 'Programs', 'Python', 'Python*'),
        unir(e['ProgramFiles'], 'Python*'),
      ],
    },
    java: {
      archivos: exe('java'),
      args: ['-version'],
      habituales: (e) => [unir(e['JAVA_HOME'], 'bin')],
    },
    dotnet: {
      archivos: exe('dotnet'),
      args: ['--version'],
      habituales: (e) => [unir(e['ProgramFiles'], 'dotnet')],
    },
    go: {
      archivos: exe('go'),
      args: ['version'],
      habituales: (e) => [unir(e['ProgramFiles'], 'Go', 'bin'), unir(e['GOROOT'], 'bin')],
    },
    rust: {
      archivos: exe('rustc'),
      args: ['--version'],
      habituales: (e) => [unir(e['USERPROFILE'] ?? e['HOME'], '.cargo', 'bin')],
    },
    bun: {
      archivos: exe('bun'),
      args: ['--version'],
      habituales: (e) => [unir(e['USERPROFILE'] ?? e['HOME'], '.bun', 'bin')],
    },
    deno: {
      archivos: exe('deno'),
      args: ['--version'],
      habituales: (e) => [unir(e['USERPROFILE'] ?? e['HOME'], '.deno', 'bin')],
    },
    zig: { archivos: exe('zig'), args: ['version'], habituales: () => [] },
    kotlin: { archivos: lote('kotlinc', '.bat'), args: ['-version'], habituales: () => [] },
    dart: { archivos: exe('dart'), args: ['--version'], habituales: () => [] },
    ruby: { archivos: exe('ruby'), args: ['--version'], habituales: () => [] },
    maven: {
      archivos: lote('mvn', '.cmd'),
      args: ['--version'],
      habituales: (e) => [unir(e['MAVEN_HOME'] ?? e['M2_HOME'], 'bin')],
    },
    gradle: {
      archivos: lote('gradle', '.bat'),
      args: ['--version'],
      habituales: (e) => [unir(e['GRADLE_HOME'], 'bin')],
    },
    composer: {
      archivos: lote('composer', '.bat', '.phar'),
      args: ['--version'],
      habituales: (e) => [unir(e['ProgramData'], 'ComposerSetup', 'bin')],
    },
  };
}

/** Plazo para que el ejecutable diga su versión. */
export const PLAZO_VERSION_MS = 3000;
/** Tope de salida que se lee de cada ejecutable. */
export const TOPE_SALIDA_VERSION = 8 * 1024;
/** Cuántos ejecutables se consultan a la vez. */
export const VERSIONES_EN_PARALELO = 4;
/** Cuánto vale una detección antes de repetirla. */
export const CADUCIDAD_DETECCION_MS = 5 * 60_000;

/** Lo mínimo del disco y de los procesos que usa el detector (en las pruebas, dobles). */
export interface DepsLenguajesSistema {
  env: NodeJS.ProcessEnv;
  /** Tamaño del archivo; null si no existe o no es un archivo. */
  tamano: (ruta: string) => Promise<number | null>;
  /** Nombres de las subcarpetas de una carpeta (vacío si no existe). */
  subcarpetas: (carpeta: string) => Promise<string[]>;
  /** Salida (estándar y de errores) del ejecutable; null si falló, tardó o no respondió. */
  ejecutar: (ruta: string, args: readonly string[]) => Promise<string | null>;
  /** Carpetas de WolfCore Dev: lo que hay dentro es gestionado, no «del sistema». */
  propias: readonly string[];
  ahora?: () => number;
}

/** ¿La ruta está en la carpeta de alias de aplicaciones de la Tienda de Microsoft? */
export function esCarpetaAliasTienda(ruta: string): boolean {
  return /[\\/]microsoft[\\/]windowsapps[\\/]/i.test(ruta);
}

/** Primera versión con forma `1.2` o `1.2.3` de la salida (acepta `v22.3.0`, `go1.22.4`…). */
export function versionDeSalida(salida: string | null): string | null {
  if (!salida) return null;
  const m = /(\d+\.\d+(?:\.\d+)?(?:[-+._][0-9A-Za-z]+)*)/.exec(
    salida.slice(0, TOPE_SALIDA_VERSION),
  );
  if (!m) return null;
  // Java 8 se anuncia como «1.8.0_412»: se deja tal cual; un sufijo largo se recorta.
  return m[1]!.slice(0, 40);
}

/** Carpetas del PATH que sirven: absolutas, sin repetir y en su orden. */
export function carpetasDelPath(env: NodeJS.ProcessEnv, separador = path.delimiter): string[] {
  const crudo = env['PATH'] ?? env['Path'] ?? env['path'] ?? '';
  const vistas = new Set<string>();
  const res: string[] = [];
  for (const parte of crudo.split(separador)) {
    const carpeta = parte.trim().replace(/^"(.*)"$/, '$1');
    if (!carpeta || !path.isAbsolute(carpeta)) continue;
    const clave = path.normalize(carpeta).toLowerCase();
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    res.push(path.normalize(carpeta));
  }
  return res;
}

/** ¿Se puede pedir la versión a este archivo sin pasar por un intérprete de órdenes? */
const esEjecutableDirecto = (ruta: string): boolean => !/\.(cmd|bat|phar|ps1)$/i.test(ruta);

async function carpetasHabituales(c: Candidato, deps: DepsLenguajesSistema): Promise<string[]> {
  const res: string[] = [];
  for (const h of c.habituales(deps.env)) {
    if (!h || !path.isAbsolute(h)) continue;
    if (!h.endsWith('*')) {
      res.push(h);
      continue;
    }
    const padre = path.dirname(h);
    const prefijo = path.basename(h).slice(0, -1).toLowerCase();
    const nombres = await deps.subcarpetas(padre).catch(() => []);
    for (const n of nombres.sort().reverse()) {
      if (n.toLowerCase().startsWith(prefijo)) res.push(path.join(padre, n));
    }
  }
  return res;
}

/** Ruta absoluta del primer ejecutable válido de ese lenguaje, o null. */
export async function localizarLenguaje(
  servicio: LenguajeDetectable,
  deps: DepsLenguajesSistema,
): Promise<string | null> {
  const c = candidatos()[servicio];
  const carpetas = [...carpetasDelPath(deps.env), ...(await carpetasHabituales(c, deps))];
  for (const carpeta of carpetas) {
    if (deps.propias.some((p) => rutaDentroDe(p, carpeta))) continue;
    for (const archivo of c.archivos) {
      const ruta = path.join(carpeta, archivo);
      const bytes = await deps.tamano(ruta).catch(() => null);
      if (bytes === null) continue;
      // Alias de la Tienda sin aplicación detrás: 0 bytes. No se ejecuta nunca.
      if (bytes === 0 && esCarpetaAliasTienda(ruta)) continue;
      return ruta;
    }
  }
  return null;
}

/** Ejecuta `tarea` sobre cada elemento con un máximo de `limite` a la vez, en su orden. */
async function enParaleloAcotado<T, R>(
  elementos: readonly T[],
  limite: number,
  tarea: (e: T) => Promise<R>,
): Promise<R[]> {
  const res = new Array<R>(elementos.length);
  let siguiente = 0;
  const obrero = async (): Promise<void> => {
    while (siguiente < elementos.length) {
      const i = siguiente++;
      res[i] = await tarea(elementos[i]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limite, elementos.length) }, obrero));
  return res;
}

/** Una pasada completa: localiza cada lenguaje y lee su versión. No lanza. */
export async function detectarLenguajesSistema(
  deps: DepsLenguajesSistema,
): Promise<LenguajeSistema[]> {
  const encontrados = await enParaleloAcotado(
    LENGUAJES_DETECTABLES,
    VERSIONES_EN_PARALELO,
    async (servicio): Promise<LenguajeSistema | null> => {
      try {
        const ruta = await localizarLenguaje(servicio, deps);
        if (!ruta) return null;
        const salida = esEjecutableDirecto(ruta)
          ? await deps.ejecutar(ruta, candidatos()[servicio].args).catch(() => null)
          : null;
        return { servicio, ruta, version: versionDeSalida(salida) };
      } catch {
        return null;
      }
    },
  );
  return encontrados.filter((x): x is LenguajeSistema => x !== null);
}

/** Directorio de trabajo neutro para leer versiones: nunca el del proyecto ni el de la app. */
function carpetaNeutra(): string {
  return esWindows() ? rutaSistema32(process.env) : os.tmpdir();
}

/** Lee la versión con un proceso sin shell, con plazo, sin entrada y con la salida limitada. */
export function leerSalidaVersion(ruta: string, args: readonly string[]): Promise<string | null> {
  return new Promise((resolve) => {
    if (!path.isAbsolute(ruta)) {
      resolve(null);
      return;
    }
    try {
      const hijo = execFile(
        ruta,
        [...args],
        {
          shell: false,
          windowsHide: true,
          timeout: PLAZO_VERSION_MS,
          killSignal: 'SIGKILL',
          maxBuffer: TOPE_SALIDA_VERSION,
          cwd: carpetaNeutra(),
          encoding: 'utf8',
        },
        (error, stdout, stderr) => {
          // `java -version` escribe en la salida de errores. Con error (plazo, tope) no se fía.
          resolve(error ? null : `${stdout}\n${stderr}`);
        },
      );
      hijo.stdin?.end();
      hijo.on('error', () => resolve(null));
    } catch {
      resolve(null);
    }
  });
}

/** Dependencias reales (disco y procesos de este equipo). */
export function depsLenguajesSistemaReales(propias: readonly string[]): DepsLenguajesSistema {
  return {
    env: process.env,
    tamano: async (ruta) => {
      try {
        const s = await stat(ruta);
        return s.isFile() ? s.size : null;
      } catch {
        return null;
      }
    },
    subcarpetas: async (carpeta) => {
      try {
        return (await readdir(carpeta, { withFileTypes: true }))
          .filter((e) => e.isDirectory())
          .map((e) => e.name);
      } catch {
        return [];
      }
    },
    ejecutar: leerSalidaVersion,
    propias,
  };
}

/**
 * Detector con caché: la primera consulta recorre el equipo y las siguientes responden al
 * momento hasta que caduca. Las consultas simultáneas comparten la misma pasada.
 */
export class DetectorLenguajesSistema {
  private cache: { momento: number; valor: LenguajeSistema[] } | null = null;
  private enCurso: Promise<LenguajeSistema[]> | null = null;

  constructor(
    private readonly deps: DepsLenguajesSistema,
    private readonly caducidadMs = CADUCIDAD_DETECCION_MS,
  ) {}

  detectar(refrescar = false): Promise<LenguajeSistema[]> {
    const ahora = (this.deps.ahora ?? Date.now)();
    if (!refrescar && this.cache && ahora - this.cache.momento < this.caducidadMs) {
      return Promise.resolve(this.cache.valor);
    }
    this.enCurso ??= detectarLenguajesSistema(this.deps)
      .then((valor) => {
        this.cache = { momento: (this.deps.ahora ?? Date.now)(), valor };
        return valor;
      })
      .finally(() => {
        this.enCurso = null;
      });
    return this.enCurso;
  }
}
