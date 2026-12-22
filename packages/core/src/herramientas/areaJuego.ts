import { lstat, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { StringDecoder } from 'node:string_decoder';
import { ErrorWolf } from '../errores';
import {
  lanzarJuegoReal,
  matarJuegoReal,
  soltarJuegoReal,
  type HijoJuego,
  type LanzarJuego,
} from '../plataforma/lanzarJuego';
import { nombreEjecutable } from '../plataforma/sistema';
import { ARCHIVO_MOTOR_SQL, MOTOR_SQL_PYTHON } from './motorSqlJuego';

/**
 * Área de juego de código (G2e, ampliada en P7): un fragmento de PHP, JavaScript (Node), Python,
 * SQL, Go, Java o Bash que se ejecuta
 * en ESTE equipo, con los permisos del usuario. NO es un sandbox: el código puede leer y borrar
 * lo que el usuario pueda. Lo que sí se acota:
 * - el código se escribe en una carpeta temporal NUEVA por ejecución (cwd del proceso), que se
 *   borra al terminar;
 * - el intérprete se lanza por su RUTA ABSOLUTA (el del catálogo), sin shell, con argumentos
 *   fijos (el texto del usuario viaja en el archivo y en la entrada estándar, nunca en la línea
 *   de comandos);
 * - entorno mínimo: nada heredado (sin tokens ni variables de WolfCore), PATH con solo la carpeta
 *   del intérprete;
 * - plazo (10 s por omisión, 60 s como máximo), tope de salida y una ejecución a la vez;
 * - detener mata solo el PID propio y su rama de procesos.
 *
 * P7 añade:
 * - SQL: no usa ningún servidor ni ninguna base real; un guion fijo de Python abre SQLite en
 *   memoria (ver `motorSqlJuego`). La entrada estándar son los datos de ejemplo.
 * - Go: se compila primero (`go build`) con su caché en una carpeta propia junto a las temporales,
 *   sin proxy de módulos ni descarga de otra versión; luego se ejecuta el binario.
 * - Java: lanzador de un solo archivo (`java programa.java`).
 * - Bash: el del sistema (en Windows, el de Git), sin perfil ni rc.
 * - `ejecutarLote`: el mismo programa con varias entradas, para comprobar un reto guiado.
 *
 * 23-dic añade los demás lenguajes de la aplicación:
 * - TypeScript con Deno, sin ningún permiso (ni red, ni archivos, ni variables) y sin descargas.
 * - Ruby y Dart: el intérprete con el archivo.
 * - Rust (`rustc`), Zig (`zig build-exe`) y C# (`dotnet build` de un archivo, .NET 10 o más
 *   nuevo) se compilan primero, como Go, con sus cachés en la carpeta propia.
 * - Kotlin no: en Windows se lanza con un `.bat`, y aquí nunca se ejecuta nada a través de cmd.
 */

export const LENGUAJES_JUEGO = [
  'php',
  'javascript',
  'python',
  'sql',
  'go',
  'java',
  'bash',
  'typescript',
  'ruby',
  'dart',
  'rust',
  'zig',
  'csharp',
] as const;
export type LenguajeJuego = (typeof LENGUAJES_JUEGO)[number];

/** Lenguajes con retos guiados (los demás se usan en el editor libre). */
export const LENGUAJES_RETOS = [
  'php',
  'javascript',
  'python',
  'sql',
  'go',
  'java',
  'bash',
] as const satisfies readonly LenguajeJuego[];

export const esLenguajeJuego = (v: unknown): v is LenguajeJuego =>
  typeof v === 'string' && (LENGUAJES_JUEGO as readonly string[]).includes(v);

export const LIMITES_JUEGO = {
  plazoDefectoSeg: 10,
  plazoMaxSeg: 60,
  /** Bytes que se guardan de cada salida (estándar y de error); el resto se descarta. */
  salidaMax: 1024 * 1024,
  /** Bytes del código. */
  codigoMax: 256 * 1024,
  /** Bytes de la entrada estándar. */
  entradaMax: 64 * 1024,
  /** Plazo de la compilación (Go), aparte del plazo del programa. */
  plazoCompilarSeg: 90,
  /** Lote (retos): cuántas entradas como mucho y cuánto se guarda de cada salida. */
  loteMax: 12,
  salidaLoteMax: 64 * 1024,
  plazoLoteMaxSeg: 20,
  /** Caché de compilación (Go): por encima de estos bytes se vacía entera antes de compilar. */
  cacheMaxBytes: 1024 * 1024 * 1024,
  /** Cada cuánto se vuelve a medir la caché (medirla recorre miles de archivos). */
  cacheRevisarMs: 60 * 60 * 1000,
} as const;

/** Extensión del archivo de cada lenguaje (también la de «Guardar como»). */
export const EXTENSION_JUEGO: Record<LenguajeJuego, string> = {
  php: 'php',
  javascript: 'js',
  python: 'py',
  sql: 'sql',
  go: 'go',
  java: 'java',
  bash: 'sh',
  typescript: 'ts',
  ruby: 'rb',
  dart: 'dart',
  rust: 'rs',
  zig: 'zig',
  csharp: 'cs',
};

/** Lenguajes que se compilan antes de ejecutarse (con su propio plazo de compilación). */
export const COMPILADOS_JUEGO: readonly LenguajeJuego[] = ['go', 'rust', 'zig', 'csharp'];

/** Argumentos fijos del intérprete; `archivo` es el nombre dentro del cwd. */
export function argumentosJuego(lenguaje: LenguajeJuego, archivo: string): string[] {
  switch (lenguaje) {
    case 'php':
      // Sin php.ini (-n): nada del usuario ni de los sitios; los errores salen por el error estándar.
      return [
        '-n',
        '-d',
        'display_errors=stderr',
        '-d',
        'error_reporting=32767',
        '-d',
        'html_errors=0',
        '-d',
        'log_errors=0',
        '-d',
        'memory_limit=256M',
        archivo,
      ];
    case 'javascript':
      return [archivo];
    case 'python':
      // -I: sin variables PYTHON*, sin el directorio del usuario; -X utf8: salida UTF-8 siempre.
      return ['-I', '-X', 'utf8', archivo];
    case 'sql':
      // El intérprete es Python: ejecuta el motor fijo, que lee la consulta del archivo.
      return ['-I', '-X', 'utf8', ARCHIVO_MOTOR_SQL, archivo];
    case 'go':
      // Solo compila: el binario se ejecuta después, sin argumentos.
      return ['build', '-o', BINARIO_GO, archivo];
    case 'java':
      return [
        '-Dfile.encoding=UTF-8',
        '-Dstdout.encoding=UTF-8',
        '-Dstderr.encoding=UTF-8',
        '-Xmx256m',
        '-XX:TieredStopAtLevel=1',
        archivo,
      ];
    case 'bash':
      return ['--noprofile', '--norc', archivo];
    case 'typescript':
      // Sin permisos ni descargas: el programa solo puede escribir en la salida.
      return ['run', '--quiet', '--no-prompt', '--no-config', '--no-lock', '--no-remote', archivo];
    case 'ruby':
      return ['-E', 'UTF-8:UTF-8', archivo];
    case 'dart':
      return [archivo];
    case 'rust':
      // Solo compila: el binario se ejecuta después.
      return [archivo, '-o', BINARIO_GO, '--edition', '2021', '-C', 'debuginfo=0'];
    case 'zig':
      return ['build-exe', archivo, `-femit-bin=${BINARIO_GO}`];
    case 'csharp':
      // Compila el archivo suelto (.NET 10+); se ejecuta después con `run --no-build`.
      return ['build', archivo, '-nologo', '-v', 'q'];
  }
}

/** Nombre del binario que deja `go build` en la carpeta temporal. */
export const BINARIO_GO = nombreEjecutable('programa');

/** Variables propias de un lenguaje (además del entorno mínimo). `cache` es una carpeta propia. */
export function variablesJuego(lenguaje: LenguajeJuego, cache: string): Record<string, string> {
  if (lenguaje === 'zig') {
    return {
      ZIG_GLOBAL_CACHE_DIR: path.join(cache, 'zig', 'global'),
      ZIG_LOCAL_CACHE_DIR: path.join(cache, 'zig', 'local'),
    };
  }
  if (lenguaje === 'typescript') {
    return { DENO_DIR: path.join(cache, 'deno'), DENO_NO_UPDATE_CHECK: '1' };
  }
  if (lenguaje === 'dart') return { PUB_CACHE: path.join(cache, 'pub') };
  if (lenguaje === 'csharp') {
    return {
      DOTNET_CLI_HOME: path.join(cache, 'dotnet'),
      NUGET_PACKAGES: path.join(cache, 'nuget'),
      DOTNET_NOLOGO: '1',
      DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1',
      DOTNET_CLI_TELEMETRY_OPTOUT: '1',
    };
  }
  if (lenguaje !== 'go') return {};
  return {
    GOCACHE: path.join(cache, 'go', 'build'),
    GOPATH: path.join(cache, 'go', 'path'),
    // Sin red ni configuración del usuario: ni proxy de módulos, ni otra versión, ni telemetría.
    GOENV: 'off',
    GOPROXY: 'off',
    GOSUMDB: 'off',
    GOTOOLCHAIN: 'local',
    GOTELEMETRY: 'off',
    CGO_ENABLED: '0',
  };
}

/** Nombre que tuvo la caché en la carpeta temporal del sistema: ya no se usa y se retira. */
const CACHE_ANTIGUA = 'wolfcore-juego-cache';

/**
 * Retira la caché que versiones anteriores dejaron en la carpeta temporal. Solo si es una carpeta
 * de verdad (no un enlace) y, donde el sistema lo dice, del mismo usuario; si no, se deja estar.
 */
async function retirarCacheAntigua(ruta: string): Promise<void> {
  try {
    const st = await lstat(ruta);
    if (!st.isDirectory() || st.isSymbolicLink()) return;
    const yo = process.getuid?.();
    if (yo !== undefined && st.uid !== yo) return;
    await rm(ruta, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  } catch {
    // No estaba o no se puede tocar: no es asunto de esta ejecución.
  }
}

/** ¿Lo que hay bajo `raiz` suma más de `tope` bytes? Sin seguir enlaces; corta en cuanto lo pasa. */
async function pasaDe(raiz: string, tope: number): Promise<boolean> {
  let bytes = 0;
  const pendientes = [raiz];
  while (pendientes.length > 0) {
    const dir = pendientes.pop()!;
    let nombres: string[];
    try {
      nombres = await readdir(dir);
    } catch {
      continue;
    }
    for (const n of nombres) {
      const ruta = path.join(dir, n);
      const st = await lstat(ruta).catch(() => null);
      if (st === null) continue;
      if (st.isDirectory()) pendientes.push(ruta);
      else if (st.isFile()) {
        bytes += st.size;
        if (bytes > tope) return true;
      }
    }
  }
  return false;
}

/**
 * Solo estas variables del proceso se copian: las que pide Windows para arrancar cualquier
 * programa y las carpetas de programas, donde Rust y .NET buscan el enlazador de Visual Studio.
 * Ninguna lleva claves.
 */
const VARIABLES_DE_ARRANQUE = [
  'SYSTEMROOT',
  'WINDIR',
  'SYSTEMDRIVE',
  'PROGRAMFILES',
  'PROGRAMFILES(X86)',
  'PROGRAMDATA',
  'COMMONPROGRAMFILES',
];
/** Variables de `variablesJuego` que son carpetas: se crean antes de ejecutar. */
const CARPETAS_DE_CACHE = new Set([
  'GOCACHE',
  'GOPATH',
  'ZIG_GLOBAL_CACHE_DIR',
  'ZIG_LOCAL_CACHE_DIR',
  'DENO_DIR',
  'PUB_CACHE',
  'DOTNET_CLI_HOME',
  'NUGET_PACKAGES',
]);

/**
 * Entorno del proceso: mínimo y cerrado. No hereda nada del proceso de WolfCore Dev (ni claves,
 * ni tokens, ni `NODE_OPTIONS`). `TEMP`, `HOME` y afines apuntan a la carpeta propia.
 */
export function entornoJuego(
  heredado: NodeJS.ProcessEnv,
  carpetaExe: string,
  carpeta: string,
  extra: { rutas?: string[]; variables?: Record<string, string> } = {},
): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(heredado)) {
    if (v !== undefined && VARIABLES_DE_ARRANQUE.includes(k.toUpperCase())) env[k] = v;
  }
  return {
    ...env,
    PATH: [carpetaExe, ...(extra.rutas ?? []).filter((r) => r !== carpetaExe)].join(path.delimiter),
    TEMP: carpeta,
    TMP: carpeta,
    TMPDIR: carpeta,
    HOME: carpeta,
    USERPROFILE: carpeta,
    APPDATA: carpeta,
    LOCALAPPDATA: carpeta,
    LANG: 'C.UTF-8',
    LC_ALL: 'C.UTF-8',
    NO_COLOR: '1',
    PYTHONDONTWRITEBYTECODE: '1',
    ...(extra.variables ?? {}),
  };
}

