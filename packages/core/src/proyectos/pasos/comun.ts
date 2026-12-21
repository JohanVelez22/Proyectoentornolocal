import path from 'node:path';
import type { BasesDeDatos, DatosConexion, MotorBd, ObjetivoBd } from '../../bd/basesDeDatos';
import { validarNombreBd } from '../../bd/clienteMysql';
import type { OpcionesRestaurar, ResultadoRestaurar } from '../../bd/respaldos';
import { MENSAJE_CANCELADO } from '../../plataforma/lanzar';
import { ErrorWolf } from '../../errores';
import type { Lanzador } from '../../plataforma/tipos';
import type { Rutas } from '../../rutas';
import { lanzamientoGradle, lanzamientoMaven } from '../../runtimes/lanzadoresJava';
import { carpetasRustup } from '../../runtimes/rust';
import { TIPOS_RUNTIME, type Runtimes, type VersionesRuntime } from '../../runtimes/runtimes';
import type { Sitio } from '../../tipos';
import { existe } from '../archivos';
import { motorBdDe, MOTORES_BD } from '../config';
import { detectarProyecto, type Deteccion } from '../detectar';
import type { Plantillas } from '../plantillas';
import type { ContextoPaso } from '../pasos';
import { sanear } from '../recetas';
import { carpetaVenv, nombreEjecutable, separadorPath } from '../../plataforma/sistema';
import { buscarEjecutableEnPath, separadorDelPath } from '../../plataforma/buscar';
import { existeConAlias } from '../../plataforma/winget';

/** Lo que necesitan los pasos reales. Todo se inyecta para poder probarlos sin procesos reales. */
export interface DepsPasos {
  rutas: Rutas;
  /** Lanza los comandos de los pasos (sin shell, en streaming y con `senal`). */
  lanzar: Lanzador;
  /** Node y Python del proyecto. */
  runtimes: Pick<Runtimes, 'paraProyecto' | 'carpetasPath' | 'rutaBin'> &
    Partial<Pick<Runtimes, 'variables'>>;
  /**
   * php.exe y php.ini de la rama pedida (la del sitio). Con null, o si esa rama no está
   * instalada, los del PHP por defecto. Lanza un error en español si no hay PHP.
   */
  php: (rama: string | null) => Promise<{ exe: string; ini: string }>;
  /** composer.phar instalado, o null. */
  composerPhar: () => Promise<string | null>;
  bd: Pick<BasesDeDatos, 'conexion' | 'listar' | 'crear' | 'tieneTablas' | 'activarVector'>;
  /** `Respaldos.restaurar`. */
  restaurar: (
    motor: ObjetivoBd,
    archivo: string,
    base: string,
    opts?: OpcionesRestaurar,
  ) => Promise<ResultadoRestaurar>;
  /**
   * Restaura un esquema (solo estructura) con usuario temporal limitado y todo o nada
   * (`Respaldos.restaurarEsquema`). Lo usan las plantillas y la importación.
   */
  restaurarEsquema?: (
    objetivo: ObjetivoBd,
    archivo: string,
    base: string,
    opts: { origen: 'propia' | 'importada' },
  ) => Promise<ResultadoRestaurar>;
  /** Pasa la base restaurada al usuario propio del proyecto (`BasesDeDatos.entregarBase`). */
  entregarBase?: (objetivo: ObjetivoBd, base: string, usuario: string) => Promise<void>;
  /**
   * ¿Otro proyecto (distinto de `sitioId`) usa ya este usuario de base en su `.env`? Entonces su
   * clave no se cambia (`bd.usuario_en_uso`).
   */
  usuarioBdEnUso?: (usuario: string, sitioId: string) => Promise<boolean>;
  /** Plantillas de proyecto (D14): sus archivos y su esquema, ya comprobados contra su huella. */
  plantillas?: Pick<Plantillas, 'restaurarArchivos' | 'rutaEsquema'>;
  /** Captador de correo elegido (D21): su nombre y puerto SMTP si está instalado; null si no. */
  correo: () => Promise<{ nombre: string; puerto: number } | null>;
  /** `Nucleo.guardarSitio` (edita el sitio `id` y aplica). */
  guardarSitio: (datos: Omit<Sitio, 'id'>, id: string) => Promise<unknown>;
  /** El sitio tal como está guardado ahora (si falta, se usa el del contexto). */
  leerSitio?: (id: string) => Promise<Sitio | undefined>;
  /**
   * Un puerto libre que no esté en `reservados` (los de los servicios y los de otros procesos).
   * Si `preferido` sigue libre, ese.
   */
  puertoLibre: (o: {
    reservados: number[];
    preferido?: number | null;
    /** Sitio que pide el puerto: sus propios puertos no cuentan como de otro proyecto. */
    sitioId?: string;
  }) => Promise<number>;
  /** `fetch` de las descargas de plantillas (por defecto el global). Solo las pruebas lo cambian. */
  fetch?: typeof fetch;
  /** Detección de la carpeta (por defecto `detectarProyecto`). */
  detectar?: (carpeta: string) => Promise<Deteccion>;
  /** Entorno base de los procesos (por defecto `process.env`). */
  entorno?: NodeJS.ProcessEnv;
}

