import { readdir } from 'node:fs/promises';
import path from 'node:path';
import {
  anotar,
  armarCandidato,
  dominioValido,
  MAX_ARCHIVOS_VHOSTS,
  MAX_CANDIDATOS,
  raizDelProyecto,
  realOResuelta,
  validarCarpetaAjena,
  versionPhpDeTexto,
  type CandidatoImportar,
  type ContextoDetectar,
} from './comun';
import { leerVhostsApache, leerVhostsNginx } from './vhostsApache';

/**
 * Piezas comunes de los lectores de FlyEnv, WampServer, ServBay y EnvKit: a diferencia de Laragon
 * y XAMPP, cada sitio puede llevar su propia versión de PHP y sus nombres pueden venir de un JSON
 * o de un vhost. Todo es entrada no confiable y se valida igual que en `comun.ts`.
 */

/** Un sitio tal como lo describe el otro programa, antes de validar nada. */
export interface SitioCrudo {
  /** Nombres que declara (server_name, ServerAlias, `name`/`alias` del JSON): se usa el primero válido. */
  nombres: string[];
  documentRoot: string | null;
  php: string | null;
  /** Archivo de donde salió (para los problemas). */
  archivo: string;
}

/** PHP de un vhost por las huellas que dejan los programas al generarlo. */
export function phpDeVhost(texto: string): string | null {
  // FlyEnv: `include enable-php-83.conf;` (o `enable-php-8.3.conf`).
  const fly = /enable-php-(\d+(?:\.\d+)*)\.conf/i.exec(texto)?.[1];
  if (fly) return fly.includes('.') ? versionPhpDeTexto(fly) : phpDeNumero(fly);
  // Sockets y rutas con la rama: `php-cgi-8.3.sock`, `/php/8.3/`, `php8.3-fpm`.
  const rama = /php(?:-cgi|-fpm)?[-/@]?(\d\.\d{1,2})(?:[./-]|$)/i.exec(texto)?.[1];
  return rama ? versionPhpDeTexto(rama) : null;
}

/** `83` → `8.3`, `74` → `7.4`, `810` → `8.10`; cualquier otra cosa, null. */
export function phpDeNumero(v: string | number | null | undefined): string | null {
  const t = typeof v === 'number' ? (Number.isInteger(v) ? String(v) : '') : (v ?? '').trim();
  if (/^\d\.\d{1,2}(?:\.\d{1,3})?$/.test(t)) return t;
  const m = /^([5-9])(\d{1,2})$/.exec(t);
  return m ? `${m[1]}.${Number(m[2])}` : null;
}

/** Sitios de un texto de vhosts (Nginx o Apache, según lo que tenga), con el PHP del archivo. */
export function sitiosDeVhosts(
  texto: string,
  archivo: string,
  variables: Record<string, string> = {},
): SitioCrudo[] {
  const php = phpDeVhost(texto);
  const apache = /<VirtualHost\b/i.test(texto);
  const leidos = apache ? leerVhostsApache(texto, variables) : leerVhostsNginx(texto);
  return leidos.map((v) => ({
    nombres: [...(v.nombre ? [v.nombre] : []), ...v.alias],
    documentRoot: v.documentRoot,
    php,
    archivo,
  }));
}

const CAMPOS_RUTA = ['root', 'path', 'documentRoot', 'document_root', 'directory', 'dir', 'folder'];
const CAMPOS_NOMBRE = ['domain', 'name', 'host', 'hostname', 'url', 'serverName'];
const CAMPOS_ALIAS = ['alias', 'aliases'];
const CAMPOS_PHP = ['phpVersion', 'php_version', 'php'];

const textoDe = (v: unknown): string | null =>
  typeof v === 'string' && v.length <= 1024 ? v : null;

/**
 * Sitios de un JSON de cualquier forma razonable: objetos (hasta 4 niveles de profundidad) con una
 * ruta (`root`, `path`…) y un nombre (`domain`, `name`…). FlyEnv guarda `[{ name, alias, root,
 * phpVersion: 83 }]`; otros programas usan otras claves. Lo que no encaja se ignora.
 */
/**
 * Tipos de proyecto que no son PHP (FlyEnv: `AppHost.type` `java`, `node`, `go`, `python`,
 * `tomcat`…): son un proceso detrás de un proxy, y traerlos como un sitio PHP serviría su código
 * fuente. No se importan como sitio (sus vhosts tampoco llevan `enable-php`).
 */
const TIPOS_NO_PHP = new Set([
  'java',
  'tomcat',
  'node',
  'nodejs',
  'go',
  'golang',
  'python',
  'ruby',
  'rust',
  'deno',
  'bun',
  'dotnet',
  'erlang',
]);