export interface PedidoJuego {
  lenguaje: LenguajeJuego;
  /** Versión instalada; null = la predeterminada (o la más nueva). */
  version: string | null;
  codigo: string;
  entrada: string;
  plazoSeg: number;
}

export type FinJuego = 'normal' | 'plazo' | 'detenido';

export interface ResultadoJuego {
  lenguaje: LenguajeJuego;
  version: string;
  /** Código de salida; null si se cortó por el plazo, se detuvo o lo mató una señal. */
  codigo: number | null;
  senal: string | null;
  fin: FinJuego;
  stdout: string;
  stderr: string;
  stdoutTruncada: boolean;
  stderrTruncada: boolean;
  duracionMs: number;
  /** true: el programa no llegó a ejecutarse; las salidas son las del compilador (Go). */
  compilacion: boolean;
}

/** Varias entradas para el mismo programa (un reto guiado): se compila una vez y se corre por cada una. */
export interface PedidoLote {
  lenguaje: LenguajeJuego;
  version: string | null;
  codigo: string;
  entradas: string[];
  plazoSeg: number;
}

export interface CorridaLote {
  codigo: number | null;
  fin: FinJuego;
  stdout: string;
  stderr: string;
  truncada: boolean;
  duracionMs: number;
}

export interface ResultadoLote {
  lenguaje: LenguajeJuego;
  version: string;
  /** Salida del compilador si no compiló (entonces `corridas` va vacío). */
  compilacion: string | null;
  /** Una por entrada, en orden; tras «Detener» o un plazo vencido se dejan de lanzar las demás. */
  corridas: CorridaLote[];
  detenido: boolean;
  duracionMs: number;
}

