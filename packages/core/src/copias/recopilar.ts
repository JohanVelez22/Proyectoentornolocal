import { lstat, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { DISPOSITIVO_WINDOWS } from './archivo';

/**
 * Archivos de un proyecto que entran en una copia. Lo que se reinstala (node_modules, vendor,
 * entornos de Python) nunca entra; `.git` solo si el usuario lo pide; y los archivos de secretos
 * (`.env`, claves, credenciales de herramientas) NUNCA, sin opción para incluirlos. No se siguen
 * enlaces ni uniones: no se sale de la carpeta del proyecto.
 */

/** Carpetas que se reinstalan o se regeneran. */
const CARPETAS_PESADAS = new Set(['node_modules', 'vendor', '.venv', 'venv', '__pycache__']);

/** Nombres exactos (sin distinguir mayúsculas) que nunca entran: llevan secretos. */
const SECRETOS_EXACTOS = new Set([
  '.env',
  '.envrc',
  '.npmrc',
  '.pypirc',
  '.netrc',
  '.git-credentials',
  '.pgpass',
  '.my.cnf',
  '.htpasswd',
  'auth.json',
  'sftp.json',
  'wp-config.php',
  'settings.local.php',
  '.aws',
  '.ssh',
  '.docker',
  '.gnupg',
  '.kube',
  '.azure',
  '.gcloud',
  '.terraform',
  'credentials.json',
  '.dev.vars',
  'local.settings.json',
  'secrets.yml',
  'secrets.yaml',
]);

/** `.env.*` sí entra solo si es una plantilla sin valores reales. */
const ENV_PLANTILLA = new Set(['.env.example', '.env.sample', '.env.dist', '.env.template']);

/** Extensiones de claves y almacenes de claves. */
const EXTENSIONES_SECRETAS = [
  '.pem',
  '.key',
  '.p12',
  '.pfx',
  '.jks',
  '.keystore',
  '.kdbx',
  '.ppk',
  '.p8',
  '.asc',
  '.gpg',
  '.tfvars',
  // `produccion.env`, `.env` con prefijo: el mismo contenido que un .env.
  '.env',
];

/** Patrones (sin distinguir mayúsculas) de credenciales de nube y del estado de Terraform. */
const PATRONES_SECRETOS: readonly RegExp[] = [
  /^service-account.*\.json$/,
  /firebase-adminsdk.*\.json$/,
  /\.tfstate/,
];

/** Prefijos de claves SSH privadas. */
const PREFIJOS_SECRETOS = ['id_rsa', 'id_ed25519', 'id_ecdsa', 'id_dsa'];

/** Rutas (desde la raíz del proyecto) que llevan la clave de la base. */
const RUTAS_SECRETAS = new Set(['app/etc/env.php']);

/** ¿Es un archivo o carpeta de secretos? (`rel` con `/`, `nombre` el último tramo). */
export function esSecreto(rel: string, nombre: string): boolean {
  const n = nombre.toLowerCase();
  if (SECRETOS_EXACTOS.has(n)) return true;
  if (n.startsWith('.env.') && !ENV_PLANTILLA.has(n)) return true;
  if (EXTENSIONES_SECRETAS.some((e) => n.endsWith(e))) return true;
  if (PREFIJOS_SECRETOS.some((p) => n.startsWith(p))) return true;
  if (PATRONES_SECRETOS.some((p) => p.test(n))) return true;
  return RUTAS_SECRETAS.has(rel.toLowerCase());
}

export interface ArchivoRecopilado {
  /** Ruta relativa con `/`. */
  rel: string;
  abs: string;
  bytes: number;
}

export interface Recopilado {
  archivos: ArchivoRecopilado[];
  bytes: number;
  /** Cuántos archivos o carpetas se dejaron fuera (secretos, enlaces, dependencias…). */
  excluidos: number;
  /** Archivos o carpetas «solo en la nube» que no se copiaron (no se descargan en silencio). */
  soloNube: number;
}

export interface OpcionesRecopilar {
  git: boolean;
  /** Carpetas que nunca se recorren aunque estén dentro (el destino de las copias, los datos). */
  evitar: readonly string[];
  maxArchivos: number;
  maxBytes: number;
  /**
   * Carpeta de trabajo donde se escribe la versión sin credenciales de cada `config` de Git. Sin
   * ella, esos archivos se dejan fuera.
   */
  temporal?: string;
  /** ¿Es un marcador «solo en la nube»? (atributos; leerlo lo descargaría). */
  soloNube?: ((ruta: string) => boolean) | null;
}

/** Un `config` de Git más grande que esto no se reescribe: se deja fuera. */
const MAX_BYTES_CONFIG_GIT = 1024 * 1024;

/** Claves de `config` de Git que llevan un secreto (cabeceras con token, contraseñas…). */
const CLAVE_SECRETA_GIT = /^\s*[\w.-]*(extraheader|password|passwd|token|secret)[\w.-]*\s*=/i;

/**
 * `config` de Git sin credenciales: quita el usuario y la contraseña (o token) de las URL
 * (`https://usuario:token@host/…` → `https://host/…`) y las líneas de claves que guardan
 * secretos (`http.extraheader = AUTHORIZATION: …`, `password = …`).
 */
export function sanearConfigGit(texto: string): string {
  return texto
    .split(/\r?\n/)
    .filter((l) => !CLAVE_SECRETA_GIT.test(l))
    .map((l) => l.replace(/([a-z][a-z0-9+.-]*:\/\/)[^/@\s]+@/gi, '$1'))
    .join('\n');
}

const normal = (r: string): string => path.resolve(r).toLowerCase();

/** Caracteres que no pueden ir en un nombre portátil (ni en una entrada de zip segura). */
const RARO = /[\\:*?"<>|]/;
const nombreRaro = (n: string): boolean =>
  RARO.test(n) ||
  DISPOSITIVO_WINDOWS.test(n) ||
  /[. ]$/.test(n) ||
  [...n].some((c) => c.charCodeAt(0) < 0x20);

export async function recopilarProyecto(
  carpeta: string,
  o: OpcionesRecopilar,
): Promise<Recopilado> {
  const raiz = await lstat(carpeta).catch(() => null);
  if (!raiz?.isDirectory() || raiz.isSymbolicLink()) {
    throw new ErrorWolf('copias.proyecto_sin_carpeta', 'La carpeta del proyecto no existe.');
  }
  const evitar = new Set(o.evitar.map(normal));
  const r: Recopilado = { archivos: [], bytes: 0, excluidos: 0, soloNube: 0 };
  let saneados = 0;
  const pila: { abs: string; rel: string }[] = [{ abs: carpeta, rel: '' }];
  while (pila.length > 0) {
    const { abs, rel } = pila.pop()!;
    const hijos = await readdir(abs, { withFileTypes: true }).catch(() => null);
    if (!hijos) {
      r.excluidos++;
      continue;
    }
    hijos.sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const h of hijos) {
      const relH = rel ? `${rel}/${h.name}` : h.name;
      const absH = path.join(abs, h.name);
      const n = h.name.toLowerCase();
      if (
        h.isSymbolicLink() ||
        nombreRaro(h.name) ||
        h.name === '.' ||
        h.name === '..' ||
        esSecreto(relH, h.name) ||
        (h.isDirectory() && (CARPETAS_PESADAS.has(n) || (n === '.git' && !o.git))) ||
        evitar.has(normal(absH))
      ) {
        r.excluidos++;
        continue;
      }
      // Un marcador de OneDrive a petición: leerlo lo descargaría. Se cuenta aparte, no se calla.
      if ((h.isDirectory() || h.isFile()) && o.soloNube?.(absH)) {
        r.soloNube++;
        continue;
      }
      if (h.isDirectory()) {
        pila.push({ abs: absH, rel: relH });
        continue;
      }
      if (!h.isFile()) {
        r.excluidos++;
        continue;
      }
      // `.git` como archivo (submódulos, worktrees) apunta fuera: solo con `git`.
      if (n === '.git' && !o.git) {
        r.excluidos++;
        continue;
      }
      const info = await lstat(absH).catch(() => null);
      if (!info?.isFile()) {
        r.excluidos++;
        continue;
      }
      // Dentro de `.git`: las credenciales nunca entran y cada `config` va sin usuario ni token.
      let origen = absH;
      let bytes = info.size;
      if (relH.toLowerCase().split('/').includes('.git')) {
        if (n === 'credentials' || n.endsWith('.credentials')) {
          r.excluidos++;
          continue;
        }
        if (n === 'config') {
          if (!o.temporal || info.size > MAX_BYTES_CONFIG_GIT) {
            r.excluidos++;
            continue;
          }
          const limpio = Buffer.from(sanearConfigGit(await readFile(absH, 'utf8')), 'utf8');
          await mkdir(o.temporal, { recursive: true });
          origen = path.join(o.temporal, `config-git-${saneados++}`);
          await writeFile(origen, limpio, { flag: 'wx' });
          bytes = limpio.length;
        }
      }
      if (r.archivos.length + 1 > o.maxArchivos || r.bytes + bytes > o.maxBytes) {
        throw new ErrorWolf(
          'copias.demasiado_grande',
          'El proyecto es demasiado grande para la copia.',
          {
            maximo: Math.floor(o.maxBytes / (1024 * 1024 * 1024)),
          },
        );
      }
      r.archivos.push({ rel: relH, abs: origen, bytes });
      r.bytes += bytes;
    }
  }
  return r;
}
