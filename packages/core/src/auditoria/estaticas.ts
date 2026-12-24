import { enmascararSecretos } from '../patronesSecretos';
import { EXTENSIONES_CODIGO, type TipoHallazgoAuditoria } from './constantes';

/** La extensión en minúsculas de una ruta (sin punto); '' si no tiene. Un `.htaccess` cuenta como tal. */
export function extensionDe(rel: string): string {
  const nombre = rel.replace(/\\/g, '/').split('/').pop() ?? '';
  if (nombre === '.htaccess') return 'htaccess';
  if (/^\.env(\.|$)/.test(nombre)) return 'env'; // .env, .env.local, .env.production…
  const i = nombre.lastIndexOf('.');
  return i > 0 ? nombre.slice(i + 1).toLowerCase() : '';
}

const esEnv = (rel: string): boolean => /(^|\/)\.env(\.|$)/.test(rel.replace(/\\/g, '/'));

/** Un valor de ejemplo (no es un secreto de verdad): se ignora en «secreto en el código». */
const EJEMPLO =
  /(ejemplo|example|sample|dummy|placeholder|your[-_]|xxxx|changeme|<[^>]+>|\*\*\*|tu[-_]clave|cambia(me|r)|insert[-_]?your)/i;

interface ReglaEstatica {
  tipo: TipoHallazgoAuditoria;
  /** A qué archivos se aplica, por su extensión. */
  exts: readonly string[];
  /** Se prueba línea a línea. */
  prueba: RegExp;
}

const PHP = ['php'] as const;
const JS = ['js', 'cjs', 'mjs', 'jsx', 'ts', 'tsx', 'vue'] as const;
const PY = ['py'] as const;
const CONFIG = ['env', 'ini', 'conf', 'yml', 'yaml', 'htaccess'] as const;

/**
 * Reglas línea a línea. Son pistas, no una prueba: señalan patrones peligrosos conocidos para que la
 * persona los revise. Nunca ejecutan el código.
 */