/** Lanza "Cancelado" si la receta se canceló. */
export function comprobarSenal(ctx: ContextoPaso): void {
  if (ctx.senal.aborted) throw new Error(MENSAJE_CANCELADO);
}

/** Argumentos del paso (nunca undefined). */
export const argsDe = (ctx: ContextoPaso): Record<string, unknown> => ctx.paso.args ?? {};

export const texto = (v: unknown): string | undefined =>
  typeof v === 'string' && v.trim() !== '' ? v : undefined;

/**
 * Nombre de la base del proyecto: `args.base` o el dominio sin `.test`, en minúsculas y con `_`
 * (válido en MySQL, MariaDB, PostgreSQL y MongoDB). Si empieza por un número, lleva `bd_`.
 */
export function nombreBase(
  sitio: Pick<Sitio, 'dominio'>,
  args: Record<string, unknown> = {},
): string {
  const dado = texto(args.base);
  if (dado) {
    validarNombreBd(dado);
    return dado;
  }
  let n = sitio.dominio
    .toLowerCase()
    // Sin la extensión, sea cual sea (`tienda.local` → `tienda`).
    .replace(/\.[a-z0-9-]+$/, '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  if (n === '') n = 'proyecto';
  if (/^\d/.test(n)) n = `bd_${n}`;
  return n.slice(0, 63);
}

/** Motor de `args.motor` o, si no, el que pide el proyecto según su detección. */
export async function motorDe(
  ctx: ContextoPaso,
  d: DepsPasos,
  det?: Deteccion,
): Promise<MotorBd | null> {
  const dado = argsDe(ctx).motor;
  if (dado !== undefined) {
    if (typeof dado !== 'string' || !(MOTORES_BD as readonly string[]).includes(dado)) {
      throw new Error(`Motor de base de datos no válido: ${String(dado)}`);
    }
    return dado as MotorBd;
  }
  const deteccion = det ?? (await (d.detectar ?? detectarProyecto)(ctx.carpeta));
  return motorBdDe(deteccion.servicios);
}

/** `mysql@8.4`, `postgresql@17`…: una instancia de un motor de base de datos. */
const INSTANCIA_BD = /^(mysql|mariadb|postgresql|mongodb)@[0-9a-z][0-9a-z.]{0,15}$/;

/**
 * Destino de la base: `args.instancia` (una instancia concreta; manda sobre `args.motor`) o el
 * motor (su instancia predeterminada). null si el paso no indica ninguno y el proyecto tampoco.
 */
export async function objetivoDe(
  ctx: ContextoPaso,
  d: DepsPasos,
  det?: Deteccion,
): Promise<ObjetivoBd | null> {
  const instancia = argsDe(ctx).instancia;
  if (instancia !== undefined) {
    if (typeof instancia !== 'string' || !INSTANCIA_BD.test(instancia)) {
      throw new Error(`Instancia de base de datos no válida: ${String(instancia)}`);
    }
    const motor = instancia.split('@')[0] as MotorBd;
    const dado = argsDe(ctx).motor;
    if (dado !== undefined && dado !== motor) {
      throw new Error('El motor y la instancia de la base de datos no coinciden.');
    }
    return instancia as ObjetivoBd;
  }
  return motorDe(ctx, d, det);
}

/**
 * Usuario propio de la base del paso (`args.usuario`, un nombre) con su clave, que llega por
 * `ctx.secretos` y nunca por los argumentos (estos se guardan en el estado de la receta). null si
 * el paso usa la conexión del administrador del motor. Sin clave, falla con
 * `proyectos.clave_bd_falta` antes de tocar nada.
 */
export function usuarioDelPaso(ctx: ContextoPaso): { usuario: string; clave: string } | null {
  const usuario = texto(argsDe(ctx).usuario);
  if (!usuario) return null;
  const clave = ctx.secretos?.claveBd;
  if (typeof clave !== 'string' || clave === '') {
    throw new ErrorWolf(
      'proyectos.clave_bd_falta',
      `Falta la clave guardada del usuario ${usuario}: no se escribió nada. En el gestor de .env, "Usar usuario propio" genera una clave nueva.`,
      { usuario },
    );
  }
  return { usuario, clave };
}

export type { DatosConexion, MotorBd, ObjetivoBd };

/* ───────────── Entorno y lanzamiento ───────────── */

export interface Herramientas {
  env: Record<string, string>;
  versiones: VersionesRuntime;
  php?: { exe: string; ini: string };
}

const venvScripts = (carpeta: string): string => path.join(carpeta, '.venv', carpetaVenv());
export const pythonVenv = (carpeta: string): string =>
  path.join(venvScripts(carpeta), nombreEjecutable('python'));

/** Lo que hace falta para armar el entorno de un proyecto (pasos de receta y procesos). */
export type DepsEntorno = Pick<DepsPasos, 'rutas' | 'runtimes' | 'php' | 'entorno'>;

export interface EntornoProyecto extends Herramientas {
  /** Solo las variables que se agregan o cambian respecto del entorno base (PATH, PHPRC…). */
  cambios: Record<string, string>;
  /** Avisos de los runtimes (versiones pedidas que no están instaladas, rangos…), sin sanear. */
  avisos: string[];
}

/**
 * Entorno de un proyecto: PATH = [PHP] + [.venv\Scripts] + [Node, node_modules\.bin, Python,
 * Scripts] + tools\bin + PATH actual (respeta el nombre `Path`). El Scripts del .venv va antes
 * que el Python del runtime. Lo usan los pasos de receta y los procesos supervisados.
 */
export async function entornoProyecto(
  sitio: Sitio,
  carpeta: string,
  d: DepsEntorno,
  o: { php?: boolean; carpetaVenv?: string } = {},
): Promise<EntornoProyecto> {
  const base = d.entorno ?? process.env;
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(base)) if (v !== undefined) env[k] = v;
  const clave = Object.keys(env).find((k) => k.toLowerCase() === 'path') ?? 'Path';
  const cambios: Record<string, string> = {};
  const nuevo: string[] = [];
  let php: Herramientas['php'];
  if (o.php) {
    php = await d.php(sitio.php ?? null);
    nuevo.push(path.dirname(php.exe));
    cambios.PHPRC = path.dirname(php.ini);
    cambios.WOLFCORE_PHP = php.exe;
    cambios.WOLFCORE_PHPINI = php.ini;
  }
  // El .venv puede estar en la carpeta de trabajo del proceso (FastAPI en admin/).
  let conVenv = false;
  for (const dir of [...new Set([o.carpetaVenv ?? carpeta, carpeta])]) {
    if (await existe(venvScripts(dir))) {
      nuevo.push(venvScripts(dir));
      cambios.VIRTUAL_ENV = path.join(dir, '.venv');
      conVenv = true;
      break;
    }
  }
  const rt = await d.runtimes.paraProyecto(sitio);
  if (conVenv || rt.python || sitio.tipo === 'fastapi') {
    // Python en Windows escribe en la página ANSI (cp1252) si no se le pide UTF-8: el log
    // mostraría "migraci\uFFFDn". Con esto stdout/stderr salen en UTF-8.
    cambios.PYTHONUTF8 = '1';
    cambios.PYTHONIOENCODING = 'utf-8';
  }
  const versiones: VersionesRuntime = {};
  for (const tipo of TIPOS_RUNTIME) {
    const v = rt[tipo];
    if (v) versiones[tipo] = v;
  }
  nuevo.push(...d.runtimes.carpetasPath(versiones));
  // JAVA_HOME, DOTNET_ROOT, GOROOT/GOPATH, RUSTUP_HOME/CARGO_HOME de lo que usa el proyecto.
  Object.assign(cambios, d.runtimes.variables?.(versiones) ?? {});
  // Las gemas van al proyecto (`vendor/bundle`), no al Ruby compartido de WolfCore Dev: así un
  // `bundle install` no modifica la versión instalada y cada proyecto tiene las suyas.
  if (versiones.ruby) cambios.BUNDLE_PATH = path.join(carpeta, 'vendor', 'bundle');
  nuevo.push(d.rutas.herramientas('bin'));
  if (env[clave]) nuevo.push(env[clave]);
  cambios[clave] = nuevo.join(separadorPath());
  Object.assign(env, cambios);
  return { env, cambios, versiones, avisos: [...rt.avisos], ...(php ? { php } : {}) };
}

