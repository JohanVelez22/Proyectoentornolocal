import { existsSync } from 'node:fs';
import { lstat, mkdtemp, open, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { Ejecutor } from '../plataforma/tipos';
import { nombreDeRuta } from '../rutas/nombreDeRuta';
import { archivoSensible, type Git } from './git';
import { pareceBinario } from './lectura';

/**
 * «Publicar en GitHub» (P5): sube un proyecto local que aún no tiene remoto a un repositorio nuevo.
 *
 * Reglas (todas se comprueban de nuevo aquí, sin fiarse de la ventana):
 * - Antes de subir se buscan archivos sensibles (`.env*`, claves, `id_rsa*`, credenciales, volcados
 *   `.sql`, respaldos) y cadenas con forma de token: si hay alguno, se BLOQUEA y se listan.
 * - Privado por omisión; público solo con `confirmarPublico`.
 * - El usuario elige los archivos del primer commit; el commit se comprueba antes de subir.
 * - Se usa la sesión de gh (o el token guardado, por variables de entorno): nunca un token en la
 *   URL del remoto, en los argumentos ni en los mensajes.
 * - Nunca `push --force`: si el repositorio de GitHub ya existe y no está vacío, se detiene.
 */

/** Más archivos que esto: casi seguro falta excluir dependencias (`node_modules`, `vendor`). */
export const MAX_ARCHIVOS_PUBLICAR = 5000;
/** Archivos de texto más grandes que esto no se revisan línea a línea. */
const MAX_REVISAR = 1024 * 1024;
/** Un `.sql` de este tamaño o más se trata como volcado. */
const VOLCADO_SQL_BYTES = 5 * 1024 * 1024;
const MAX_HALLAZGOS = 300;
const MAX_POR_ARCHIVO = 3;
/** Tope del `.gitignore` propuesto (editado por el usuario). */
export const MAX_GITIGNORE = 64 * 1024;

export type MotivoHallazgo =
  'archivo_sensible' | 'clave_privada' | 'token' | 'volcado_sql' | 'respaldo' | 'historial';

export interface HallazgoPublicar {
  ruta: string;
  motivo: MotivoHallazgo;
  /** Línea (desde 1) de un token encontrado en el texto. */
  linea?: number;
  /** Qué parece (id de `DETECTORES`): nunca el valor encontrado. */
  detalle?: string;
}

export interface ArchivoCandidato {
  ruta: string;
  tamano: number;
}

export type EstadoAnalisis =
  'listo' | 'tiene_remoto' | 'dentro_de_otro_repo' | 'cambios_locales' | 'demasiados';

export interface AnalisisPublicacion {
  estado: EstadoAnalisis;
  esRepositorio: boolean;
  tieneCommits: boolean;
  /** Rama que se subirá (la actual, o `main` en un repositorio nuevo). */
  rama: string;
  /** Lo que se subiría: los archivos no ignorados (o los del último commit si ya hay historial). */
  archivos: ArchivoCandidato[];
  /** Se puede elegir qué subir (solo en el primer commit). */
  seleccionable: boolean;
  /** Hallazgos sobre todos los candidatos (y en el historial, si lo hay). */
  hallazgos: HallazgoPublicar[];
  gitignore: { existe: boolean; propuesto: string | null };
}

export type Visibilidad = 'privado' | 'publico';

export interface OpcionesPublicar {
  nombre: string;
  visibilidad: Visibilidad;
  /** Obligatorio para publicar en abierto: el usuario aceptó que cualquiera verá el código. */
  confirmarPublico?: boolean;
  /** Archivos elegidos (rutas de `archivos` del análisis). */
  archivos: string[];
  /** `.gitignore` a crear (solo si no existe); siempre se le agregan las exclusiones obligatorias. */
  gitignore: string | null;
  /** Token guardado: solo si gh no tiene sesión; viaja por variables de entorno. */
  token?: string;
  /** Paso en curso, para la barra de progreso. */
  alPaso?: (paso: PasoPublicar) => void;
}

export type PasoPublicar = 'revisar' | 'preparar' | 'crear' | 'subir';

export interface ResultadoPublicar {
  url: string;
  visibilidad: Visibilidad;
  archivos: number;
  rama: string;
}

/** Líneas que el `.gitignore` propuesto lleva siempre (el usuario no las puede quitar). */
export const EXCLUSIONES_OBLIGATORIAS = [
  '.env',
  '.env.*',
  '!.env.example',
  '*.pem',
  '*.key',
  'id_rsa*',
  '*.p12',
  '*.pfx',
  'node_modules/',
  'vendor/',
  '*.bak',
  '*.backup',
  '*.sql.gz',
  '*.dump',
] as const;

const CABECERA_OBLIGATORIA =
  '# Siempre excluidos (WolfCore Dev): secretos, claves, dependencias y respaldos';

/** `.gitignore` que se propone cuando el proyecto no tiene uno. */
export function gitignorePropuesto(): string {
  return [
    CABECERA_OBLIGATORIA,
    ...EXCLUSIONES_OBLIGATORIAS,
    '',
    '# Sistema y editores',
    '.DS_Store',
    'Thumbs.db',
    '.idea/',
    '.vscode/',
    '',
    '# Registros y compilados',
    '*.log',
    'dist/',
    'build/',
    '',
  ].join('\n');
}

/**
 * El texto del usuario con el bloque obligatorio al final (después de cualquier `!patrón` que
 * intentara volver a incluir un secreto).
 */
export function asegurarGitignore(texto: string): string {
  const obligatorias = new Set<string>([CABECERA_OBLIGATORIA, ...EXCLUSIONES_OBLIGATORIAS]);
  const propias = texto
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => !obligatorias.has(l.trim()));
  while (propias.length && propias[propias.length - 1]!.trim() === '') propias.pop();
  while (propias.length && propias[0]!.trim() === '') propias.shift();
  return [
    ...propias,
    ...(propias.length ? [''] : []),
    CABECERA_OBLIGATORIA,
    ...EXCLUSIONES_OBLIGATORIAS,
    '',
  ].join('\n');
}

