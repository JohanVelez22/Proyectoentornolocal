import { mkdtemp, rm, writeFile } from 'node:fs/promises';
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

/**
 * Área de juego de código (G2e): un fragmento de PHP, JavaScript (Node) o Python que se ejecuta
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
 */

export const LENGUAJES_JUEGO = ['php', 'javascript', 'python'] as const;
export type LenguajeJuego = (typeof LENGUAJES_JUEGO)[number];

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
} as const;

/** Extensión del archivo de cada lenguaje (también la de «Guardar como»). */
export const EXTENSION_JUEGO: Record<LenguajeJuego, string> = {
  php: 'php',
  javascript: 'js',
  python: 'py',
};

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
  }
}

/** Solo estas variables del proceso se copian (las pide Windows para arrancar cualquier programa). */
const VARIABLES_DE_ARRANQUE = ['SYSTEMROOT', 'WINDIR', 'SYSTEMDRIVE'];

/**
 * Entorno del proceso: mínimo y cerrado. No hereda nada del proceso de WolfCore Dev (ni claves,
 * ni tokens, ni `NODE_OPTIONS`). `TEMP`, `HOME` y afines apuntan a la carpeta propia.
 */
export function entornoJuego(
  heredado: NodeJS.ProcessEnv,
  carpetaExe: string,
  carpeta: string,
): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(heredado)) {
    if (v !== undefined && VARIABLES_DE_ARRANQUE.includes(k.toUpperCase())) env[k] = v;
  }
  return {
    ...env,
    PATH: carpetaExe,
    TEMP: carpeta,
    TMP: carpeta,
    TMPDIR: carpeta,
    HOME: carpeta,
    USERPROFILE: carpeta,
    LANG: 'C.UTF-8',
    LC_ALL: 'C.UTF-8',
    NO_COLOR: '1',
    PYTHONDONTWRITEBYTECODE: '1',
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
  /** Carpeta donde se crean las temporales (por omisión la del sistema). */
  carpetaBase?: string;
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

/** Lo que se guarda de un flujo: hasta el tope, y se anota si hubo más. */
class Captura {
  private partes: Buffer[] = [];
  private bytes = 0;
  truncada = false;

  agregar(trozo: Uint8Array | string): void {
    const b = typeof trozo === 'string' ? Buffer.from(trozo, 'utf8') : Buffer.from(trozo);
    const libre = LIMITES_JUEGO.salidaMax - this.bytes;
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
    if (this.enCurso) {
      throw new ErrorWolf('herramientas.juego_ocupado', 'Ya hay un fragmento en ejecución.');
    }
    this.enCurso = true;
    const control = new AbortController();
    this.control = control;
    let carpeta: string | null = null;
    try {
      const { versiones, predeterminada } = await this.deps.versiones(p.lenguaje);
      const version = p.version ?? predeterminada ?? versiones[0] ?? null;
      if (version === null || !versiones.includes(version)) {
        throw new ErrorWolf(
          'herramientas.juego_sin_runtime',
          'Ese lenguaje no está instalado: instálelo desde Versiones.',
          { lenguaje: p.lenguaje },
        );
      }
      const exe = this.deps.exe(p.lenguaje, version);
      carpeta = await mkdtemp(path.join(this.deps.carpetaBase ?? os.tmpdir(), 'wolfcore-juego-'));
      const archivo = `programa.${EXTENSION_JUEGO[p.lenguaje]}`;
      await writeFile(path.join(carpeta, archivo), p.codigo, 'utf8');
      return await this.correr(p, version, exe, carpeta, archivo, control.signal);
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

  private correr(
    p: PedidoJuego,
    version: string,
    exe: string,
    carpeta: string,
    archivo: string,
    senal: AbortSignal,
  ): Promise<ResultadoJuego> {
    const ahora = this.deps.ahora ?? Date.now;
    const programar = this.deps.programar ?? programarReal;
    const lanzar = this.deps.lanzar ?? lanzarJuegoReal;
    const matar = this.deps.matar ?? matarJuegoReal;
    const soltar = this.deps.soltar ?? soltarJuegoReal;
    const inicio = ahora();
    const stdout = new Captura();
    const stderr = new Captura();
    return new Promise<ResultadoJuego>((resolver, rechazar) => {
      let fin: FinJuego = 'normal';
      let hecho = false;
      let salio = false;
      let hijo: HijoJuego | null = null;
      const cancelar: (() => void)[] = [];
      const limpiarTemporizadores = (): void => {
        for (const c of cancelar.splice(0)) c();
      };
      const resultado = (codigo: number | null, sen: string | null): ResultadoJuego => ({
        lenguaje: p.lenguaje,
        version,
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
      // Detenida mientras se preparaba: ni se lanza.
      if (senal.aborted) {
        cortar('detenido');
        return;
      }
      try {
        hijo = lanzar(exe, argumentosJuego(p.lenguaje, archivo), {
          cwd: carpeta,
          env: entornoJuego(this.deps.entornoBase ?? process.env, path.dirname(exe), carpeta),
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
      cancelar.push(programar(() => cortar('plazo'), p.plazoSeg * 1000));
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