export interface LenguajeInstalado {
  lenguaje: LenguajeJuego;
  versiones: string[];
  predeterminada: string | null;
}

export interface EstadoJuego {
  lenguajes: LenguajeInstalado[];
  enCurso: boolean;
}

export interface DepsAreaJuego {
  /** Versiones instaladas del lenguaje (la más nueva primero) y la predeterminada del catálogo. */
  versiones(l: LenguajeJuego): Promise<{ versiones: string[]; predeterminada: string | null }>;
  /** Ruta ABSOLUTA del intérprete de esa versión. */
  exe(l: LenguajeJuego, version: string): string;
  /** Carpetas que se suman al PATH del proceso (Bash: las utilidades básicas). */
  rutas?(l: LenguajeJuego, version: string): string[];
  /** Carpeta donde se crean las temporales (por omisión la del sistema). */
  carpetaBase?: string;
  /**
   * Carpeta PROPIA del usuario para la caché de compilación (Go), que se conserva entre
   * ejecuciones: la de datos de la app. Sin ella, la caché va dentro de la carpeta de cada
   * ejecución y se borra al terminar (nunca en una carpeta de nombre fijo de la temporal).
   */
  carpetaCache?: string;
  /** Tope de la caché (por omisión `LIMITES_JUEGO.cacheMaxBytes`). */
  cacheMaxBytes?: number;
  /** Entorno del que se copian las pocas variables de arranque (por omisión `process.env`). */
  entornoBase?: NodeJS.ProcessEnv;
  lanzar?: LanzarJuego;
  /** Corta la rama (Job o grupo): se llama aunque el principal ya haya salido (`salio`), por los nietos. */
  matar?: (hijo: HijoJuego, salio: boolean) => void;
  /** Al terminar la ejecución: libera lo que la contiene (el Job de Windows). */
  soltar?: (hijo: HijoJuego) => void;
  ahora?: () => number;
  /** Programa `fn` para dentro de `ms`; devuelve cómo cancelarlo. */
  programar?: (fn: () => void, ms: number) => () => void;
}

