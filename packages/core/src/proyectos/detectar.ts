import type { Dirent } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { pedidosLenguajes, type LenguajeProyecto } from '../runtimes/lenguajes';
import { pistasArchivos } from '../runtimes/runtimes';
import { nombreEjecutable } from '../plataforma/sistema';
import { TIPOS_CON_PHP, type TipoSitio } from '../tipos';
import { existe, leerTexto } from './archivos';
import { raizWebDe } from './raizWeb';
import { motorBdDe, type ServicioProyecto } from './config';

/** Lo que se sabe de una carpeta de proyecto; la receta por defecto (Task 3) parte de aquí. */
export interface Deteccion {
  tipo: TipoSitio;
  /** Rama de PHP de composer.json ("8.3"); null si no aplica o no se sabe. */
  php: string | null;
  /** Pista de Node tal cual (.nvmrc, .node-version o engines.node); null si no hay. */
  node: string | null;
  /** Pista de Python tal cual (.python-version o requires-python); null si no hay. */
  python: string | null;
  /**
   * Java, .NET, Go y Rust que usa el proyecto (por `pom.xml`, `build.gradle(.kts)`, `*.csproj`,
   * `global.json`, `go.mod`, `rust-toolchain(.toml)` o `Cargo.toml`) con la versión que pide su
   * archivo; null = hay proyecto pero el archivo no dice la versión. Solo están las claves de los
   * lenguajes que el proyecto usa. Opcional para las detecciones guardadas.
   */
  runtimesPedidos?: Partial<Record<LenguajeProyecto, string | null>>;
  /** Bases de datos y servicios que pide `.env.example` (sin repetir, el motor primero). */
  servicios: ServicioProyecto[];
  /** El código usa pgvector (extensión `vector` de PostgreSQL). */
  pgvector: boolean;
  tieneComposer: boolean;
  tienePackageJson: boolean;
  /** Nombres de `scripts` de package.json, en su orden. */
  scriptsNpm: string[];
  tieneRequirements: boolean;
  tienePyproject: boolean;
  dominioSugerido: string;
  /** Variable del .env con la URL base del sitio (APP_URL, APP_BASE_URL) o null. */
  urlBaseVar: string | null;
  /**
   * Subcarpeta (relativa, con /) donde vive la aplicación cuando no está en la raíz (p. ej.
   * FastAPI en `admin/`); null si está en la raíz. Opcional para las detecciones guardadas.
   */
  subcarpeta?: string | null;
  /** Carpeta que se abre en el navegador si no es la del tipo (`web`, `public_html`, `dist`). */
  raizWeb?: string | null;
  /** Módulo ASGI para uvicorn (`app.main:app`, `main:app`…); null si no se encontró. */
  moduloAsgi?: string | null;
  /**
   * PHP con su front controller en `public/` que no es Laravel: Symfony (`bin/console`) u otro
   * (Slim, Mezzio…). El sitio se sirve como el tipo `laravel` (raíz en `public/`, solo index.php
   * ejecuta PHP), sin los pasos de Artisan. Opcional para las detecciones guardadas.
   */
  framework?: FrameworkPublico | null;
  /**
   * Base que ya usa el `.env` del proyecto (DB_DATABASE o la ruta de DATABASE_URL): la receta crea
   * esa y no una con el nombre del dominio, para que el `.env` existente siga sirviendo.
   */
  baseEnv?: string | null;
  /**
   * Comando de arranque del servidor del proyecto (Rails, Spring Boot, ASP.NET Core, Express o
   * Nest), sin shell, con `{puerto}` donde va el puerto libre; null si el tipo no lo trae.
   * Opcional para las detecciones guardadas.
   */
  arranque?: string[] | null;
}

