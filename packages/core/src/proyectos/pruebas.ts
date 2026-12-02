import { createHash } from 'node:crypto';
import { mkdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { ErrorWolf } from '../errores';
import type { Rutas } from '../rutas';
import { escribirAtomico } from '../sitios/urlbase';
import type { Sitio } from '../tipos';
import { esSecreta, leerEnv } from './env/leer';
import { MENSAJE_NO_CONFIADO, sanear } from './recetas';

/**
 * Pruebas por sitio (G5b): «Ejecutar pruebas» en la tarjeta del proyecto.
 *
 * - El ejecutor se DETECTA (Pest, `php artisan test`, PHPUnit, `npm`/`pnpm`/`yarn test` según el
 *   lockfile, `pytest`): el comando sale de una lista cerrada, nunca de lo que escriba alguien.
 * - Nada corre sin que el usuario lo pulse: la interfaz muestra el comando exacto y lo devuelve al
 *   ejecutar; si la detección ya no da ese mismo comando, no se ejecuta (`pruebas.comando_cambio`).
 * - Corre sin shell, en la carpeta del proyecto, con el PHP/Node/Python del sitio
 *   (`ProcesosProyecto.ejecutarPruebas`). Cancelar mata solo el árbol de su propio proceso.
 * - La salida (enmascarada de secretos) llega en vivo y se guarda el último resultado con un
 *   resumen: pasadas, fallidas y duración.
 */

export const EJECUTORES_PRUEBAS = [
  'pest',
  'artisan',
  'phpunit',
  'npm',
  'pnpm',
  'yarn',
  'pytest',
] as const;
export type EjecutorPruebas = (typeof EJECUTORES_PRUEBAS)[number];

export interface EjecutorDetectado {
  id: EjecutorPruebas;
  /** Lista de argumentos exacta (sin shell); el primero es el programa que resuelve el sitio. */
  comando: string[];
  /**
   * npm/pnpm/yarn: lo que de verdad corre (`scripts.test` y, si existen, `pretest`/`posttest` de
   * package.json), para mostrarlo antes de ejecutar.
   */
  scripts?: { pretest?: string; test: string; posttest?: string };
  /**
   * Huella (SHA-256) del comando y de esos scripts: la interfaz la devuelve al ejecutar y, si el
   * proyecto cambió desde que se mostró, no corre (`pruebas.comando_cambio`).
   */
  huella: string;
}

/** Huella de lo que se mostró: el comando y, en Node, el texto de sus scripts. */
export function huellaPruebas(
  comando: readonly string[],
  scripts?: EjecutorDetectado['scripts'],
): string {
  return createHash('sha256')
    .update(JSON.stringify({ v: 1, comando, scripts: scripts ?? null }))
    .digest('hex');
}

/** Comando de cada ejecutor: la única forma en que se puede lanzar. */
export const COMANDO_PRUEBAS: Record<EjecutorPruebas, readonly string[]> = {
  pest: ['php', 'vendor/bin/pest'],
  artisan: ['php', 'artisan', 'test'],
  phpunit: ['php', 'vendor/bin/phpunit'],
  npm: ['npm', 'test'],
  pnpm: ['pnpm', 'test'],
  yarn: ['yarn', 'test'],
  pytest: ['python', '-m', 'pytest'],
};

/** El `test` que pone `npm init`: no es una prueba, falla siempre. */
const TEST_POR_DEFECTO = /no test specified/i;

async function esArchivo(ruta: string): Promise<boolean> {
  return (await stat(ruta).catch(() => null))?.isFile() ?? false;
}
async function esCarpeta(ruta: string): Promise<boolean> {
  return (await stat(ruta).catch(() => null))?.isDirectory() ?? false;
}
async function leerTexto(ruta: string, max = 512 * 1024): Promise<string | null> {
  const st = await stat(ruta).catch(() => null);
  if (!st?.isFile() || st.size > max) return null;
  return readFile(ruta, 'utf8').catch(() => null);
}

/**
 * Ejecutores de pruebas que tiene el proyecto, en orden de preferencia (el primero es el que se
 * propone). Solo mira archivos; no ejecuta nada.
 */
export async function detectarPruebas(carpeta: string): Promise<EjecutorDetectado[]> {
  const res: EjecutorDetectado[] = [];
  const en = (...p: string[]): string => path.join(carpeta, ...p);
  const agregar = (id: EjecutorPruebas, scripts?: EjecutorDetectado['scripts']): void => {
    const comando = [...COMANDO_PRUEBAS[id]];
    res.push({
      id,
      comando,
      ...(scripts ? { scripts } : {}),
      huella: huellaPruebas(comando, scripts),
    });
  };
  if (await esArchivo(en('vendor', 'bin', 'pest'))) agregar('pest');
  // `php artisan test` existe con Laravel y su paquete Collision (lo trae por defecto).
  if (
    (await esArchivo(en('artisan'))) &&
    (await esCarpeta(en('vendor', 'nunomaduro', 'collision')))
  ) {
    agregar('artisan');
  }
  if (await esArchivo(en('vendor', 'bin', 'phpunit'))) agregar('phpunit');

  const pkg = await leerTexto(en('package.json'));
  if (pkg !== null) {
    let scripts: Record<string, unknown> = {};
    try {
      const sc = (JSON.parse(pkg) as { scripts?: unknown })?.scripts;
      if (sc && typeof sc === 'object' && !Array.isArray(sc))
        scripts = sc as Record<string, unknown>;
    } catch {
      scripts = {};
    }
    const texto = (k: string): string | undefined =>
      typeof scripts[k] === 'string' ? (scripts[k] as string).slice(0, 2000) : undefined;
    const test = texto('test');
    if (test !== undefined && test.trim() && !TEST_POR_DEFECTO.test(test)) {
      const pre = texto('pretest');
      const post = texto('posttest');
      const sc = {
        ...(pre !== undefined ? { pretest: pre } : {}),
        test,
        ...(post !== undefined ? { posttest: post } : {}),
      };
      if (await esArchivo(en('pnpm-lock.yaml'))) agregar('pnpm', sc);
      else if (await esArchivo(en('yarn.lock'))) agregar('yarn', sc);
      else agregar('npm', sc);
    }
  }

  const pyproject = (await leerTexto(en('pyproject.toml'))) ?? '';
  const setupCfg = (await leerTexto(en('setup.cfg'))) ?? '';
  const tox = (await leerTexto(en('tox.ini'))) ?? '';
  if (
    (await esArchivo(en('pytest.ini'))) ||
    (await esArchivo(en('conftest.py'))) ||
    /^\s*\[tool\.pytest/m.test(pyproject) ||
    /^\s*\[tool:pytest\]/m.test(setupCfg) ||
    /^\s*\[pytest\]/m.test(tox)
  ) {
    agregar('pytest');
  }
  return res;
}

/** ¿Es exactamente uno de los comandos de la lista cerrada? */
export function esComandoPruebas(comando: unknown): comando is string[] {
  return (
    Array.isArray(comando) &&
    Object.values(COMANDO_PRUEBAS).some(
      (c) => c.length === comando.length && c.every((a, i) => a === comando[i]),
    )
  );
}

export interface ResumenPruebas {
  pasadas: number | null;
  fallidas: number | null;
}

// eslint-disable-next-line no-control-regex
const ANSI = /\x1b\[[0-9;?]*[ -/]*[@-~]/g;
const num = (re: RegExp, t: string): number | null => {
  const m = re.exec(t);
  return m ? Number(m[1]) : null;
};

/**
 * Pasadas y fallidas a partir de la salida (la última línea de resumen que se reconozca):
 * Pest/Collision, Jest y Vitest (`Tests: 2 failed, 8 passed`), PHPUnit (`OK (10 tests…)` o
 * `Tests: 10, Assertions: 20, Failures: 2, Errors: 1`) y pytest (`== 2 failed, 8 passed in 0.1s ==`).
 * Sin un resumen reconocible, null en ambos.
 */
export function resumirSalida(lineas: readonly string[]): ResumenPruebas {
  for (let i = lineas.length - 1; i >= 0; i--) {
    const l = lineas[i]!.replace(ANSI, '').trim();
    const ok = /^OK \((\d+) tests?/.exec(l);
    if (ok) return { pasadas: Number(ok[1]), fallidas: 0 };
    const phpunit = /^Tests: (\d+), Assertions: \d+/.exec(l);
    if (phpunit) {
      const total = Number(phpunit[1]);
      const fallidas = (num(/Failures: (\d+)/, l) ?? 0) + (num(/Errors: (\d+)/, l) ?? 0);
      const omitidas = (num(/Skipped: (\d+)/, l) ?? 0) + (num(/Incomplete: (\d+)/, l) ?? 0);
      return { pasadas: Math.max(0, total - fallidas - omitidas), fallidas };
    }
    const pytest = /^=+ (.*) in [\d.]+s/.exec(l);
    if (pytest && /\b(passed|failed|error)/.test(pytest[1]!)) {
      return {
        pasadas: num(/(\d+) passed/, pytest[1]!) ?? 0,
        fallidas: (num(/(\d+) failed/, pytest[1]!) ?? 0) + (num(/(\d+) errors?/, pytest[1]!) ?? 0),
      };
    }
    const general = /^Tests:?\s+(.*)$/.exec(l);
    if (general && /\b(passed|failed)\b/.test(general[1]!)) {
      return {
        pasadas: num(/(\d+) passed/, general[1]!) ?? 0,
        fallidas: num(/(\d+) failed/, general[1]!) ?? 0,
      };
    }
  }
  return { pasadas: null, fallidas: null };
}

export const ESTADOS_PRUEBAS = ['ok', 'fallo', 'cancelada', 'error'] as const;

const ResultadoPruebasSchema = z.object({
  ejecutor: z.enum(EJECUTORES_PRUEBAS),
  comando: z.array(z.string().max(200)).max(10),
  inicio: z.string().max(40),
  duracionMs: z.number().int().min(0),
  codigo: z.number().int().nullable(),
  estado: z.enum(ESTADOS_PRUEBAS),
  pasadas: z.number().int().min(0).nullable(),
  fallidas: z.number().int().min(0).nullable(),
  /** Últimas líneas de la salida (enmascaradas). */
  salida: z.array(z.string()).max(400),
  /** Motivo si no se pudo lanzar (sin rutas ni secretos: ya saneado). */
  mensaje: z.string().max(2000).optional(),
});
export type ResultadoPruebas = z.infer<typeof ResultadoPruebasSchema>;

export interface EstadoPruebas {
  ejecutores: EjecutorDetectado[];
  ultimo: ResultadoPruebas | null;
  /**
   * El usuario marcó «Confío en este repositorio» (y el proyecto no está pendiente): sin eso las
   * pruebas no corren, como las tareas y los procesos (`proyectos.no_confiado`).
   */
  confiado: boolean;
  /** Corrida en marcha (sus líneas hasta ahora), o null. */
  enCurso: {
    ejecutor: EjecutorPruebas;
    comando: string[];
    inicio: string;
    salida: string[];
  } | null;
}

/** Las líneas llegan agrupadas (cada ~50 ms) para no saturar el IPC con una salida larga. */
export type EventoPruebas =
  | { sitioId: string; tipo: 'lineas'; lineas: string[] }
  | { sitioId: string; tipo: 'fin'; resultado: ResultadoPruebas };

export interface DepsPruebas {
  rutas: Pick<Rutas, 'resultadoPruebas'>;
  leerSitios: () => Promise<Sitio[]>;
  /** Lanza el comando del sitio (sin shell, en su carpeta, con sus runtimes). */
  lanzar: (
    sitio: Sitio,
    comando: string[],
    o: { senal: AbortSignal; alLinea: (linea: string) => void },
  ) => Promise<{ codigo: number }>;
  emitir: (e: EventoPruebas) => void;
  detectar?: (carpeta: string) => Promise<EjecutorDetectado[]>;
  /**
   * Valores secretos del sitio que no deben verse en la salida: por omisión, los de sus `.env`
   * (`esSecreta`: por el nombre de la variable o la forma del valor).
   */
  secretos?: (sitio: Sitio) => Promise<string[]>;
  ahora?: () => Date;
  /** Cada cuánto se envían las líneas acumuladas (ms; por omisión 50). */
  intervaloLineasMs?: number;
}

/** Líneas que se guardan con el resultado y que se conservan en memoria durante la corrida. */
const MAX_LINEAS_GUARDADAS = 400;
const MAX_LINEAS_VIVO = 2000;
/** `.env` del proyecto de los que se toman los valores secretos a ocultar. */
const ARCHIVOS_ENV = ['.env', '.env.local', '.env.testing'];

/** Valores secretos de los `.env` del proyecto (al menos 4 caracteres). Nunca lanza. */
export async function secretosEnvProyecto(carpeta: string): Promise<string[]> {
  const res = new Set<string>();
  for (const nombre of ARCHIVOS_ENV) {
    const texto = await leerTexto(path.join(carpeta, nombre));
    if (texto === null) continue;
    for (const l of leerEnv(texto)) {
      if (l.tipo !== 'variable' || !l.clave || !l.valor || l.valor.length < 4) continue;
      if (esSecreta(l.clave, l.valor)) res.add(l.valor);
    }
  }
  return [...res];
}

/** Cambia por `••••` cada aparición de un valor secreto (los más largos primero). */
function ocultar(texto: string, secretos: readonly string[]): string {
  let t = texto;
  for (const v of secretos) if (t.includes(v)) t = t.split(v).join('••••');
  return t;
}

interface Corrida {
  control: AbortController;
  ejecutor: EjecutorPruebas;
  comando: string[];
  inicio: Date;
  salida: string[];
  /** Termina cuando la corrida acabó del todo (resultado guardado y emitido). */
  fin: Promise<unknown>;
}

export class PruebasSitios {
  private readonly enCurso = new Map<string, Corrida>();

  constructor(private readonly d: DepsPruebas) {}

  private ahora(): Date {
    return this.d.ahora?.() ?? new Date();
  }

  private async sitio(sitioId: string): Promise<Sitio> {
    const s = (await this.d.leerSitios()).find((x) => x.id === sitioId);
    if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${sitioId}`);
    return s;
  }

  private detectar(carpeta: string): Promise<EjecutorDetectado[]> {
    return (this.d.detectar ?? detectarPruebas)(carpeta);
  }

  async estado(sitioId: string): Promise<EstadoPruebas> {
    const s = await this.sitio(sitioId);
    const c = this.enCurso.get(sitioId);
    return {
      ejecutores: await this.detectar(s.carpeta),
      ultimo: await this.ultimo(sitioId),
      confiado: confiado(s),
      enCurso: c
        ? {
            ejecutor: c.ejecutor,
            comando: [...c.comando],
            inicio: c.inicio.toISOString(),
            salida: [...c.salida],
          }
        : null,
    };
  }

  async ultimo(sitioId: string): Promise<ResultadoPruebas | null> {
    const texto = await readFile(this.d.rutas.resultadoPruebas(sitioId), 'utf8').catch(() => null);
    if (texto === null) return null;
    try {
      const r = ResultadoPruebasSchema.safeParse(JSON.parse(texto));
      return r.success ? r.data : null;
    } catch {
      return null;
    }
  }

  /**
   * Ejecuta las pruebas con el ejecutor elegido. `comandoVisto` y `huellaVista` son lo que la
   * interfaz mostró (deben coincidir con lo detectado ahora, scripts de package.json incluidos) y
   * `confirmado` debe ser `true` (el usuario pulsó «Ejecutar pruebas»). Exige un proyecto de
   * confianza. Devuelve el resultado al terminar; las líneas llegan antes por `emitir`. Un fallo
   * al lanzar también queda como resultado (estado `error`).
   */
  async ejecutar(
    sitioId: string,
    ejecutor: unknown,
    comandoVisto: unknown,
    huellaVista: unknown,
    confirmado: unknown,
  ): Promise<ResultadoPruebas> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'pruebas.sin_confirmar',
        'Pulse «Ejecutar pruebas» para confirmar el comando.',
      );
    }
    if (
      typeof ejecutor !== 'string' ||
      !(EJECUTORES_PRUEBAS as readonly string[]).includes(ejecutor)
    ) {
      throw new ErrorWolf('pruebas.sin_ejecutor', 'No se encontró cómo ejecutar las pruebas.');
    }
    const s = await this.sitio(sitioId);
    if (!confiado(s)) throw new ErrorWolf('proyectos.no_confiado', MENSAJE_NO_CONFIADO);
    const det = (await this.detectar(s.carpeta)).find((e) => e.id === ejecutor);
    if (!det)
      throw new ErrorWolf('pruebas.sin_ejecutor', 'No se encontró cómo ejecutar las pruebas.');
    if (
      !esComandoPruebas(comandoVisto) ||
      JSON.stringify(comandoVisto) !== JSON.stringify(det.comando) ||
      huellaVista !== det.huella
    ) {
      throw new ErrorWolf(
        'pruebas.comando_cambio',
        'El comando de las pruebas cambió desde que se mostró: revíselo otra vez.',
      );
    }
    if (this.enCurso.has(sitioId)) {
      throw new ErrorWolf('pruebas.en_curso', 'Las pruebas de este proyecto ya están en marcha.');
    }
    let terminar!: () => void;
    const corrida: Corrida = {
      control: new AbortController(),
      ejecutor: det.id,
      comando: [...det.comando],
      inicio: this.ahora(),
      salida: [],
      fin: new Promise<void>((r) => {
        terminar = r;
      }),
    };
    this.enCurso.set(sitioId, corrida);
    try {
      return await this.correr(s, det, corrida);
    } finally {
      this.enCurso.delete(sitioId);
      terminar();
    }
  }

  private async correr(
    s: Sitio,
    det: EjecutorDetectado,
    corrida: Corrida,
  ): Promise<ResultadoPruebas> {
    const sitioId = s.id;
    const secretos = (
      await (this.d.secretos ?? ((x: Sitio) => secretosEnvProyecto(x.carpeta)))(s).catch(
        () => [] as string[],
      )
    )
      .filter((v) => typeof v === 'string' && v.length >= 4)
      .sort((a, b) => b.length - a.length);
    let pendientes: string[] = [];
    let temporizador: ReturnType<typeof setTimeout> | null = null;
    const enviar = (): void => {
      if (temporizador) clearTimeout(temporizador);
      temporizador = null;
      if (pendientes.length === 0) return;
      const lineas = pendientes;
      pendientes = [];
      this.d.emitir({ sitioId, tipo: 'lineas', lineas });
    };
    let codigo: number | null = null;
    let estado: ResultadoPruebas['estado'];
    let mensaje: string | undefined;
    try {
      const r = await this.d.lanzar(s, [...det.comando], {
        senal: corrida.control.signal,
        alLinea: (bruta) => {
          const linea = ocultar(sanear(bruta.replace(ANSI, '')), secretos);
          corrida.salida.push(linea);
          if (corrida.salida.length > MAX_LINEAS_VIVO) corrida.salida.shift();
          pendientes.push(linea);
          temporizador ??= setTimeout(enviar, this.d.intervaloLineasMs ?? 50);
        },
      });
      codigo = r.codigo;
      estado = corrida.control.signal.aborted ? 'cancelada' : r.codigo === 0 ? 'ok' : 'fallo';
    } catch (e) {
      estado = corrida.control.signal.aborted ? 'cancelada' : 'error';
      if (estado === 'error') {
        mensaje = ocultar(sanear(e instanceof Error ? e.message : String(e)), secretos);
      }
    }
    enviar();
    const fin = this.ahora();
    const resumen = resumirSalida(corrida.salida);
    const resultado: ResultadoPruebas = {
      ejecutor: det.id,
      comando: [...det.comando],
      inicio: corrida.inicio.toISOString(),
      duracionMs: Math.max(0, fin.getTime() - corrida.inicio.getTime()),
      codigo,
      estado,
      // Sin resumen reconocible, un código 0 no dice cuántas: se deja en null.
      pasadas: resumen.pasadas,
      fallidas: resumen.fallidas,
      salida: corrida.salida.slice(-MAX_LINEAS_GUARDADAS),
      ...(mensaje ? { mensaje } : {}),
    };
    await this.guardar(sitioId, resultado).catch((e: unknown) =>
      console.error('No se pudo guardar el resultado de las pruebas:', e),
    );
    this.d.emitir({ sitioId, tipo: 'fin', resultado });
    return resultado;
  }

  private async guardar(sitioId: string, r: ResultadoPruebas): Promise<void> {
    const ruta = this.d.rutas.resultadoPruebas(sitioId);
    await mkdir(path.dirname(ruta), { recursive: true });
    await escribirAtomico(ruta, Buffer.from(`${JSON.stringify(r, null, 2)}\n`, 'utf8'));
  }

  /** Cancela la corrida del sitio (mata solo el árbol de su propio proceso). */
  cancelar(sitioId: string): boolean {
    const c = this.enCurso.get(sitioId);
    if (!c) return false;
    c.control.abort();
    return true;
  }

  /**
   * Al cerrar la app: cancela todas las corridas y espera a que terminen, con un plazo (un nieto
   * que no suelta la salida no frena el cierre). Devuelve true si todas terminaron a tiempo.
   */
  async cancelarTodas(plazoMs = 8000): Promise<boolean> {
    const fines = [...this.enCurso.values()].map((c) => {
      c.control.abort();
      return c.fin;
    });
    if (fines.length === 0) return true;
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const plazo = new Promise<boolean>((r) => {
      temporizador = setTimeout(() => r(false), plazoMs);
    });
    try {
      return await Promise.race([Promise.all(fines).then(() => true), plazo]);
    } finally {
      clearTimeout(temporizador);
    }
  }
}

/** Proyecto de confianza: marcado por el usuario y sin nada pendiente (perfil importado). */
function confiado(s: Sitio): boolean {
  return s.confiado === true && !s.pendiente;
}