/** Cuánto se espera a que el proceso muerto cierre sus flujos antes de dar la ejecución por hecha. */
export const ESPERA_CIERRE_MS = 3000;
/** Tras salir el proceso principal, cuánto se espera a que se cierren sus flujos (un nieto los puede retener). */
export const GRACIA_FLUJOS_MS = 2000;

const invalido = (campo: string): ErrorWolf =>
  new ErrorWolf('herramientas.juego_invalido', `Dato no válido: ${campo}.`, { campo });

const programarReal = (fn: () => void, ms: number): (() => void) => {
  const t = setTimeout(fn, ms);
  return () => clearTimeout(t);
};

const conNul = (t: string): boolean => t.includes('\0');

/** Valida lo que viene de la ventana; lo raro se rechaza, el plazo se acota. */
export function validarPedidoJuego(v: unknown): PedidoJuego {
  if (v === null || typeof v !== 'object') throw invalido('pedido');
  const o = v as Record<string, unknown>;
  if (!esLenguajeJuego(o['lenguaje'])) throw invalido('lenguaje');
  const version = o['version'];
  if (
    version !== null &&
    version !== undefined &&
    (typeof version !== 'string' || !/^[0-9A-Za-z._-]{1,40}$/.test(version))
  ) {
    throw invalido('version');
  }
  const codigo = o['codigo'];
  if (
    typeof codigo !== 'string' ||
    conNul(codigo) ||
    Buffer.byteLength(codigo, 'utf8') > LIMITES_JUEGO.codigoMax
  ) {
    throw invalido('codigo');
  }
  const entrada = o['entrada'] ?? '';
  if (
    typeof entrada !== 'string' ||
    conNul(entrada) ||
    Buffer.byteLength(entrada, 'utf8') > LIMITES_JUEGO.entradaMax
  ) {
    throw invalido('entrada');
  }
  const plazo = o['plazoSeg'];
  let plazoSeg: number = LIMITES_JUEGO.plazoDefectoSeg;
  if (plazo !== undefined && plazo !== null) {
    if (typeof plazo !== 'number' || !Number.isFinite(plazo)) throw invalido('plazoSeg');
    plazoSeg = Math.min(LIMITES_JUEGO.plazoMaxSeg, Math.max(1, Math.round(plazo)));
  }
  return {
    lenguaje: o['lenguaje'],
    version: typeof version === 'string' ? version : null,
    codigo,
    entrada,
    plazoSeg,
  };
}