const NOMBRE_REPO = /^[A-Za-z0-9._-]{1,100}$/;

export function validarNombreRepo(nombre: unknown): string {
  if (
    typeof nombre !== 'string' ||
    !NOMBRE_REPO.test(nombre) ||
    /^\.+$/.test(nombre) ||
    nombre.startsWith('-') ||
    nombre.toLowerCase().endsWith('.git')
  ) {
    throw new ErrorWolf(
      'github.nombre_invalido',
      'El nombre del repositorio solo puede llevar letras, números, «.», «-» y «_».',
    );
  }
  return nombre;
}

/** Plantillas de ejemplo de `.env` que sí se suelen subir (se revisa su contenido igual). */
const EJEMPLOS_ENV = /^\.env\.(?:example|sample|dist|template|defaults)$/;

/** Motivo por el nombre (o el tamaño) de un archivo; null si el nombre no es sospechoso. */
export function motivoPorNombre(ruta: string, tamano: number): MotivoHallazgo | null {
  const minus = ruta.toLowerCase().replace(/\\/g, '/');
  const nombre = nombreDeRuta(minus);
  if (EJEMPLOS_ENV.test(nombre)) return null;
  if (
    archivoSensible(minus) ||
    /^id_(?:rsa|dsa|ecdsa|ed25519)/.test(nombre) ||
    /^\.?credentials?(?:\.[a-z0-9]+)?$/.test(nombre) ||
    /^service[-_]?account.*\.json$/.test(nombre)
  ) {
    return 'archivo_sensible';
  }
  if (/\.(?:sql\.(?:gz|bz2|xz|zip)|dump)$/.test(nombre)) return 'volcado_sql';
  if (nombre.endsWith('.sql') && tamano >= VOLCADO_SQL_BYTES) return 'volcado_sql';
  if (/\.(?:bak|backup)$/.test(nombre) || nombre.endsWith('~')) return 'respaldo';
  if (
    /\.(?:zip|7z|rar|tar|tgz|gz|bz2|xz)$/.test(nombre) &&
    /backup|respaldo|copia|dump|bak/.test(nombre)
  ) {
    return 'respaldo';
  }
  return null;
}