async function leerJson(ruta: string): Promise<Record<string, unknown> | null> {
  const t = await leerTexto(ruta);
  if (t === null) return null;
  try {
    const j: unknown = JSON.parse(t);
    return j !== null && typeof j === 'object' && !Array.isArray(j)
      ? (j as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Nombres de carpeta que no dicen de qué proyecto se trata: el dominio sale de la de arriba. */
const CARPETAS_GENERICAS = new Set([
  'admin',
  'api',
  'app',
  'backend',
  'server',
  'servidor',
  'src',
  'web',
  'www',
  'public',
  'frontend',
]);

export function sugerirDominio(carpeta: string): string {
  const tramos = carpeta.replace(/[\\/]+$/, '').split(/[\\/]/);
  let nombre = tramos.pop() ?? '';
  const arriba = tramos.at(-1);
  if (CARPETAS_GENERICAS.has(nombre.toLowerCase()) && arriba && !/^[a-z]:$/i.test(arriba)) {
    nombre = arriba;
  }
  const limpio = nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${limpio || 'sitio'}.test`;
}

/** ¿composer.json pide el paquete en `require`? */
function requiere(composer: Record<string, unknown> | null, paquete: string): boolean {
  const req = composer?.require;
  return !!req && typeof req === 'object' && Object.hasOwn(req, paquete);
}

/** Nombre de base válido (sin rutas ni comillas): lo que acepta `validarNombreBd`. */
const BASE_ENV = /^[A-Za-z0-9_][A-Za-z0-9_-]{0,63}$/;

/**
 * Base que usa el `.env` real del proyecto (no el de ejemplo): DB_DATABASE, o la ruta de
 * DATABASE_URL (`mysql://u:p@127.0.0.1:3306/tienda?…` → `tienda`). null si no hay `.env` o el
 * nombre no es válido.
 */
export async function baseDelEnv(carpeta: string): Promise<string | null> {
  const t = await leerTexto(join(carpeta, '.env'));
  if (t === null) return null;
  const valor = (clave: string): string | null => {
    const m = new RegExp(`^\\s*${clave}\\s*=\\s*(.*)$`, 'm').exec(t);
    if (!m) return null;
    return (
      m[1]!
        .trim()
        .replace(/^(['"])(.*)\1$/, '$2')
        .trim() || null
    );
  };
  let base = valor('DB_DATABASE');
  if (!base) {
    const url = valor('DATABASE_URL');
    const m = url ? /^[a-z0-9+]+:\/\/[^/]*\/([^?#]+)/i.exec(url) : null;
    try {
      base = m ? decodeURIComponent(m[1]!) : null;
    } catch {
      base = null;
    }
  }
  return base && BASE_ENV.test(base) ? base : null;
}

function versionPhp(composer: Record<string, unknown> | null): string | null {
  const req = (composer?.require as { php?: unknown } | undefined)?.php;
  const m = typeof req === 'string' ? /(\d+)\.(\d+)/.exec(req) : null;
  return m ? `${m[1]}.${m[2]}` : null;
}

const rama = (v: unknown): string | null => {
  const m = typeof v === 'string' ? /^\s*v?(\d+)\.(\d+)/.exec(v) : null;
  return m ? `${m[1]}.${m[2]}` : null;
};

/**
 * PHP de un proyecto sin una versión útil en `require.php` (CI3 trae el mínimo `>=5.3.7`):
 * `config.platform.php` de composer.json o el archivo `.php-version`.
 */
async function pistaPhp(
  carpeta: string,
  composer: Record<string, unknown> | null,
): Promise<string | null> {
  const plataforma = (composer?.config as { platform?: { php?: unknown } } | undefined)?.platform;
  return rama(plataforma?.php) ?? rama(await leerTexto(join(carpeta, '.php-version')));
}

const compararRamas = (a: string, b: string): number => {
  const [a1 = 0, a2 = 0] = a.split('.').map(Number);
  const [b1 = 0, b2 = 0] = b.split('.').map(Number);
  return a1 - b1 || a2 - b2;
};

/**
 * PHP que se propone: la pista del proyecto si hay; si no, en los tipos con PHP, la rama 8.x más
 * nueva entre las instaladas (null si no hay ninguna 8.x).
 */
export function phpPorDefecto(
  tipo: TipoSitio,
  pista: string | null,
  instaladas: readonly string[],
): string | null {
  if (pista) return pista;
  if (!TIPOS_CON_PHP.includes(tipo)) return null;
  const ochos = instaladas.filter((v) => /^8\.\d+$/.test(v)).sort(compararRamas);
  return ochos.at(-1) ?? null;
}

/* ───────────── .env.example ───────────── */

/** KEY=VALOR de un .env (sin comillas ni comentarios). Las claves de CI4 llevan puntos. */
export function leerVariablesEnv(texto: string): Map<string, string> {
  const vars = new Map<string, string>();
  for (const linea of texto.split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_.]*)\s*=\s*(.*)$/.exec(linea);
    if (!m) continue;
    let v = m[2]!.trim();
    const q = v[0];
    if ((q === '"' || q === "'") && v.indexOf(q, 1) > 0) v = v.slice(1, v.indexOf(q, 1));
    else v = v.replace(/\s+#.*$/, '').trim();
    if (!vars.has(m[1]!)) vars.set(m[1]!, v);
  }
  return vars;
}

function motorDeTexto(v: string): ServicioProyecto | null {
  const t = v.trim().toLowerCase();
  if (/^(mysql|mysqli)$/.test(t)) return 'mysql';
  if (t === 'mariadb') return 'mariadb';
  if (/^(pgsql|postgres|postgresql|postgre)$/.test(t)) return 'postgresql';
  if (/^(mongodb|mongo)$/.test(t)) return 'mongodb';
  return null;
}

/** Motor del esquema de una URL de conexión (postgresql+psycopg://, mysql+pymysql://…). */
function motorDeUrl(url: string): ServicioProyecto | null {
  const m = /^([a-z][a-z0-9]*)(?:\+[a-z0-9]+)?(?:\+srv)?:\/\//i.exec(url.trim());
  return m ? motorDeTexto(m[1]!) : null;
}

/**
 * Sin driver declarado (CI3 con DB_HOST/DB_PORT/DB_NAME), el puerto estándar del .env decide.
 * Solo si hay alguna otra clave de base de datos (DB_HOST o DB_NAME/DB_DATABASE).
 */
function motorDePuerto(vars: Map<string, string>): ServicioProyecto | null {
  if (!['DB_HOST', 'DB_NAME', 'DB_DATABASE'].some((k) => vars.has(k))) return null;
  const puerto = (vars.get('DB_PORT') ?? '').trim();
  if (puerto === '5432') return 'postgresql';
  if (puerto === '3306') return 'mysql';
  if (puerto === '27017') return 'mongodb';
  return null;
}

/**
 * Driver de `application/config/database.php` de CodeIgniter 3:
 * `'dbdriver' => 'postgre'` o `$db['default']['dbdriver'] = getenv('DB_DRIVER') ?: 'mysqli';`.
 * Toma el primer nombre de motor entre comillas del valor.
 */
export function motorDeDatabasePhp(texto: string): ServicioProyecto | null {
  const sinComentarios = texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*(\/\/|#).*$/gm, '');
  const asignacion = /['"]dbdriver['"]\s*\]?\s*(?:=>|=)\s*([^,;\n]+)/gi;
  for (let m = asignacion.exec(sinComentarios); m; m = asignacion.exec(sinComentarios)) {
    for (const q of m[1]!.matchAll(/['"]([a-z0-9_]+)['"]/gi)) {
      const motor = motorDeTexto(q[1]!);
      if (motor) return motor;
    }
  }
  return null;
}

const CLAVES_DRIVER = [
  'CACHE_STORE',
  'CACHE_DRIVER',
  'QUEUE_CONNECTION',
  'SESSION_DRIVER',
  'BROADCAST_CONNECTION',
  'BROADCAST_DRIVER',
];

/**
 * Servicios que pide el .env de ejemplo:
 * - base: DB_CONNECTION (Laravel), database.default.DBDriver (CI4) o el esquema de DATABASE_URL;
 * - redis: REDIS_HOST, si algún driver (caché, colas, sesión) usa redis o no se declara ninguno;
 * - mailpit: MAIL_HOST, si el correo sale por SMTP (MAIL_MAILER/MAIL_DRIVER smtp o sin declarar).
 */
export function serviciosDeEnv(vars: Map<string, string>): ServicioProyecto[] {
  const salida: ServicioProyecto[] = [];
  const motor =
    motorDeTexto(vars.get('DB_CONNECTION') ?? '') ??
    motorDeTexto(vars.get('database.default.DBDriver') ?? '') ??
    motorDeTexto(vars.get('DB_DRIVER') ?? '') ??
    motorDeTexto(vars.get('DB_DBDRIVER') ?? '') ??
    motorDeUrl(vars.get('DATABASE_URL') ?? '') ??
    motorDePuerto(vars);
  if (motor) salida.push(motor);

  if (vars.has('REDIS_HOST') || vars.has('REDIS_URL')) {
    const drivers = CLAVES_DRIVER.filter((k) => vars.has(k)).map((k) => vars.get(k)!.toLowerCase());
    if (drivers.length === 0 || drivers.includes('redis')) salida.push('redis');
  }
  if (vars.has('MAIL_HOST')) {
    const mailer = (vars.get('MAIL_MAILER') ?? vars.get('MAIL_DRIVER') ?? 'smtp').toLowerCase();
    if (mailer === 'smtp') salida.push('mailpit');
  }
  return salida;
}

/**
 * Variables de los archivos de ejemplo (CI4 trae `env`, con todo comentado) y del .env, en ese
 * orden de prioridad: cada clave la decide el primer archivo que la define.
 */
async function variablesEnv(carpeta: string): Promise<Map<string, string>> {
  const vars = new Map<string, string>();
  for (const n of ['.env.example', '.env.sample', '.env.dist', 'env', '.env']) {
    const t = await leerTexto(join(carpeta, n));
    if (t === null) continue;
    for (const [k, v] of leerVariablesEnv(t)) if (!vars.has(k)) vars.set(k, v);
  }
  return vars;
}

/* ───────────── pgvector ───────────── */

const OMITIR = new Set([
  'node_modules',
  'vendor',
  '.git',
  '.venv',
  'venv',
  'storage',
  '__pycache__',
  '.idea',
  '.vscode',
  'dist',
  'build',
  '.next',
  '.nuxt',
  'coverage',
]);
/** Rutas relativas (con /) que tampoco se recorren: compilados del proyecto. */
const OMITIR_RUTAS = new Set(['public/build']);
/** Niveles de carpetas bajo la raíz que se recorren (la raíz es el nivel 0). */
export const MAX_PROFUNDIDAD_ESCANEO = 6;
const EXTENSIONES_TEXTO =
  /\.(php|py|sql|js|mjs|cjs|ts|txt|toml|json|lock|ya?ml|cfg|ini|prisma|rb|go|env|example)$/i;
export const MAX_ARCHIVOS_ESCANEO = 2000;
const MAX_BYTES = 1024 * 1024;

const PATRONES_PGVECTOR = [
  /pgvector/i,
  /create\s+extension\s+(?:if\s+not\s+exists\s+)?["'`]?vector\b/i,
  /\bvector\s*\(\s*\d+\s*\)/i, // columna SQL: embedding vector(1536)
  /->\s*vector\s*\(/, // migración de Laravel: $table->vector('embedding', 1536)
];

/**
 * Busca pgvector en los archivos de texto del proyecto (≤ 1 MB), a lo ancho, sin entrar en
 * dependencias ni carpetas de datos y con un tope de archivos para no recorrer repos enormes.
 */
export async function usaPgvector(
  carpeta: string,
  maxArchivos = MAX_ARCHIVOS_ESCANEO,
): Promise<boolean> {
  const cola: { dir: string; rel: string; nivel: number }[] = [{ dir: carpeta, rel: '', nivel: 0 }];
  let vistos = 0;
  while (cola.length > 0) {
    const { dir, rel, nivel } = cola.shift()!;
    let entradas: Dirent[];
    try {
      entradas = await readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entradas) {
      const ruta = join(dir, e.name);
      if (e.isDirectory()) {
        const nombre = e.name.toLowerCase();
        const relHijo = rel ? `${rel}/${nombre}` : nombre;
        if (nivel < MAX_PROFUNDIDAD_ESCANEO && !OMITIR.has(nombre) && !OMITIR_RUTAS.has(relHijo)) {
          cola.push({ dir: ruta, rel: relHijo, nivel: nivel + 1 });
        }
        continue;
      }
      if (!e.isFile() || !EXTENSIONES_TEXTO.test(e.name)) continue;
      if (++vistos > maxArchivos) return false;
      try {
        if ((await stat(ruta)).size > MAX_BYTES) continue;
      } catch {
        continue;
      }
      const t = await leerTexto(ruta);
      if (t !== null && PATRONES_PGVECTOR.some((p) => p.test(t))) return true;
    }
  }
  return false;
}

/* ───────────── Detección ───────────── */

function dependencias(pkg: Record<string, unknown> | null): Set<string> {
  const salida = new Set<string>();
  for (const campo of ['dependencies', 'devDependencies']) {
    const d = pkg?.[campo];
    if (d && typeof d === 'object') for (const k of Object.keys(d)) salida.add(k);
  }
  return salida;
}

const FASTAPI = /(^|[^a-z0-9_-])fastapi([^a-z0-9_-]|$)/im;

/** ¿Pide FastAPI el requirements.txt o el pyproject.toml de la carpeta? */
async function pideFastapi(carpeta: string): Promise<boolean> {
  for (const n of ['requirements.txt', 'pyproject.toml']) {
    const t = await leerTexto(join(carpeta, n));
    if (t !== null && FASTAPI.test(t)) return true;
  }
  return false;
}

/** Archivos donde suele estar la aplicación ASGI, en orden de preferencia. */
const CANDIDATOS_ASGI = [
  'app/main.py',
  'main.py',
  'app.py',
  'src/main.py',
  'app/app.py',
  'api/main.py',
  'src/app/main.py',
];

/** `app = FastAPI(` o `api: FastAPI = fastapi.FastAPI(` al inicio de una línea. */
const VARIABLE_ASGI =
  /^([A-Za-z_][A-Za-z0-9_]*)\s*(?::\s*[A-Za-z_][\w.]*\s*)?=\s*(?:[A-Za-z_][\w]*\.)*(?:FastAPI|Starlette)\s*\(/m;

/**
 * Módulo ASGI para uvicorn (`app.main:app`): el primer candidato que crea `FastAPI(...)`, con el
 * nombre de su variable; si ninguno la crea, el primero que exista con `:app`. null si no hay.
 */
export async function moduloAsgi(carpeta: string): Promise<string | null> {
  let primero: string | null = null;
  for (const rel of CANDIDATOS_ASGI) {
    const t = await leerTexto(join(carpeta, ...rel.split('/')));
    if (t === null) continue;
    const modulo = rel.replace(/\.py$/, '').split('/').join('.');
    const m = VARIABLE_ASGI.exec(t);
    if (m) return `${modulo}:${m[1]}`;
    primero ??= `${modulo}:app`;
  }
  return primero;
}

/** `--server.address=127.0.0.1 --server.port={puerto}` de Spring Boot. */
const ARGS_SPRING = '--server.address=127.0.0.1 --server.port={puerto}';

/** Frameworks web de Go que se reconocen en `go.mod` (módulos conocidos, no cualquier texto). */
const FRAMEWORKS_GO =
  /github\.com\/(?:gin-gonic\/gin|labstack\/echo|gofiber\/fiber|go-chi\/chi|gorilla\/mux|beego\/beego|julienschmidt\/httprouter|revel\/revel)\b|gofr\.dev\b/;
/** Un nombre de carpeta de `cmd/` que se acepta en el comando: nada de espacios ni símbolos. */
const NOMBRE_CMD_GO = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/;

/**
 * Servidor de Go: `go.mod` y, o un framework web conocido, o un `main.go` con `net/http`. Arranca
 * con `go run .` (o `go run ./cmd/<nombre>` si el único `main.go` está en `cmd/`). El servidor
 * recibe `PORT` y `HOST=127.0.0.1`; si escucha en otra dirección, la vigilancia lo detiene.
 */
async function arranqueGo(carpeta: string): Promise<string[] | null> {
  const mod = await leerTexto(join(carpeta, 'go.mod'));
  if (mod === null) return null;
  const main = await leerTexto(join(carpeta, 'main.go'));
  if (!FRAMEWORKS_GO.test(mod) && !(main !== null && /"net\/http"/.test(main))) return null;
  if (main !== null) return ['go', 'run', '.'];
  let entradas: Dirent[];
  try {
    entradas = await readdir(join(carpeta, 'cmd'), { withFileTypes: true });
  } catch {
    return null;
  }
  const nombres = entradas
    .filter((e) => e.isDirectory() && NOMBRE_CMD_GO.test(e.name))
    .map((e) => e.name)
    .sort()
    .slice(0, 20);
  for (const n of nombres) {
    if (await existe(join(carpeta, 'cmd', n, 'main.go'))) return ['go', 'run', `./cmd/${n}`];
  }
  return null;
}

/** Dependencias de Cargo.toml con un framework web de Rust (axum, actix-web, rocket…). */
const FRAMEWORKS_RUST = 'axum|actix-web|rocket|warp|poem|salvo|tide';
const DEPENDENCIA_RUST = new RegExp(
  String.raw`^\s*(?:${FRAMEWORKS_RUST})\s*=|^\s*\[(?:[a-z-]+\.)?dependencies\.(?:${FRAMEWORKS_RUST})\]`,
  'm',
);

/** Quita los comentarios de un JSONC sin tocar los textos entre comillas (URLs con `//`). */
function sinComentariosJsonc(t: string): string {
  return t.replace(
    /("(?:[^"\\]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (_m, texto?: string) => texto ?? '',
  );
}

/** La primera tarea `start` o `dev` de un `deno.json(c)`; null si no hay ninguna de las dos. */
async function tareaDeno(carpeta: string): Promise<string | null> {
  for (const n of ['deno.json', 'deno.jsonc']) {
    const t = await leerTexto(join(carpeta, n));
    if (t === null) continue;
    try {
      const j: unknown = JSON.parse(sinComentariosJsonc(t));
      const tareas = (j as { tasks?: unknown } | null)?.tasks;
      if (tareas && typeof tareas === 'object' && !Array.isArray(tareas)) {
        for (const nombre of ['start', 'dev']) {
          if (Object.hasOwn(tareas, nombre)) return nombre;
        }
      }
    } catch {
      // JSON roto: no es una configuración de Deno que se pueda leer.
    }
  }
  return null;
}

/** Un `.csproj` de la raíz con el SDK web (`Microsoft.NET.Sdk.Web`): un ASP.NET Core. */
async function esAspnet(carpeta: string): Promise<boolean> {
  let nombres: string[];
  try {
    nombres = (await readdir(carpeta)).filter((n) => /\.csproj$/i.test(n)).slice(0, 20);
  } catch {
    return false;
  }
  for (const n of nombres) {
    const t = await leerTexto(join(carpeta, n));
    if (t !== null && /Sdk\s*=\s*["']Microsoft\.NET\.Sdk\.Web["']/.test(t)) return true;
  }
  return false;
}

/**
 * Rails (`Gemfile` con `gem "rails"` y `bin/rails`), Spring Boot (`pom.xml` o `build.gradle(.kts)`
 * con spring-boot) y ASP.NET Core (`.csproj` con `Microsoft.NET.Sdk.Web`), con su comando de
 * arranque: solo en 127.0.0.1 y en el puerto `{puerto}`. Los comandos son plantillas fijas de
 * WolfCore Dev: nada del repositorio se copia a ellos.
 */
async function frameworkConProceso(
  carpeta: string,
): Promise<{ tipo: TipoSitio; arranque: string[] } | null> {
  const gemfile = await leerTexto(join(carpeta, 'Gemfile'));
  if (
    gemfile !== null &&
    /^\s*gem\s+["']rails["']/m.test(gemfile) &&
    (await existe(join(carpeta, 'bin', 'rails')))
  ) {
    return {
      tipo: 'rails',
      arranque: ['ruby', 'bin/rails', 'server', '-b', '127.0.0.1', '-p', '{puerto}'],
    };
  }
  const pom = await leerTexto(join(carpeta, 'pom.xml'));
  if (pom !== null && pom.includes('spring-boot')) {
    return {
      tipo: 'springboot',
      arranque: ['mvn', 'spring-boot:run', `-Dspring-boot.run.arguments=${ARGS_SPRING}`],
    };
  }
  for (const n of ['build.gradle.kts', 'build.gradle']) {
    const g = await leerTexto(join(carpeta, n));
    if (g !== null && /org\.springframework\.boot|spring-boot/.test(g)) {
      return {
        tipo: 'springboot',
        arranque: ['gradle', 'bootRun', '--no-daemon', `--args=${ARGS_SPRING}`],
      };
    }
  }
  if (await esAspnet(carpeta)) {
    return { tipo: 'aspnet', arranque: ['dotnet', 'run', '--urls', 'http://127.0.0.1:{puerto}'] };
  }
  // Go, Rust y Deno (F5): sin `{puerto}`; el servidor recibe `PORT` y `HOST=127.0.0.1`.
  const go = await arranqueGo(carpeta);
  if (go) return { tipo: 'go', arranque: go };
  const cargo = await leerTexto(join(carpeta, 'Cargo.toml'));
  if (cargo !== null && DEPENDENCIA_RUST.test(cargo)) {
    return { tipo: 'rust', arranque: ['cargo', 'run'] };
  }
  const tarea = await tareaDeno(carpeta);
  if (tarea) return { tipo: 'deno', arranque: ['deno', 'task', tarea] };
  return null;
}

/** Express o Nest: `npm run start` o, si no hay, `npm run start:dev`; null si no hay ninguno. */
function arranqueNpm(pkg: Record<string, unknown> | null): string[] | null {
  const s = pkg?.scripts;
  const scripts = s && typeof s === 'object' ? Object.keys(s) : [];
  const nombre = ['start', 'start:dev'].find((n) => scripts.includes(n));
  return nombre ? ['npm', 'run', nombre] : null;
}

const EN_PUERTO = ['--port', '{puerto}', '--host', '127.0.0.1'];
/**
 * Servidores de desarrollo que aceptan puerto y dirección por argumentos: dependencia que los
 * delata, cómo empieza su script y los argumentos. Los demás scripts (con `concurrently`, `&&`…)
 * no se tocan: pasarles argumentos los rompería.
 */
const SERVIDORES_DESARROLLO: { dep: string; script: RegExp; args: string[] }[] = [
  { dep: 'next', script: /^next\s+dev\b/, args: ['-p', '{puerto}', '-H', '127.0.0.1'] },
  { dep: 'nuxt', script: /^nuxi?t?\s+dev\b/, args: EN_PUERTO },
  { dep: 'astro', script: /^astro(?:\s+dev)?(?:\s+--|\s*$)/, args: EN_PUERTO },
  { dep: '@angular/core', script: /^ng\s+serve\b/, args: EN_PUERTO },
  { dep: 'vite', script: /^vite(?:\s+(?:dev|serve))?(?:\s+--|\s*$)/, args: EN_PUERTO },
];

/** `npm run dev -- --port {puerto}…` de React, Vue, Next, Nuxt, Astro o Angular; null si no se reconoce. */
function arranqueDesarrollo(
  pkg: Record<string, unknown> | null,
  deps: Set<string>,
): string[] | null {
  const scripts = pkg?.scripts;
  if (!scripts || typeof scripts !== 'object') return null;
  for (const s of SERVIDORES_DESARROLLO) {
    if (!deps.has(s.dep)) continue;
    for (const nombre of ['dev', 'start']) {
      const texto = Object.hasOwn(scripts, nombre)
        ? (scripts as Record<string, unknown>)[nombre]
        : null;
      if (typeof texto !== 'string' || /[&|;<>]/.test(texto) || !s.script.test(texto.trim())) {
        continue;
      }
      return ['npm', 'run', nombre, '--', ...s.args];
    }
  }
  return null;
}

/** Django (`manage.py`) o Flask (`app.py`/`wsgi.py` con `Flask(`), con su servidor de desarrollo. */
async function arranquePython(carpeta: string): Promise<string[] | null> {
  const python = `.venv\\Scripts\\${nombreEjecutable('python')}`;
  const manage = await leerTexto(join(carpeta, 'manage.py'));
  if (manage !== null && /DJANGO_SETTINGS_MODULE/.test(manage)) {
    return [python, 'manage.py', 'runserver', '127.0.0.1:{puerto}', '--noreload'];
  }
  for (const modulo of ['app', 'wsgi', 'main']) {
    const t = await leerTexto(join(carpeta, `${modulo}.py`));
    if (t === null || !/^(?:from|import)\s+flask\b/m.test(t) || !/\bFlask\s*\(/.test(t)) continue;
    return [
      python,
      '-m',
      'flask',
      '--app',
      modulo,
      'run',
      '--host',
      '127.0.0.1',
      '--port',
      '{puerto}',
    ];
  }
  return null;
}

/** Subcarpetas (un nivel) que se miran cuando la raíz no dice qué es; tope para repos grandes. */
const MAX_SUBCARPETAS = 40;

/** Primera subcarpeta directa con un FastAPI (`admin/requirements.txt` con fastapi), o null. */
async function subcarpetaFastapi(carpeta: string): Promise<string | null> {
  let entradas: Dirent[];
  try {
    entradas = await readdir(carpeta, { withFileTypes: true });
  } catch {
    return null;
  }
  const dirs = entradas
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !OMITIR.has(e.name.toLowerCase()))
    .map((e) => e.name)
    .sort()
    .slice(0, MAX_SUBCARPETAS);
  for (const n of dirs) if (await pideFastapi(join(carpeta, n))) return n;
  return null;
}

interface TipoDetectado {
  tipo: TipoSitio;
  /** Comando de arranque del servidor (ver `Deteccion.arranque`). */
  arranque?: string[] | null;
  /** Framework PHP servido desde `public/` que no es Laravel (Symfony u otro front controller). */
  framework?: FrameworkPublico | null;
  urlBaseVar: string | null;
  php: string | null;
  /** Motor de la base leído de la configuración del framework (CI3: database.php). */
  motor?: ServicioProyecto | null;
  subcarpeta?: string | null;
  raizWeb?: string | null;
}

export type FrameworkPublico = 'symfony' | 'php-public';

async function tipoDe(
  carpeta: string,
  composer: Record<string, unknown> | null,
  pkg: Record<string, unknown> | null,
): Promise<TipoDetectado> {
  const hay = (...p: string[]): Promise<boolean> => existe(join(carpeta, ...p));
  if (await hay('artisan'))
    return { tipo: 'laravel', urlBaseVar: 'APP_URL', php: versionPhp(composer) };
  if ((await hay('spark')) && (await hay('app', 'Config'))) {
    return { tipo: 'codeigniter4', urlBaseVar: null, php: versionPhp(composer) };
  }
  if ((await hay('application')) && (await hay('system', 'core', 'CodeIgniter.php'))) {
    const env = await leerTexto(join(carpeta, '.env'));
    const tiene = env !== null && /^\s*APP_BASE_URL\s*=/m.test(env);
    const database = await leerTexto(join(carpeta, 'application', 'config', 'database.php'));
    // composer.json de CI3 trae el mínimo (>=5.3.7), no la versión a usar: solo pistas explícitas.
    return {
      tipo: 'codeigniter3',
      urlBaseVar: tiene ? 'APP_BASE_URL' : null,
      php: await pistaPhp(carpeta, composer),
      motor: database === null ? null : motorDeDatabasePhp(database),
    };
  }
  if ((await hay('wp-config-sample.php')) || (await hay('wp-includes'))) {
    return { tipo: 'wordpress', urlBaseVar: null, php: null };
  }
  // Symfony y otros front controllers en public/ (Slim, Mezzio…): servir la raíz expondría
  // config/, .env y var/. Se sirve como `laravel` (raíz public/), sin los pasos de Artisan.
  // Un index.php en la raíz no cambia esto si hay señal de framework (Symfony, Laravel) o si es
  // solo una redirección a public/: servir la raíz expondría config/, var/, vendor/ y el código.
  if (await hay('public', 'index.php')) {
    const symfony = (await hay('bin', 'console')) || requiere(composer, 'symfony/framework-bundle');
    const framework = symfony || requiere(composer, 'laravel/framework');
    const raiz = (await hay('index.php')) ? await leerTexto(join(carpeta, 'index.php')) : null;
    const redirige =
      raiz !== null && composer !== null && raiz.length <= 2048 && /public/i.test(raiz);
    if (raiz === null || framework || redirige) {
      return {
        tipo: 'laravel',
        urlBaseVar: null,
        php: versionPhp(composer),
        framework: symfony ? 'symfony' : 'php-public',
      };
    }
  }
  // El mismo reparto con otra carpeta pública (`web/` en Craft y Symfony antiguos, `webroot/`…).
  if (composer !== null && !(await hay('index.php'))) {
    for (const c of ['web', 'webroot', 'public_html', 'htdocs', 'www', 'pub']) {
      if (!(await hay(c, 'index.php'))) continue;
      // Drupal y otros ejecutan más archivos .php que index.php (su instalador, por ejemplo).
      const varios = await hay(c, 'core', 'install.php');
      return varios
        ? { tipo: 'personalizado', urlBaseVar: null, php: versionPhp(composer), raizWeb: c }
        : {
            tipo: 'laravel',
            urlBaseVar: null,
            php: versionPhp(composer),
            framework: 'php-public',
            raizWeb: c,
          };
    }
  }
  if (await pideFastapi(carpeta)) return { tipo: 'fastapi', urlBaseVar: null, php: null };
  const web = await frameworkConProceso(carpeta);
  if (web) return { tipo: web.tipo, urlBaseVar: null, php: null, arranque: web.arranque };
  const indexPhp = await hay('index.php');
  // Django y Flask: un proceso de Python detrás del proxy, como FastAPI pero con su comando.
  const python = indexPhp ? null : await arranquePython(carpeta);
  if (python) return { tipo: 'fastapi', urlBaseVar: null, php: null, arranque: python };
  const deps = dependencias(pkg);
  // Bun (F5): package.json con start o dev y una marca de Bun, sin ser un proyecto de PHP.
  if (!indexPhp && !(await hay('composer.json')) && pkg) {
    const marcas = ['bun.lock', 'bun.lockb', 'bunfig.toml'];
    const scripts = pkg.scripts && typeof pkg.scripts === 'object' ? pkg.scripts : {};
    const nombre = ['start', 'dev'].find((n) => Object.hasOwn(scripts, n));
    let hayMarca = false;
    for (const m of marcas) hayMarca ||= await hay(m);
    if (nombre && hayMarca) {
      return { tipo: 'bun', urlBaseVar: null, php: null, arranque: ['bun', 'run', nombre] };
    }
  }
  if (
    !indexPhp &&
    !(await hay('composer.json')) &&
    ['vite', 'next', 'nuxt', 'astro', '@angular/core', 'express', '@nestjs/core'].some((d) =>
      deps.has(d),
    )
  ) {
    const desarrollo = arranqueDesarrollo(pkg, deps);
    const servidor = ['express', '@nestjs/core'].some((d) => deps.has(d));
    return {
      tipo: 'node',
      urlBaseVar: null,
      php: null,
      ...(desarrollo ? { arranque: desarrollo } : servidor ? { arranque: arranqueNpm(pkg) } : {}),
    };
  }
  if (!indexPhp && !pkg) {
    // Repositorio con la app en una subcarpeta (p. ej. el FastAPI en admin/).
    const sub = await subcarpetaFastapi(carpeta);
    if (sub) return { tipo: 'fastapi', urlBaseVar: null, php: null, subcarpeta: sub };
  }
  const raizWeb = indexPhp ? null : await raizWebDe(carpeta);
  const conPhp = indexPhp || (raizWeb !== null && (await hay(raizWeb, 'index.php')));
  return { tipo: conPhp ? 'personalizado' : 'estatico', urlBaseVar: null, php: null, raizWeb };
}

/**
 * Detecta el tipo de proyecto, sus versiones, servicios y lo que necesita su receta.
 * `opciones.pgvector: false` se salta el escaneo del código (más barato, sin la pista de pgvector).
 * Si la aplicación está en una subcarpeta (`subcarpeta`), las pistas de Python, el .env y los
 * archivos de dependencias se leen de ahí.
 */
export async function detectarProyecto(
  carpeta: string,
  opciones: { pgvector?: boolean } = {},
): Promise<Deteccion> {
  const composer = await leerJson(join(carpeta, 'composer.json'));
  const pkg = await leerJson(join(carpeta, 'package.json'));
  const {
    tipo,
    urlBaseVar,
    php,
    motor,
    subcarpeta = null,
    arranque = null,
    framework = null,
    raizWeb = null,
  } = await tipoDe(carpeta, composer, pkg);
  const app = subcarpeta ? join(carpeta, subcarpeta) : carpeta;
  const pistas = await pistasArchivos(app);
  const servicios = serviciosDeEnv(await variablesEnv(app));
  if (motor && motorBdDe(servicios) === null) servicios.unshift(motor);
  // Escanear el código es lo caro: las sugerencias de la carpeta vigilada lo omiten.
  const pgvector = opciones.pgvector === false ? false : await usaPgvector(carpeta);
  if (pgvector && motorBdDe(servicios) === null) servicios.unshift('postgresql');
  const scripts = pkg?.scripts;
  return {
    tipo,
    php,
    node: pistas.node[0]?.valor ?? null,
    python: pistas.python[0]?.valor ?? null,
    runtimesPedidos: Object.fromEntries(
      Object.entries(await pedidosLenguajes(app)).map(([k, p]) => [k, p.version]),
    ) as Partial<Record<LenguajeProyecto, string | null>>,
    servicios,
    pgvector,
    tieneComposer: await existe(join(carpeta, 'composer.json')),
    tienePackageJson: await existe(join(carpeta, 'package.json')),
    scriptsNpm: scripts && typeof scripts === 'object' ? Object.keys(scripts) : [],
    tieneRequirements: await existe(join(app, 'requirements.txt')),
    tienePyproject: await existe(join(app, 'pyproject.toml')),
    dominioSugerido: sugerirDominio(carpeta),
    urlBaseVar,
    subcarpeta,
    moduloAsgi: tipo === 'fastapi' ? await moduloAsgi(app) : null,
    ...(arranque ? { arranque } : {}),
    ...(framework ? { framework } : {}),
    ...(raizWeb ? { raizWeb } : {}),
    baseEnv: await baseDelEnv(app),
  };
}