/** Entorno de un paso (ver `entornoProyecto`). Los avisos de los runtimes salen como líneas. */
export async function herramientas(
  ctx: ContextoPaso,
  d: DepsPasos,
  o: { php?: boolean } = {},
): Promise<Herramientas> {
  const r = await entornoProyecto(ctx.sitio, ctx.carpeta, d, o);
  for (const a of r.avisos) ctx.linea(sanear(`Aviso: ${a}`));
  return { env: r.env, versiones: r.versiones, ...(r.php ? { php: r.php } : {}) };
}

/** node.exe del proyecto; error claro si no hay Node. */
export function nodeExe(d: Pick<DepsPasos, 'runtimes'>, h: Herramientas): string {
  if (!h.versiones.node) {
    throw new ErrorWolf(
      'runtimes.falta_runtime',
      'No hay Node instalado para este proyecto: instálelo desde Servicios.',
      { nombre: 'Node.js' },
    );
  }
  return path.join(d.runtimes.rutaBin('node', h.versiones.node), nombreEjecutable('node'));
}

/** Script de npm (o npx) del Node del proyecto: se lanza con node.exe, sin shell. */
export function cliNpm(
  d: Pick<DepsPasos, 'runtimes'>,
  h: Herramientas,
  cual: 'npm' | 'npx',
): string {
  return path.join(
    d.runtimes.rutaBin('node', h.versiones.node!),
    'node_modules',
    'npm',
    'bin',
    `${cual}-cli.js`,
  );
}