export const REGLAS_ESTATICAS: readonly ReglaEstatica[] = [
  // ── Inyección SQL: una consulta armada con datos que vienen de fuera ──
  {
    tipo: 'inyeccion_sql',
    exts: PHP,
    prueba: /\b(SELECT|INSERT|UPDATE|DELETE)\b[\s\S]*\$_(GET|POST|REQUEST|COOKIE)\b/i,
  },
  {
    tipo: 'inyeccion_sql',
    exts: PHP,
    prueba: /->(query|exec|prepare)\s*\(\s*["'][^"']*\$(?!this\b)[A-Za-z_]/,
  },
  { tipo: 'inyeccion_sql', exts: JS, prueba: /\.(query|execute)\s*\(\s*`[^`]*\$\{/ },
  {
    tipo: 'inyeccion_sql',
    exts: JS,
    prueba: /\.(query|execute)\s*\([^)]*\+\s*(req|request|ctx)\.(query|body|params)/,
  },
  { tipo: 'inyeccion_sql', exts: PY, prueba: /\b(execute|executemany)\s*\(\s*f["'][^"']*\{/ },
  { tipo: 'inyeccion_sql', exts: PY, prueba: /\b(execute|executemany)\s*\([^)]*%\s*\(/ },
  // ── Inyección de comandos: ejecutar en el sistema con datos variables ──
  {
    tipo: 'inyeccion_comandos',
    exts: PHP,
    prueba: /\b(system|exec|shell_exec|passthru|popen|proc_open)\s*\([^)]*\$/,
  },
  { tipo: 'inyeccion_comandos', exts: JS, prueba: /\bexec(Sync)?\s*\(\s*`[^`]*\$\{/ },
  { tipo: 'inyeccion_comandos', exts: JS, prueba: /\bexec(Sync)?\s*\([^)]*\+/ },
  {
    tipo: 'inyeccion_comandos',
    exts: PY,
    prueba: /\b(os\.system|os\.popen)\s*\([^)]*(\+|%|f["'])/,
  },
  {
    tipo: 'inyeccion_comandos',
    exts: PY,
    prueba: /\bsubprocess\.[A-Za-z]+\([^)]*shell\s*=\s*True/,
  },
  // ── XSS: sacar a la página datos de fuera sin escaparlos ──
  { tipo: 'xss_salida', exts: PHP, prueba: /\b(echo|print)\b[^;]*\$_(GET|POST|REQUEST|COOKIE)\b/ },
  {
    tipo: 'xss_salida',
    exts: JS,
    prueba: /\.innerHTML\s*=\s*[^;'"`]*(\$\{|\+|req\.|\.value\b|location\.)/,
  },
  { tipo: 'xss_salida', exts: JS, prueba: /\bv-html\s*=/ },
  { tipo: 'xss_salida', exts: JS, prueba: /\bdangerouslySetInnerHTML\b/ },
  { tipo: 'xss_salida', exts: PY, prueba: /\{\{[^}]*\|\s*safe\b/ },
  // ── Depuración activada (enseña errores y rutas a cualquiera) ──
  { tipo: 'depuracion_activa', exts: ['env'], prueba: /^\s*APP_DEBUG\s*=\s*true\b/i },
  {
    tipo: 'depuracion_activa',
    exts: PHP,
    prueba: /ini_set\s*\(\s*['"]display_errors['"]\s*,\s*['"]?(1|on|true)['"]?\s*\)/i,
  },
  { tipo: 'depuracion_activa', exts: ['ini', 'htaccess'], prueba: /display_errors\s*[= ]\s*on\b/i },
  { tipo: 'depuracion_activa', exts: PY, prueba: /^\s*DEBUG\s*=\s*True\b/ },
  { tipo: 'depuracion_activa', exts: PY, prueba: /\.run\s*\([^)]*debug\s*=\s*True/ },
  // ── Clave de la aplicación vacía o de ejemplo ──
  { tipo: 'clave_insegura', exts: ['env'], prueba: /^\s*APP_KEY\s*=\s*$/i },
  { tipo: 'clave_insegura', exts: PY, prueba: /\bSECRET_KEY\s*=\s*['"]django-insecure-/ },
  // ── Credenciales débiles (vacías o por defecto) ──
  {
    tipo: 'credencial_debil',
    exts: CONFIG,
    prueba: /^\s*(DB_PASSWORD|DB_PASS|MYSQL_PASSWORD|DATABASE_PASSWORD)\s*=\s*$/i,
  },
  {
    tipo: 'credencial_debil',
    exts: [...CONFIG, ...PHP, ...PY],
    prueba:
      /\b(password|passwd|db_password)\b\s*[:=]\s*['"]?(root|admin|password|123456|changeme|toor|secret)['"]?\s*(;|,|$)/i,
  },
  // ── CORS abierto a cualquiera ──
  {
    tipo: 'cors_abierto',
    exts: [...PHP, ...JS, ...PY, ...CONFIG],
    prueba: /Access-Control-Allow-Origin["'\s:,]*\*/,
  },
  { tipo: 'cors_abierto', exts: JS, prueba: /\bcors\s*\(\s*\)/ },
];

export interface CasoEstatico {
  tipo: TipoHallazgoAuditoria;
  donde: string;
  detalle: string;
}

/** Analiza el contenido de UN archivo y devuelve los casos que encuentra (ya sin secretos). */
export function analizarArchivo(
  rel: string,
  contenido: string,
  limpiar: (t: string) => string,
): CasoEstatico[] {
  const ext = extensionDe(rel);
  const reglas = REGLAS_ESTATICAS.filter((r) => r.exts.includes(ext));
  const buscaSecreto = !esEnv(rel) && EXTENSIONES_CODIGO.includes(ext) && ext !== 'env';
  const casos: CasoEstatico[] = [];
  const lineas = contenido.split(/\r?\n/);
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i]!;
    if (linea.length > 4000) continue; // minificado o datos: no es código legible
    const trozo = (t: string): string => limpiar(t.trim()).slice(0, 300);
    for (const r of reglas) {
      if (r.prueba.test(linea))
        casos.push({ tipo: r.tipo, donde: `${rel}:${i + 1}`, detalle: trozo(linea) });
    }
    // Secreto escrito a mano en el código (no en un `.env`, no si es un valor de ejemplo).
    if (buscaSecreto && !EJEMPLO.test(linea)) {
      const limpio = enmascararSecretos(linea);
      if (limpio !== linea)
        casos.push({ tipo: 'secreto_en_codigo', donde: `${rel}:${i + 1}`, detalle: trozo(linea) });
    }
  }
  return casos;
}

/**
 * «.env» que podría acabar en el repositorio (no está en .gitignore): sus secretos quedarían a la
 * vista de cualquiera con acceso al repositorio. Recibe las rutas del árbol y el .gitignore.
 */
export function envVersionado(
  arbol: readonly string[],
  gitignore: string | null,
): CasoEstatico | null {
  const rutas = arbol.map((r) => r.replace(/\\/g, '/'));
  const env = rutas.find((r) => r === '.env' || /(^|\/)\.env$/.test(r));
  if (!env) return null;
  const hayGit = rutas.some((r) => r === '.git' || r.startsWith('.git/')) || gitignore !== null;
  if (!hayGit) return null; // no parece un repositorio: no aplica
  const ignorado =
    gitignore !== null &&
    gitignore
      .split(/\r?\n/)
      .map((l) => l.trim())
      .some((l) => l === '.env' || l === '/.env' || l === '*.env' || l === '.env*');
  return ignorado ? null : { tipo: 'env_versionado', donde: env, detalle: '.env' };
}