export function sitiosDeJson(valor: unknown, archivo: string): SitioCrudo[] {
  const salida: SitioCrudo[] = [];
  const visitar = (v: unknown, nivel: number): void => {
    if (salida.length >= MAX_CANDIDATOS || nivel > 4 || v === null || typeof v !== 'object') return;
    if (Array.isArray(v)) {
      for (const x of v.slice(0, MAX_CANDIDATOS)) visitar(x, nivel + 1);
      return;
    }
    const o = v as Record<string, unknown>;
    const ruta = CAMPOS_RUTA.map((k) => textoDe(o[k])).find((x) => x);
    const nombres = CAMPOS_NOMBRE.map((k) => textoDe(o[k])).filter((x): x is string => !!x);
    const tipo = typeof o.type === 'string' ? o.type.trim().toLowerCase() : '';
    if (ruta && TIPOS_NO_PHP.has(tipo)) return;
    if (ruta && (nombres.length > 0 || o.alias !== undefined)) {
      const alias: string[] = [];
      for (const k of CAMPOS_ALIAS) {
        const a = o[k];
        if (typeof a === 'string') alias.push(...a.split(/[\s,]+/));
        else if (Array.isArray(a))
          alias.push(...a.filter((x): x is string => typeof x === 'string'));
      }
      let php: string | null = null;
      for (const k of CAMPOS_PHP) {
        const p = o[k];
        const crudo =
          p !== null && typeof p === 'object' ? (p as Record<string, unknown>).version : p;
        php =
          typeof crudo === 'number' || typeof crudo === 'string'
            ? (phpDeNumero(crudo) ?? (typeof crudo === 'string' ? versionPhpDeTexto(crudo) : null))
            : null;
        if (php) break;
      }
      salida.push({
        // Las URL (`http://x.test`) se quedan en su nombre de host.
        nombres: [...nombres, ...alias.slice(0, 50)].map((n) =>
          n.replace(/^[a-z]+:\/\//i, '').replace(/[/:].*$/, ''),
        ),
        documentRoot: ruta,
        php,
        archivo,
      });
      return;
    }
    for (const x of Object.values(o).slice(0, 200)) visitar(x, nivel + 1);
  };
  visitar(valor, 0);
  return salida;
}

/** JSON tolerante: null si el texto no es JSON (cifrado, roto, con basura). */
export function jsonTolerante(texto: string): unknown {
  try {
    return JSON.parse(texto.replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

/** Carpetas que nunca se recorren buscando vhosts (binarios, datos, registros). */
const NO_RECORRER = new Set([
  'bin',
  'cache',
  'data',
  'db',
  'logs',
  'log',
  'node_modules',
  'package',
  'services',
  'ssl',
  'tmp',
  'temp',
  'locales',
  'www',
  'vendor',
]);

/**
 * Archivos `*.conf` bajo `carpeta`, entrando hasta `profundidad` niveles (sin las carpetas de
 * `NO_RECORRER` ni las ocultas, sin seguir enlaces), con tope de archivos.
 */
export async function confsRecursivos(
  ctx: ContextoDetectar,
  carpeta: string,
  profundidad: number,
): Promise<string[]> {
  const salida: string[] = [];
  const recorrer = async (dir: string, nivel: number): Promise<void> => {
    let entradas;
    try {
      entradas = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entradas.sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entradas) {
      if (salida.length >= MAX_ARCHIVOS_VHOSTS) {
        anotar(ctx, 'importar.demasiados', dir);
        return;
      }
      if (e.name.startsWith('.')) continue;
      const ruta = path.join(dir, e.name);
      if (e.isFile() && /\.conf$/i.test(e.name)) salida.push(ruta);
      else if (e.isDirectory() && nivel < profundidad && !NO_RECORRER.has(e.name.toLowerCase())) {
        await recorrer(ruta, nivel + 1);
      }
    }
  };
  await recorrer(carpeta, 0);
  return salida;
}

/**
 * Candidatos de sitios crudos: cada `documentRoot` se valida (local, existente, fuera de lo
 * protegido) y se sube a la raíz del proyecto si apunta a `public`. El dominio es el primer nombre
 * válido; `completar` puede corregir dominio y PHP con lo que diga el propio proyecto.
 */
export async function candidatosDeCrudos(
  ctx: ContextoDetectar,
  crudos: readonly SitioCrudo[],
  o: {
    carpetasDeSitios: readonly string[];
    phpPorDefecto: string | null;
    motorPorDefecto: 'mysql' | 'mariadb';
    completar?: (
      carpeta: string,
    ) => Promise<{ dominio?: string | null; php?: string | null } | null>;
  },
): Promise<CandidatoImportar[]> {
  const lista: CandidatoImportar[] = [];
  const base = new Set(
    (await Promise.all([...o.carpetasDeSitios, ctx.raiz].map(realOResuelta))).map((c) =>
      c.replace(/\\/g, '/').toLowerCase(),
    ),
  );
  for (const s of crudos) {
    if (lista.length >= MAX_CANDIDATOS) {
      anotar(ctx, 'importar.demasiados', s.archivo);
      break;
    }
    if (!s.documentRoot) continue;
    const real = await validarCarpetaAjena(ctx, s.documentRoot, s.archivo);
    if (real === null) continue;
    if (base.has(real.replace(/\\/g, '/').toLowerCase())) continue;
    const carpeta = await raizDelProyecto(ctx, real, s.archivo, o.carpetasDeSitios);
    const extra = o.completar ? await o.completar(carpeta).catch(() => null) : null;
    const dominio =
      dominioValido(extra?.dominio) ?? s.nombres.map(dominioValido).find((d) => d) ?? null;
    lista.push(
      await armarCandidato(ctx, carpeta, {
        dominio,
        dominioCrudo: s.nombres[0] ?? null,
        php: extra?.php ?? s.php ?? o.phpPorDefecto,
        motorPorDefecto: o.motorPorDefecto,
      }),
    );
  }
  return lista;
}