/** Valida un lote (lo arma el núcleo a partir del catálogo; el código sí viene de la ventana). */
export function validarPedidoLote(v: unknown): PedidoLote {
  if (v === null || typeof v !== 'object') throw invalido('pedido');
  const o = v as Record<string, unknown>;
  const base = validarPedidoJuego({
    lenguaje: o['lenguaje'],
    version: o['version'],
    codigo: o['codigo'],
    plazoSeg: o['plazoSeg'],
  });
  const entradas = o['entradas'];
  if (
    !Array.isArray(entradas) ||
    entradas.length === 0 ||
    entradas.length > LIMITES_JUEGO.loteMax ||
    entradas.some(
      (e) =>
        typeof e !== 'string' ||
        conNul(e) ||
        Buffer.byteLength(e, 'utf8') > LIMITES_JUEGO.entradaMax,
    )
  ) {
    throw invalido('entradas');
  }
  return {
    lenguaje: base.lenguaje,
    version: base.version,
    codigo: base.codigo,
    entradas: entradas as string[],
    plazoSeg: Math.min(base.plazoSeg, LIMITES_JUEGO.plazoLoteMaxSeg),
  };
}

/** Lo que se guarda de un flujo: hasta el tope, y se anota si hubo más. */
class Captura {
  private partes: Buffer[] = [];
  private bytes = 0;
  truncada = false;

  constructor(private readonly tope: number) {}

  agregar(trozo: Uint8Array | string): void {
    const b = typeof trozo === 'string' ? Buffer.from(trozo, 'utf8') : Buffer.from(trozo);
    const libre = this.tope - this.bytes;
    if (b.byteLength > libre) this.truncada = true;
    if (libre <= 0) return;
    const parte = b.byteLength > libre ? b.subarray(0, libre) : b;
    this.partes.push(parte);
    this.bytes += parte.byteLength;
  }

  /** Texto UTF-8; un carácter cortado por el tope se descarta en vez de salir como «�». */
  texto(): string {
    const dec = new StringDecoder('utf8');
    return dec.write(Buffer.concat(this.partes));
  }
}

/** Un proceso de una ejecución: el compilador o el programa. */
interface Paso {
  exe: string;
  args: string[];
  entrada: string;
  plazoMs: number;
  tope: number;
}