/** Detectores de secretos en texto: id → patrón. Solo patrones con poca probabilidad de error. */
export const DETECTORES: readonly (readonly [string, RegExp])[] = [
  ['privada', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
  ['github', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['aws', /\bAKIA[0-9A-Z]{16}\b/],
  ['slack', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['stripe', /\b[sr]k_live_[A-Za-z0-9]{16,}/],
  ['anthropic', /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ['openai', /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/],
  ['google', /\bAIza[0-9A-Za-z_-]{35}/],
  ['gitlab', /\bglpat-[A-Za-z0-9_-]{20,}/],
  ['npm', /\bnpm_[A-Za-z0-9]{36}\b/],
  ['huggingface', /\bhf_[A-Za-z0-9]{30,}/],
  ['telegram', /\b\d{8,10}:AA[A-Za-z0-9_-]{33}\b/],
];

/** Valores de ejemplo que no son secretos reales. */
const DE_EJEMPLO =
  /^(?:x{4,}|\*{3,}|your[-_]|tu[-_]|su[-_]|change[-_]?me|example|ejemplo|placeholder|<|\$\{)|^(?:secret|password|clave|pass|token|null|none|todo|test|demo)$/i;

/** `NOMBRE_SECRETO=valor` con un valor largo, con letras y números, que no parece de ejemplo. */
const ASIGNACION =
  /\b[A-Z0-9_]*(?:SECRET|TOKEN|API_?KEY|PASSWORD|PASSWD|PRIVATE_KEY|ACCESS_KEY)[A-Z0-9_]*\s*[:=]\s*["']?([A-Za-z0-9+/_.=-]{20,})/;

/** Credenciales dentro de una URL (`esquema://usuario:clave@host`) que no son de ejemplo. */
const URL_CREDENCIALES = /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"]+:([^\s/@'"]{6,})@[A-Za-z0-9.-]+/i;

/** Busca secretos línea a línea; devuelve (línea, detector) sin el valor. */
export function secretosEnTexto(
  texto: string,
  max = MAX_POR_ARCHIVO,
): { linea: number; detalle: string }[] {
  const res: { linea: number; detalle: string }[] = [];
  const lineas = texto.split('\n');
  for (let i = 0; i < lineas.length && res.length < max; i++) {
    const l = lineas[i]!;
    if (l.length > 4000) continue;
    const d = DETECTORES.find(([, re]) => re.test(l));
    if (d) {
      res.push({ linea: i + 1, detalle: d[0] });
      continue;
    }
    const a = ASIGNACION.exec(l);
    if (a && /[A-Za-z]/.test(a[1]!) && /\d/.test(a[1]!) && !DE_EJEMPLO.test(a[1]!)) {
      res.push({ linea: i + 1, detalle: 'asignacion' });
      continue;
    }
    const u = URL_CREDENCIALES.exec(l);
    if (u && !DE_EJEMPLO.test(u[1]!) && !u[1]!.startsWith('$')) {
      res.push({ linea: i + 1, detalle: 'url' });
    }
  }
  return res;
}

/** Revisa los candidatos: nombre, tamaño y contenido (texto de hasta 1 MB). */
export async function revisarArchivos(
  carpeta: string,
  archivos: readonly ArchivoCandidato[],
): Promise<HallazgoPublicar[]> {
  const res: HallazgoPublicar[] = [];
  for (const a of archivos) {
    if (res.length >= MAX_HALLAZGOS) break;
    const porNombre = motivoPorNombre(a.ruta, a.tamano);
    if (porNombre) {
      res.push({ ruta: a.ruta, motivo: porNombre });
      continue;
    }
    if (a.tamano === 0 || a.tamano > MAX_REVISAR) continue;
    const absoluta = path.join(carpeta, a.ruta);
    let datos: Buffer;
    try {
      const fh = await open(absoluta, 'r');
      try {
        datos = Buffer.alloc(a.tamano);
        await fh.read(datos, 0, a.tamano, 0);
      } finally {
        await fh.close();
      }
    } catch {
      continue;
    }
    if (pareceBinario(datos)) continue;
    const texto = datos.toString('utf8');
    if (
      a.ruta.toLowerCase().endsWith('.sql') &&
      /--\s*(?:MySQL|MariaDB) dump|PostgreSQL database dump/i.test(texto.slice(0, 4096))
    ) {
      res.push({ ruta: a.ruta, motivo: 'volcado_sql' });
      continue;
    }
    for (const s of secretosEnTexto(texto)) {
      res.push({
        ruta: a.ruta,
        motivo: s.detalle === 'privada' ? 'clave_privada' : 'token',
        linea: s.linea,
        detalle: s.detalle,
      });
    }
  }
  return res;
}

export interface DepsPublicar {
  exec: Ejecutor;
  git: Git;
  /** Dirección del remoto (para pruebas: un repositorio local). */
  urlRemoto?: (dueno: string, nombre: string) => string;
}

const ENV_GH = { GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1' };
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const RAMA = /^[A-Za-z0-9._/-]{1,200}$/;

const fallo = (paso: PasoPublicar | 'comprobar' | 'verificar'): ErrorWolf =>
  new ErrorWolf('github.publicar_fallo', 'No se pudo publicar en GitHub.', { paso });

export class PublicadorGithub {
  private readonly exec: Ejecutor;
  private readonly git: Git;
  private readonly urlRemoto: (dueno: string, nombre: string) => string;

  constructor(d: DepsPublicar) {
    this.exec = d.exec;
    this.git = d.git;
    this.urlRemoto =
      d.urlRemoto ?? ((dueno, nombre) => `https://github.com/${dueno}/${nombre}.git`);
  }

  /** Ruta completa de git; sin git instalado no se lanza nada (nunca el nombre a secas). */
  private rutaGit(): string {
    const ruta = this.git.buscar('git');
    if (!ruta) throw new ErrorWolf('git.no_encontrado', 'No se encontró git: instálelo primero');
    return ruta;
  }

  private async correrGit(
    carpeta: string,
    args: string[],
    o: { entrada?: string; env?: Record<string, string>; timeoutMs?: number } = {},
  ): Promise<{ codigo: number; stdout: string; stderr: string }> {
    return this.exec(
      this.rutaGit(),
      ['-c', 'core.quotepath=false', ...(await this.git.argsSeguros(carpeta)), ...args],
      {
        cwd: carpeta,
        timeoutMs: o.timeoutMs ?? 60_000,
        env: { ...this.git.entornoGit(), GIT_LITERAL_PATHSPECS: '1', ...o.env },
        ...(o.entrada !== undefined ? { entrada: o.entrada } : {}),
      },
    );
  }

  /** Lista de archivos (rutas con `/`, sin carpetas de repositorios anidados), ordenada. */
  private async listar(
    carpeta: string,
    esRepositorio: boolean,
    tieneCommits: boolean,
    gitignore: string | null,
  ): Promise<string[]> {
    let tmp: string | null = null;
    try {
      let r: { codigo: number; stdout: string; stderr: string };
      let extra: string[] = [];
      if (gitignore !== null) {
        tmp = await mkdtemp(path.join(tmpdir(), 'wolf-publicar-'));
        const archivo = path.join(tmp, 'gitignore');
        await writeFile(archivo, gitignore, 'utf8');
        extra = [`--exclude-from=${archivo}`];
      }
      if (tieneCommits) {
        r = await this.correrGit(carpeta, ['ls-tree', '-r', '-z', '--name-only', 'HEAD']);
      } else if (esRepositorio) {
        r = await this.correrGit(carpeta, [
          'ls-files',
          '-z',
          '--cached',
          '--others',
          '--exclude-standard',
          ...extra,
        ]);
      } else {
        // Sin repositorio: un repositorio vacío y temporal sirve para aplicar los .gitignore.
        tmp ??= await mkdtemp(path.join(tmpdir(), 'wolf-publicar-'));
        const gitDir = path.join(tmp, 'repo.git');
        const i = await this.correrGit(carpeta, ['init', '-q', '--bare', gitDir]);
        if (i.codigo !== 0) throw fallo('revisar');
        r = await this.correrGit(carpeta, [
          `--git-dir=${gitDir}`,
          `--work-tree=${carpeta}`,
          'ls-files',
          '-z',
          '--others',
          '--exclude-standard',
          ...extra,
        ]);
      }
      if (r.codigo !== 0) throw fallo('revisar');
      return [...new Set(r.stdout.split('\0').filter((x) => x && !x.endsWith('/')))].sort();
    } finally {
      if (tmp) await rm(tmp, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  /** Revisa el proyecto sin cambiar nada: qué se subiría y qué lo impide. */
  async analizar(
    carpeta: string,
    o: { gitignore?: string | null } = {},
  ): Promise<AnalisisPublicacion> {
    const raiz = path.resolve(carpeta);
    const esRepositorio = existsSync(path.join(raiz, '.git'));
    const existeIgnore = existsSync(path.join(raiz, '.gitignore'));
    const propuesto = existeIgnore ? null : asegurarGitignore(o.gitignore ?? gitignorePropuesto());
    const base = (
      estado: EstadoAnalisis,
      extra: Partial<AnalisisPublicacion> = {},
    ): AnalisisPublicacion => ({
      estado,
      esRepositorio,
      tieneCommits: false,
      rama: 'main',
      archivos: [],
      seleccionable: false,
      hallazgos: [],
      gitignore: { existe: existeIgnore, propuesto },
      ...extra,
    });

    if (!esRepositorio) {
      // ¿Está dentro de otro repositorio? Publicar subiría el de arriba.
      const t = await this.correrGit(raiz, ['rev-parse', '--show-toplevel']);
      if (t.codigo === 0 && t.stdout.trim()) return base('dentro_de_otro_repo');
    } else {
      const rem = await this.correrGit(raiz, ['remote']);
      if (rem.codigo !== 0) throw fallo('revisar');
      if (rem.stdout.trim()) return base('tiene_remoto');
    }

    let tieneCommits = false;
    let rama = 'main';
    if (esRepositorio) {
      const h = await this.correrGit(raiz, ['rev-parse', '--verify', '--quiet', 'HEAD']);
      tieneCommits = h.codigo === 0;
      const s = await this.correrGit(raiz, ['symbolic-ref', '--short', '-q', 'HEAD']);
      const nombre = s.stdout.trim();
      if (s.codigo === 0 && RAMA.test(nombre) && !nombre.startsWith('-')) rama = nombre;
      else if (tieneCommits) return base('cambios_locales', { tieneCommits });
      if (tieneCommits) {
        const st = await this.correrGit(raiz, ['status', '--porcelain', '--untracked-files=no']);
        if (st.codigo !== 0) throw fallo('revisar');
        if (st.stdout.trim()) return base('cambios_locales', { tieneCommits, rama });
      }
    }

    const rutas = await this.listar(
      raiz,
      esRepositorio,
      tieneCommits,
      tieneCommits ? null : propuesto,
    );
    if (rutas.length > MAX_ARCHIVOS_PUBLICAR) {
      return base('demasiados', { tieneCommits, rama, seleccionable: !tieneCommits });
    }
    const archivos: ArchivoCandidato[] = [];
    for (const ruta of rutas) {
      const s = await lstat(path.join(raiz, ruta)).catch(() => null);
      if (!s || s.isDirectory()) continue;
      archivos.push({ ruta, tamano: s.isFile() ? s.size : 0 });
    }
    const hallazgos = await revisarArchivos(raiz, archivos);
    if (tieneCommits) hallazgos.push(...(await this.historial(raiz, new Set(rutas))));
    return {
      estado: 'listo',
      esRepositorio,
      tieneCommits,
      rama,
      archivos,
      seleccionable: !tieneCommits,
      hallazgos,
      gitignore: { existe: existeIgnore, propuesto },
    };
  }

  /** Archivos sensibles que alguna vez estuvieron en el historial (aunque ya no estén). */
  private async historial(carpeta: string, actuales: Set<string>): Promise<HallazgoPublicar[]> {
    const r = await this.correrGit(
      carpeta,
      ['log', '--all', '--format=', '--name-only', '-z', '--diff-filter=A'],
      {
        timeoutMs: 120_000,
      },
    );
    if (r.codigo !== 0) return [];
    const vistos = new Set<string>();
    const res: HallazgoPublicar[] = [];
    for (const ruta of r.stdout.split(/\0|\n/)) {
      const limpia = ruta.trim();
      if (!limpia || vistos.has(limpia) || actuales.has(limpia)) continue;
      vistos.add(limpia);
      if (motivoPorNombre(limpia, 0)) res.push({ ruta: limpia, motivo: 'historial' });
      if (res.length >= MAX_HALLAZGOS) break;
    }
    return res;
  }

  /** Quién es el usuario de GitHub (con la sesión de gh o el token por variables de entorno). */
  private async dueno(gh: string, env: Record<string, string>): Promise<string> {
    const r = await this.exec(gh, ['api', 'user', '--jq', '.login'], { timeoutMs: 30_000, env });
    const login = r.stdout.trim();
    if (r.codigo !== 0 || !LOGIN.test(login)) {
      throw new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
    }
    return login;
  }

  /** ¿Existe ya el repositorio? null si no; si existe, si está vacío. */
  private async existente(
    gh: string,
    completo: string,
    env: Record<string, string>,
  ): Promise<{ vacio: boolean } | null> {
    const r = await this.exec(gh, ['repo', 'view', completo, '--json', 'isEmpty'], {
      timeoutMs: 30_000,
      env,
    });
    if (r.codigo !== 0) {
      if (/could not resolve to a repository|not found/i.test(r.stderr)) return null;
      throw fallo('comprobar');
    }
    try {
      const d = JSON.parse(r.stdout) as { isEmpty?: unknown };
      return { vacio: d.isEmpty === true };
    } catch {
      throw fallo('comprobar');
    }
  }

  /**
   * Publica: revisa de nuevo, crea el repositorio en GitHub (si no existía) y sube la rama actual
   * con un push normal. Nunca fuerza nada.
   */
  async publicar(carpeta: string, o: OpcionesPublicar): Promise<ResultadoPublicar> {
    const raiz = path.resolve(carpeta);
    const nombre = validarNombreRepo(o.nombre);
    if (o.visibilidad !== 'privado' && o.visibilidad !== 'publico') {
      throw new ErrorWolf(
        'github.confirmar_publico',
        'Elija si el repositorio es privado o público.',
      );
    }
    if (o.visibilidad === 'publico' && o.confirmarPublico !== true) {
      throw new ErrorWolf(
        'github.confirmar_publico',
        'Confirme que cualquiera podrá ver el código antes de publicarlo en abierto.',
      );
    }
    if (o.gitignore !== null && o.gitignore.length > MAX_GITIGNORE) {
      throw new ErrorWolf('github.archivo_no_permitido', 'El .gitignore es demasiado largo.');
    }
    o.alPaso?.('revisar');
    const ignorar = o.gitignore === null ? null : asegurarGitignore(o.gitignore);
    const a = await this.analizar(raiz, { gitignore: ignorar });
    if (a.estado === 'tiene_remoto') {
      throw new ErrorWolf('github.ya_tiene_remoto', 'El proyecto ya tiene un repositorio remoto.');
    }
    if (a.estado === 'dentro_de_otro_repo') {
      throw new ErrorWolf(
        'github.dentro_de_otro_repo',
        'La carpeta está dentro de otro repositorio de git.',
      );
    }
    if (a.estado === 'cambios_locales') {
      throw new ErrorWolf(
        'git.cambios_locales',
        'Hay cambios sin guardar en la carpeta: guárdelos (commit) antes de publicar. No se tocó nada.',
      );
    }
    if (a.estado === 'demasiados') {
      throw new ErrorWolf('github.demasiados_archivos', 'Hay demasiados archivos para subir.', {
        maximo: MAX_ARCHIVOS_PUBLICAR,
      });
    }

    const candidatos = new Map(a.archivos.map((x) => [x.ruta, x]));
    let elegidos: string[];
    if (a.seleccionable) {
      if (
        !Array.isArray(o.archivos) ||
        o.archivos.some((x) => typeof x !== 'string' || !candidatos.has(x))
      ) {
        throw new ErrorWolf(
          'github.archivo_no_permitido',
          'Uno de los archivos elegidos no se puede subir.',
        );
      }
      elegidos = [...new Set(o.archivos)].sort();
    } else {
      elegidos = a.archivos.map((x) => x.ruta);
    }
    if (elegidos.length === 0)
      throw new ErrorWolf('github.sin_archivos', 'Elija al menos un archivo.');
    const set = new Set(elegidos);
    const bloqueos = a.hallazgos.filter((h) => h.motivo === 'historial' || set.has(h.ruta));
    if (bloqueos.length > 0) {
      throw new ErrorWolf(
        'github.publicar_bloqueado',
        'Hay archivos o datos sensibles: no se subió nada.',
        {
          cantidad: bloqueos.length,
        },
      );
    }

    const gh = this.git.buscar('gh');
    if (!gh)
      throw new ErrorWolf(
        'github.gh_no_instalado',
        'GitHub CLI (gh) no está instalado: instálelo primero.',
      );
    // Con sesión de gh no hace falta nada; con un token guardado, gh lo toma de GH_TOKEN.
    const envGh: Record<string, string> = { ...ENV_GH, ...(o.token ? { GH_TOKEN: o.token } : {}) };
    const login = await this.dueno(gh, envGh);
    const completo = `${login}/${nombre}`;
    const necesitaCommit = !a.tieneCommits;
    if (necesitaCommit) {
      const n = await this.correrGit(raiz, ['config', 'user.name']);
      const e = await this.correrGit(raiz, ['config', 'user.email']);
      if (n.codigo !== 0 || !n.stdout.trim() || e.codigo !== 0 || !e.stdout.trim()) {
        throw new ErrorWolf(
          'github.sin_identidad',
          'Git no sabe quién firma los commits: configure su nombre y correo en git.',
        );
      }
    }
    const previo = await this.existente(gh, completo, envGh);
    if (previo && !previo.vacio) {
      throw new ErrorWolf(
        'github.remoto_no_vacio',
        'Ya existe un repositorio con ese nombre y no está vacío.',
        {
          nombre: completo,
        },
      );
    }

    // ---- Cambios locales: a partir de aquí se escribe en la carpeta ----
    o.alPaso?.('preparar');
    let rama = a.rama;
    if (!a.esRepositorio) {
      const i = await this.correrGit(raiz, ['init', '-q', '--initial-branch=main']);
      if (i.codigo !== 0) throw fallo('preparar');
      rama = 'main';
    }
    if (!RAMA.test(rama) || rama.startsWith('-')) throw fallo('preparar');
    const conIgnore = ignorar !== null && !a.gitignore.existe;
    if (conIgnore) {
      // 'wx': nunca se pisa un .gitignore que apareciera mientras tanto.
      await writeFile(path.join(raiz, '.gitignore'), ignorar, {
        encoding: 'utf8',
        flag: 'wx',
      }).catch(() => {
        throw fallo('preparar');
      });
    }
    if (necesitaCommit) {
      // Lo que ya estuviera preparado y no se eligió sale del índice (el archivo no se toca).
      const indice = await this.correrGit(raiz, ['ls-files', '-z', '--cached']);
      const quitar = indice.stdout
        .split('\0')
        .filter((x) => x && !set.has(x) && x !== '.gitignore');
      if (quitar.length) {
        const q = await this.correrGit(
          raiz,
          ['rm', '--cached', '-q', '--pathspec-from-file=-', '--pathspec-file-nul'],
          { entrada: quitar.join('\0') },
        );
        if (q.codigo !== 0) throw fallo('preparar');
      }
      const lista = [...elegidos, ...(conIgnore || set.has('.gitignore') ? ['.gitignore'] : [])];
      const add = await this.correrGit(
        raiz,
        ['add', '--pathspec-from-file=-', '--pathspec-file-nul'],
        {
          entrada: [...new Set(lista)].join('\0'),
          timeoutMs: 300_000,
        },
      );
      if (add.codigo !== 0) throw fallo('preparar');
      const c = await this.correrGit(raiz, ['commit', '-q', '-m', 'Primer commit'], {
        timeoutMs: 120_000,
      });
      if (c.codigo !== 0) {
        if (/tell me who you are|user\.email|user\.name/i.test(c.stderr)) {
          throw new ErrorWolf(
            'github.sin_identidad',
            'Git no sabe quién firma los commits: configure su nombre y correo en git.',
          );
        }
        throw fallo('preparar');
      }
      // Comprobación final: el commit lleva exactamente lo elegido (y el .gitignore).
      const t = await this.correrGit(raiz, ['ls-tree', '-r', '-z', '--name-only', 'HEAD']);
      const enCommit = new Set(t.stdout.split('\0').filter(Boolean));
      const esperado = new Set(lista);
      const igual = enCommit.size === esperado.size && [...enCommit].every((x) => esperado.has(x));
      if (t.codigo !== 0 || !igual) throw fallo('verificar');
    }

    // ---- GitHub ----
    o.alPaso?.('crear');
    if (!previo) {
      const c = await this.exec(
        gh,
        ['repo', 'create', completo, o.visibilidad === 'publico' ? '--public' : '--private'],
        { timeoutMs: 120_000, env: envGh },
      );
      if (c.codigo !== 0) throw fallo('crear');
    }
    const url = this.urlRemoto(login, nombre);
    if (/:\/\/[^/]*@/.test(url)) throw fallo('crear');
    const rem = await this.correrGit(raiz, ['remote', 'add', 'origin', url]);
    if (rem.codigo !== 0) throw fallo('crear');

    o.alPaso?.('subir');
    const env = this.entornoPush(gh, url, o.token);
    // Push normal de la rama actual: sin --force, sin --all ni --tags.
    const p = await this.correrGit(
      raiz,
      ['push', '--set-upstream', 'origin', `refs/heads/${rama}:refs/heads/${rama}`],
      { env, timeoutMs: 30 * 60_000 },
    );
    if (p.codigo !== 0) throw fallo('subir');
    return {
      url: `https://github.com/${completo}`,
      visibilidad: o.visibilidad,
      archivos: elegidos.length,
      rama,
    };
  }

  /**
   * Variables de git para el push: con token, la cabecera por GIT_CONFIG_* (como al clonar); con
   * la sesión de gh, gh como ayudante de credenciales solo para github.com y solo en este proceso
   * (lo mismo que `gh auth setup-git`, sin tocar la configuración del usuario).
   */
  private entornoPush(gh: string, url: string, token?: string): Record<string, string> {
    const env = this.git.entornoGit(token, url);
    if (token || !url.startsWith('https://github.com/')) return env;
    if (gh.includes("'")) return env;
    const n = Number(env.GIT_CONFIG_COUNT ?? '0');
    const ruta = gh.replace(/\\/g, '/');
    env[`GIT_CONFIG_KEY_${n}`] = 'credential.https://github.com.helper';
    env[`GIT_CONFIG_VALUE_${n}`] = '';
    env[`GIT_CONFIG_KEY_${n + 1}`] = 'credential.https://github.com.helper';
    env[`GIT_CONFIG_VALUE_${n + 1}`] = `!'${ruta}' auth git-credential`;
    env.GIT_CONFIG_COUNT = String(n + 2);
    return env;
  }
}