/** python.exe del runtime del proyecto; error claro si no hay Python. */
export function pythonExe(d: Pick<DepsPasos, 'runtimes'>, h: Herramientas): string {
  if (!h.versiones.python) {
    throw new ErrorWolf(
      'runtimes.falta_runtime',
      'No hay Python instalado para este proyecto: instálelo desde Servicios.',
      { nombre: 'Python' },
    );
  }
  return path.join(d.runtimes.rutaBin('python', h.versiones.python), nombreEjecutable('python'));
}

/** Nombre de un programa para resolverlo: en minúsculas y sin `.exe`. */
export const nombrePrograma = (programa: string): string =>
  programa.toLowerCase().replace(/\.exe$/, '');

/** ¿El programa necesita el PHP del proyecto en el entorno? */
export const usaPhp = (programa: string): boolean => nombrePrograma(programa) === 'php';

/**
 * Resuelve el programa de un comando (sin shell): `php`, `node`, `npm`, `npx`, `python`, `go`,
 * `ruby`, `dotnet`, `mvn` y `gradle` pasan a los del proyecto (python: el del .venv si hay). Rechaza .cmd y .bat, que necesitan una consola.
 * `h` debe traer PHP si `usaPhp(programa)`.
 */
export async function resolverPrograma(
  comando: string[],
  carpeta: string,
  d: Pick<DepsPasos, 'runtimes'>,
  h: Herramientas,
  o: {
    /** Carpeta de trabajo del proceso, si no es la del proyecto. */
    cwd?: string;
    /** Solo para pruebas: ¿existe ese archivo? */
    existe?: (ruta: string) => boolean;
  } = {},
): Promise<{ cmd: string; args: string[] }> {
  const [programa, ...resto] = comando;
  if (/\.(cmd|bat)$/i.test(programa!)) {
    throw new Error(
      'Los archivos .cmd y .bat necesitan una consola y aquí no se usa shell: use el programa directamente.',
    );
  }
  const nombre = nombrePrograma(programa!);
  switch (nombre) {
    case 'php':
      return { cmd: h.php!.exe, args: ['-c', h.php!.ini, ...resto] };
    case 'node':
      return { cmd: nodeExe(d, h), args: resto };
    case 'npm':
    case 'npx':
      return { cmd: nodeExe(d, h), args: [cliNpm(d, h, nombre), ...resto] };
    case 'python':
      return {
        cmd: (await existe(pythonVenv(carpeta))) ? pythonVenv(carpeta) : pythonExe(d, h),
        args: resto,
      };
    case 'go': {
      // `go run .` y `go build`: el go.exe del runtime del proyecto (con la ruta completa el
      // lanzador reconoce el proceso; con «go» a secas lo rechazaba por no coincidir con go.exe).
      const version = h.versiones.go;
      if (!version) {
        throw new ErrorWolf(
          'runtimes.falta_runtime',
          'No hay Go instalado para este proyecto: instálelo desde Servicios.',
          { nombre: 'Go' },
        );
      }
      return {
        cmd: path.join(d.runtimes.rutaBin('go', version), 'bin', nombreEjecutable('go')),
        args: resto,
      };
    }
    case 'cargo':
    case 'bun':
    case 'deno': {
      // Rust, Bun y Deno: el programa del runtime instalado, por ruta absoluta (nunca el del PATH).
      const tipo = nombre === 'cargo' ? 'rust' : nombre;
      const version = h.versiones[tipo];
      const que = { rust: 'Rust', bun: 'Bun', deno: 'Deno' }[tipo];
      if (!version) {
        throw new ErrorWolf(
          'runtimes.falta_runtime',
          `No hay ${que} instalado para este proyecto: instálelo desde Servicios.`,
          { nombre: que },
        );
      }
      const raiz = d.runtimes.rutaBin(tipo, version);
      return {
        cmd:
          tipo === 'rust'
            ? path.join(carpetasRustup(raiz).cargoHome, 'bin', nombreEjecutable('cargo'))
            : path.join(raiz, nombreEjecutable(tipo)),
        args: resto,
      };
    }
    case 'ruby':
    case 'dotnet': {
      // Mismo aviso claro que Node y Python si el proyecto no tiene ese runtime instalado.
      const version = h.versiones[nombre];
      if (!version) {
        const que = nombre === 'ruby' ? 'Ruby' : '.NET';
        throw new ErrorWolf(
          'runtimes.falta_runtime',
          `No hay ${que} instalado para este proyecto: instálelo desde Servicios.`,
          { nombre: que },
        );
      }
      const exe =
        nombre === 'ruby' ? path.join('bin', nombreEjecutable('ruby')) : nombreEjecutable('dotnet');
      return { cmd: path.join(d.runtimes.rutaBin(nombre, version), exe), args: resto };
    }
    case 'mvn':
    case 'gradle': {
      // `mvn.cmd` y `gradle.bat` necesitan shell: se lanza el JDK con los jar de la herramienta.
      const tipo = nombre === 'mvn' ? 'maven' : 'gradle';
      const version = h.versiones[tipo];
      if (!version) {
        const que = tipo === 'maven' ? 'Maven' : 'Gradle';
        throw new ErrorWolf(
          'runtimes.falta_runtime',
          `No hay ${que} instalado para este proyecto: instálelo desde Servicios.`,
          { nombre: que },
        );
      }
      if (!h.versiones.java) {
        throw new ErrorWolf(
          'runtimes.falta_jdk',
          'No hay un JDK instalado para este proyecto: instale Java desde Servicios.',
        );
      }
      const java = path.join(
        d.runtimes.rutaBin('java', h.versiones.java),
        'bin',
        nombreEjecutable('java'),
      );
      const raiz = d.runtimes.rutaBin(tipo, version);
      return tipo === 'maven'
        ? lanzamientoMaven(raiz, java, carpeta, resto)
        : lanzamientoGradle(raiz, java, resto);
    }
    default: {
      // Con ruta (`./bin/x`, `C:\\x\\y.exe`) es una elección explícita y se respeta. Un nombre a
      // secas se busca en las carpetas absolutas del PATH del proyecto (menos la propia carpeta
      // del proyecto) y se lanza con su ruta completa. Si no está, no se lanza: con el nombre a
      // secas el sistema miraría también en la carpeta de trabajo, es decir, en el proyecto. Para
      // usar un programa del proyecto hay que escribir su ruta.
      if (/[\\/]/.test(programa!)) return { cmd: programa!, args: resto };
      const existePrograma = o.existe ?? existeConAlias;
      const carpetas = [carpeta, o.cwd ?? carpeta].map((c) => path.resolve(c));
      const propias = carpetas.map((c) => c.toLowerCase());
      const clave = Object.keys(h.env).find((k) => k.toLowerCase() === 'path') ?? 'Path';
      const valorPath = h.env[clave] ?? '';
      const separador = separadorDelPath(valorPath);
      const sinProyecto = valorPath
        .split(separador)
        .filter((dir) => {
          const limpia = dir.trim().replace(/^"|"$/g, '');
          return limpia === '' || !propias.includes(path.resolve(limpia).toLowerCase());
        })
        .join(separador);
      const cmd = buscarEjecutableEnPath(programa!, {
        entorno: { [clave]: sinProyecto },
        existe: existePrograma,
      });
      if (cmd) return { cmd, args: resto };
      throw new ErrorWolf(
        'proyectos.programa_no_encontrado',
        `No se encontró el programa «${programa!}» en el PATH. Instálelo o escriba su ruta completa.`,
        { nombre: programa!.slice(0, 80) },
      );
    }
  }
}