interface SalidaPaso {
  codigo: number | null;
  senal: string | null;
  fin: FinJuego;
  stdout: string;
  stderr: string;
  stdoutTruncada: boolean;
  stderrTruncada: boolean;
  duracionMs: number;
}

/** Lo que se prepara una vez por ejecución: carpeta, archivo, intérprete y entorno. */
interface Preparado {
  version: string;
  exe: string;
  carpeta: string;
  archivo: string;
  env: NodeJS.ProcessEnv;
  senal: AbortSignal;
}

export class AreaJuego {
  private enCurso = false;
  private control: AbortController | null = null;
  private terminar: (() => void) | null = null;

  constructor(private readonly deps: DepsAreaJuego) {}

  async estado(): Promise<EstadoJuego> {
    const lenguajes: LenguajeInstalado[] = [];
    for (const lenguaje of LENGUAJES_JUEGO) {
      let r: { versiones: string[]; predeterminada: string | null };
      try {
        r = await this.deps.versiones(lenguaje);
      } catch {
        r = { versiones: [], predeterminada: null };
      }
      lenguajes.push({ lenguaje, ...r });
    }
    return { lenguajes, enCurso: this.enCurso };
  }

  /** Detiene la ejecución en curso (solo su PID y su rama); false si no había ninguna. */
  detener(): boolean {
    if (!this.enCurso) return false;
    this.control?.abort();
    this.terminar?.();
    return true;
  }

  async ejecutar(entrada: unknown): Promise<ResultadoJuego> {
    const p = validarPedidoJuego(entrada);
    return this.conCarpeta(p.lenguaje, p.version, p.codigo, async (c) => {
      const tope = LIMITES_JUEGO.salidaMax;
      const comun = { lenguaje: p.lenguaje, version: c.version };
      const compilado = await this.compilar(p.lenguaje, c, tope);
      if (compilado !== null) return { ...comun, ...compilado, compilacion: true };
      const r = await this.correr(c, {
        ...this.programa(p.lenguaje, c),
        entrada: p.entrada,
        plazoMs: p.plazoSeg * 1000,
        tope,
      });
      return { ...comun, ...r, compilacion: false };
    });
  }

  /** El mismo programa con varias entradas (un reto): compila una vez y corre una vez por entrada. */
  async ejecutarLote(entrada: unknown): Promise<ResultadoLote> {
    const p = validarPedidoLote(entrada);
    const ahora = this.deps.ahora ?? Date.now;
    const inicio = ahora();
    return this.conCarpeta(p.lenguaje, p.version, p.codigo, async (c) => {
      const tope = LIMITES_JUEGO.salidaLoteMax;
      const fin = (compilacion: string | null, corridas: CorridaLote[]): ResultadoLote => ({
        lenguaje: p.lenguaje,
        version: c.version,
        compilacion,
        corridas,
        detenido: c.senal.aborted,
        duracionMs: Math.max(0, ahora() - inicio),
      });
      const compilado = await this.compilar(p.lenguaje, c, tope);
      if (compilado !== null) {
        return fin(compilado.stderr || compilado.stdout || `(${String(compilado.codigo)})`, []);
      }
      const corridas: CorridaLote[] = [];
      for (const e of p.entradas) {
        const r = await this.correr(c, {
          ...this.programa(p.lenguaje, c),
          entrada: e,
          plazoMs: p.plazoSeg * 1000,
          tope,
        });
        corridas.push({
          codigo: r.codigo,
          fin: r.fin,
          stdout: r.stdout,
          stderr: r.stderr,
          truncada: r.stdoutTruncada,
          duracionMs: r.duracionMs,
        });
        // Un bucle sin fin lo sería en todas: no se gasta el plazo de las demás.
        if (r.fin !== 'normal') break;
      }
      return fin(null, corridas);
    });
  }

  /** Qué se ejecuta: el intérprete con el archivo o el binario recién compilado (Go, Rust, Zig). */
  private programa(lenguaje: LenguajeJuego, c: Preparado): { exe: string; args: string[] } {
    if (lenguaje === 'go' || lenguaje === 'rust' || lenguaje === 'zig') {
      return { exe: path.join(c.carpeta, BINARIO_GO), args: [] };
    }
    if (lenguaje === 'csharp') return { exe: c.exe, args: ['run', c.archivo, '--no-build'] };
    return { exe: c.exe, args: argumentosJuego(lenguaje, c.archivo) };
  }

  /** Compila (Go, Rust, Zig, C#). Devuelve null si compiló (o si no se compila) y la salida si no. */
  private async compilar(
    lenguaje: LenguajeJuego,
    c: Preparado,
    tope: number,
  ): Promise<SalidaPaso | null> {
    if (!COMPILADOS_JUEGO.includes(lenguaje)) return null;
    const r = await this.correr(c, {
      exe: c.exe,
      args: argumentosJuego(lenguaje, c.archivo),
      entrada: '',
      plazoMs: LIMITES_JUEGO.plazoCompilarSeg * 1000,
      tope,
    });
    return r.fin === 'normal' && r.codigo === 0 ? null : r;
  }

  /** Una ejecución a la vez, en una carpeta temporal nueva que se borra al terminar. */
  private async conCarpeta<T>(
    lenguaje: LenguajeJuego,
    pedida: string | null,
    codigo: string,
    hacer: (c: Preparado) => Promise<T>,
  ): Promise<T> {
    if (this.enCurso) {
      throw new ErrorWolf('herramientas.juego_ocupado', 'Ya hay un fragmento en ejecución.');
    }
    this.enCurso = true;
    const control = new AbortController();
    this.control = control;
    let carpeta: string | null = null;
    try {
      const { versiones, predeterminada } = await this.deps.versiones(lenguaje);
      const version = pedida ?? predeterminada ?? versiones[0] ?? null;
      if (version === null || !versiones.includes(version)) {
        throw new ErrorWolf(
          'herramientas.juego_sin_runtime',
          'Ese lenguaje no está instalado: instálelo desde Versiones.',
          { lenguaje },
        );
      }
      const exe = this.deps.exe(lenguaje, version);
      const base = this.deps.carpetaBase ?? os.tmpdir();
      carpeta = await mkdtemp(path.join(base, 'wolfcore-juego-'));
      const archivo = `programa.${EXTENSION_JUEGO[lenguaje]}`;
      await writeFile(path.join(carpeta, archivo), codigo, 'utf8');
      if (lenguaje === 'sql') {
        await writeFile(path.join(carpeta, ARCHIVO_MOTOR_SQL), MOTOR_SQL_PYTHON, 'utf8');
      }
      const conCache = ['go', 'zig', 'typescript', 'dart', 'csharp'].includes(lenguaje);
      const variables = conCache
        ? variablesJuego(lenguaje, await this.prepararCache(base, carpeta))
        : {};
      if (lenguaje === 'csharp') variables.DOTNET_ROOT = path.dirname(exe);
      for (const [k, v] of Object.entries(variables)) {
        if (CARPETAS_DE_CACHE.has(k)) await mkdir(v, { recursive: true, mode: 0o700 });
      }
      const env = entornoJuego(this.deps.entornoBase ?? process.env, path.dirname(exe), carpeta, {
        rutas: this.deps.rutas?.(lenguaje, version) ?? [],
        variables,
      });
      return await hacer({ version, exe, carpeta, archivo, env, senal: control.signal });
    } finally {
      this.enCurso = false;
      this.control = null;
      this.terminar = null;
      if (carpeta !== null) {
        // Windows puede tardar en soltar la carpeta tras matar el proceso: se reintenta.
        await rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(
          () => undefined,
        );
      }
    }
  }

  private cacheRevisada: number | null = null;
  private antiguaRetirada = false;