/** Tanto tiempo sin decir nada y el registro avisa de que el comando sigue vivo. */
const SILENCIO_MS = 45_000;

/**
 * Lanza un comando del paso sin shell, en la carpeta del proyecto y con la señal de la receta.
 * Cada línea de salida va (saneada) al registro. Falla si se canceló o si el código no es 0.
 */
export async function lanzar(
  ctx: ContextoPaso,
  d: DepsPasos,
  h: Herramientas,
  cmd: string,
  args: string[],
  descripcion: string,
  /** Carpeta de trabajo (por omisión la del proyecto). */
  cwd: string = ctx.carpeta,
): Promise<void> {
  comprobarSenal(ctx);
  ctx.linea(sanear(`> ${descripcion}`));
  // Composer y npm callan mientras Windows revisa los miles de archivos nuevos: sin una señal de
  // vida parece que se colgó.
  const desde = Date.now();
  let ultima = desde;
  const vida = setInterval(() => {
    if (Date.now() - ultima < SILENCIO_MS) return;
    ultima = Date.now();
    const min = Math.max(1, Math.round((ultima - desde) / 60_000));
    ctx.linea(
      `Sigue trabajando (${min} min). La primera vez Windows revisa cada archivo nuevo y puede tardar varios minutos; no hace falta hacer nada.`,
    );
  }, 5_000);
  let r: Awaited<ReturnType<DepsPasos['lanzar']>>;
  try {
    r = await d.lanzar(cmd, args, {
      cwd,
      env: h.env,
      senal: ctx.senal,
      alLinea: (l) => {
        ultima = Date.now();
        ctx.linea(sanear(l));
      },
    });
  } finally {
    clearInterval(vida);
  }
  comprobarSenal(ctx);
  if (FALTA_DLL.has(r.codigo)) {
    throw new Error(
      `${descripcion} no pudo arrancar: falta el Redistribuible de Visual C++ 2015-2022 (x64), que PHP y otros programas necesitan en un Windows recién instalado. Instálelo desde Doctor (Reparar) y pulse «Reintentar».`,
    );
  }
  if (r.codigo !== 0) throw new Error(`${descripcion} terminó con el código ${r.codigo}`);
}

/**
 * STATUS_DLL_NOT_FOUND (0xC0000135) tal como llega el código de salida (con y sin signo): el
 * programa no arrancó porque falta una DLL, en un equipo limpio casi siempre la de Visual C++.
 */
const FALTA_DLL = new Set([-1073741515, 3221225781]);