  /**
   * Dónde va la caché de compilación de esta ejecución. La persistente es la carpeta dada (la de
   * datos de la app, solo del usuario) y tiene tope: si lo pasa se vacía entera, que para el
   * compilador solo significa compilar de nuevo. Se mide como mucho una vez por intervalo y nunca
   * con una compilación en marcha (hay una ejecución a la vez).
   */
  private async prepararCache(base: string, carpeta: string): Promise<string> {
    if (!this.antiguaRetirada) {
      this.antiguaRetirada = true;
      await retirarCacheAntigua(path.join(base, CACHE_ANTIGUA));
    }
    const cache = this.deps.carpetaCache;
    if (cache === undefined) return path.join(carpeta, 'cache');
    const ahora = (this.deps.ahora ?? Date.now)();
    if (this.cacheRevisada === null || ahora - this.cacheRevisada >= LIMITES_JUEGO.cacheRevisarMs) {
      this.cacheRevisada = ahora;
      const tope = this.deps.cacheMaxBytes ?? LIMITES_JUEGO.cacheMaxBytes;
      if (await pasaDe(cache, tope)) {
        await rm(cache, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(
          () => undefined,
        );
      }
    }
    await mkdir(cache, { recursive: true, mode: 0o700 });
    return cache;
  }

  private correr(c: Preparado, p: Paso): Promise<SalidaPaso> {
    const ahora = this.deps.ahora ?? Date.now;
    const programar = this.deps.programar ?? programarReal;
    const lanzar = this.deps.lanzar ?? lanzarJuegoReal;
    const matar = this.deps.matar ?? matarJuegoReal;
    const soltar = this.deps.soltar ?? soltarJuegoReal;
    const inicio = ahora();
    const stdout = new Captura(p.tope);
    const stderr = new Captura(p.tope);
    return new Promise<SalidaPaso>((resolver, rechazar) => {
      let fin: FinJuego = 'normal';
      let hecho = false;
      let salio = false;
      let hijo: HijoJuego | null = null;
      const cancelar: (() => void)[] = [];
      const limpiarTemporizadores = (): void => {
        for (const x of cancelar.splice(0)) x();
      };
      const resultado = (codigo: number | null, sen: string | null): SalidaPaso => ({
        codigo,
        senal: sen,
        fin,
        stdout: stdout.texto(),
        stderr: stderr.texto(),
        stdoutTruncada: stdout.truncada,
        stderrTruncada: stderr.truncada,
        duracionMs: Math.max(0, ahora() - inicio),
      });
      const cerrar = (codigo: number | null, sen: string | null): void => {
        if (hecho) return;
        hecho = true;
        limpiarTemporizadores();
        if (hijo !== null) soltar(hijo);
        resolver(resultado(codigo, sen));
      };
      const cortar = (motivo: 'plazo' | 'detenido'): void => {
        if (hecho || fin !== 'normal') return;
        fin = motivo;
        limpiarTemporizadores();
        if (hijo === null) {
          cerrar(null, null);
          return;
        }
        matar(hijo, salio);
        // Si el proceso no cierra sus flujos a tiempo, se da por terminado igualmente.
        cancelar.push(programar(() => cerrar(null, null), ESPERA_CIERRE_MS));
      };
      this.terminar = () => cortar('detenido');
      // Detenida mientras se preparaba (o entre dos pasos): ni se lanza.
      if (c.senal.aborted) {
        cortar('detenido');
        return;
      }
      try {
        hijo = lanzar(p.exe, p.args, {
          cwd: c.carpeta,
          env: c.env,
          conEntrada: p.entrada !== '',
        });
      } catch {
        rechazar(noLanza());
        return;
      }
      const h = hijo;
      h.stdout?.on('data', (t) => stdout.agregar(t));
      h.stderr?.on('data', (t) => stderr.agregar(t));
      h.once('error', () => {
        if (hecho) return;
        hecho = true;
        limpiarTemporizadores();
        rechazar(noLanza());
      });
      h.once('exit', (...a: unknown[]) => {
        salio = true;
        const codigo = typeof a[0] === 'number' ? a[0] : null;
        const sen = typeof a[1] === 'string' ? a[1] : null;
        // Un nieto puede retener los flujos: no se espera para siempre.
        if (fin === 'normal') {
          cancelar.push(
            programar(() => {
              // Si los flujos siguen abiertos hay un nieto colgado: se corta toda la rama.
              matar(h, true);
              cerrar(codigo, sen);
            }, GRACIA_FLUJOS_MS),
          );
        }
      });
      h.once('close', (...a: unknown[]) => {
        cerrar(typeof a[0] === 'number' ? a[0] : null, typeof a[1] === 'string' ? a[1] : null);
      });
      cancelar.push(programar(() => cortar('plazo'), p.plazoMs));
      if (p.entrada !== '' && h.stdin) {
        // Si el programa se cierra sin leer, escribir falla: lo dice su código de salida.
        h.stdin.on?.('error', () => undefined);
        h.stdin.end(p.entrada);
      }
    });
  }
}

const noLanza = (): ErrorWolf =>
  new ErrorWolf(
    'herramientas.juego_no_lanza',
    'No se pudo iniciar el intérprete. Revise que la versión siga instalada.',
  );
