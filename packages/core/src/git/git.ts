import { existsSync } from 'node:fs';
import { ErrorWolf } from '../errores';
import { lstat, mkdir, open, readdir, rm, stat } from 'node:fs/promises';
import { devNull } from 'node:os';
import path from 'node:path';
import {
  diffDeArchivoNuevo,
  esHash,
  FORMATO_LOG,
  interpretarLog,
  interpretarRamas,
  interpretarRamasRemotas,
  interpretarStatusZ,
  MAX_ARCHIVO_DIFF,
  MAX_COMMITS_GRAFO,
  MAX_DIFF,
  MAX_ENTRANTES,
  pareceBinario,
  type CambiosRepositorio,
  type CommitResumen,
  type DiffArchivo,
  type GrafoRepositorio,
  type PreviaTraer,
  type ZonaCambio,
} from './lectura';
import { nombreDeRuta } from '../rutas/nombreDeRuta';
import { lanzadorPorDefecto, MENSAJE_CANCELADO } from '../plataforma/lanzar';
import type { Ejecutor, Lanzador } from '../plataforma/tipos';
import { ejecutorPorDefecto } from '../plataforma/win';
import { enmascararSecretos } from '../patronesSecretos';
import { sanear } from '../proyectos/recetas';
import { buscarEjecutableEnPath } from '../plataforma/buscar';
import { carpetaGitUsuario } from '../plataforma/winget';

/** Lo preparado para el próximo commit, listo para describir con una IA. */
export interface DiffPreparado {
  /** Diff (sin archivos sensibles ni binarios, secretos enmascarados, acotado). */
  diff: string;
  /** Archivos preparados que no se incluyeron (sensibles o binarios). */
  omitidos: string[];
  /** Se cortó al llegar al máximo. */
  truncado: boolean;
}

/** Máximo de caracteres del diff que se manda a un proveedor de IA. */
export const MAX_DIFF_PREPARADO = 20_000;
/** Largo máximo de un mensaje de commit. */
export const MAX_MENSAJE_COMMIT = 10_000;

/** Archivos que suelen guardar credenciales, por nombre exacto (en minúsculas). */
const NOMBRES_SENSIBLES = new Set([
  '.npmrc',
  '.pypirc',
  '.netrc',
  'credentials.json',
  // Composer (tokens de GitHub/GitLab/Packagist) y otras herramientas.
  'auth.json',
  '.git-credentials',
  '.htpasswd',
  'wp-config.php',
  'kubeconfig',
  '.dockercfg',
  '.pgpass',
  '.my.cnf',
  '.s3cfg',
  // Azure Functions: cadenas de conexión locales.
  'local.settings.json',
  'credentials.yml.enc',
]);

/** Archivos sensibles por su ruta (terminada en estas carpetas y nombre). */
const RUTAS_SENSIBLES = [
  'config/database.yml',
  '.kube/config',
  '.docker/config.json',
  '.aws/credentials',
  '.aws/config',
];

/**
 * Archivos que nunca salen hacia un proveedor de IA: `.env*`, claves y certificados, llaves SSH
 * y almacenes de claves, y archivos de credenciales de herramientas comunes.
 */
export function archivoSensible(ruta: string): boolean {
  // Git da rutas con `/`, pero una ruta de Windows (`\`) también tiene que clasificarse igual.
  const minus = ruta.toLowerCase().replace(/\\/g, '/');
  const nombre = nombreDeRuta(minus);
  return (
    nombre.startsWith('.env') ||
    /\.(?:pem|key|p12|pfx|jks|keystore|crt|cer|der|kdbx|asc|gpg)$/.test(nombre) ||
    /^id_(?:rsa|dsa|ecdsa|ed25519)(?:\.pub)?$/.test(nombre) ||
    // Terraform: variables y estado guardan contraseñas y claves en claro.
    /\.(?:tfvars|tfvars\.json|tfstate|tfstate\.backup)$/.test(nombre) ||
    // secrets.yml, secrets.json, secrets.env… (Rails, Kubernetes, frameworks varios).
    /^secrets\./.test(nombre) ||
    NOMBRES_SENSIBLES.has(nombre) ||
    RUTAS_SENSIBLES.some((r) => minus === r || minus.endsWith(`/${r}`))
  );
}

export const MENSAJE_CAMBIOS_LOCALES =
  'Hay cambios sin guardar en la carpeta: guárdelos (commit) o descártelos antes de traer cambios. No se tocó nada.';
export const MENSAJE_DIVERGENCIA =
  'La rama divergió del remoto (hay commits locales y remotos distintos): resuélvalo a mano. No se tocó nada.';
export const MENSAJE_SIN_UPSTREAM =
  'La rama actual no sigue a ninguna rama remota: no hay de dónde traer cambios.';
export const MENSAJE_TOKEN_INVALIDO = 'El token de GitHub no es válido';

/** Rutas donde suelen quedar git y gh en Windows aunque no estén en el PATH. */
export const RUTAS_CONOCIDAS = {
  git: ['C:\\Program Files\\Git\\cmd'],
  gh: ['C:\\Program Files\\GitHub CLI'],
} as const;

/**
 * Rutas conocidas más la instalación de USUARIO de Git for Windows (la que hace WolfCore Dev con
 * `winget --scope user`): `%LOCALAPPDATA%\Programs\Git\cmd`.
 */
export function rutasConocidas(nombre: 'git' | 'gh', entorno: NodeJS.ProcessEnv): string[] {
  const extras: string[] = [...RUTAS_CONOCIDAS[nombre]];
  const usuario = nombre === 'git' ? carpetaGitUsuario(entorno) : null;
  if (usuario) extras.push(usuario);
  return extras;
}

/** Clave de configuración por URL: la cabecera solo se aplica a https://github.com/… */
const CLAVE_CABECERA = 'http.https://github.com/.extraHeader';

const OWNER_NAME = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/;
const SCP_GIT = /^git@[A-Za-z0-9.-]+:[A-Za-z0-9._~/-]+$/;
/** Tokens de GitHub (clásicos, finos y de gh): sin espacios ni caracteres de control. */
const TOKEN_VALIDO = /^[A-Za-z0-9_.-]{1,512}$/;

export interface DisponibilidadGit {
  git: string | null;
  gh: string | null;
  ghSesion: boolean;
  usuario?: string;
}

export interface EstadoGit {
  /** Rama actual; null con el HEAD suelto. */
  rama: string | null;
  cambiosLocales: number;
  adelante: number;
  atras: number;
  /** URL de origin sin credenciales; null si no hay remoto. */
  remoto: string | null;
}

export interface CambiosTraidos {
  composerLock: boolean;
  packageLock: boolean;
  migraciones: string[];
  requirements: boolean;
}

export interface ResultadoTraer {
  actualizado: boolean;
  cambios: CambiosTraidos;
}

export interface OpcionesClonar {
  /** Token de GitHub: viaja por variables de entorno, nunca en la URL ni en los argumentos. */
  token?: string;
  /** Cada línea de progreso, ya saneada (sin tokens). */
  alProgreso?: (linea: string) => void;
  senal?: AbortSignal;
}

export interface DepsGit {
  exec?: Ejecutor;
  lanzar?: Lanzador;
  entorno?: NodeJS.ProcessEnv;
  existe?: (ruta: string) => boolean;
  /** Plazo máximo de un clon (30 min por defecto); al vencer se corta como una cancelación. */
  plazoClonMs?: number;
  /**
   * ¿La carpeta es de un proyecto en el que la persona confía? En uno de confianza git obedece su
   * propia configuración (hooks, filtros como git-lfs…), como en una terminal. En los demás corre
   * sin hooks y solo si la configuración del repositorio no nombra programas (`argsSeguros`).
   * Sin esta dependencia (pruebas, usos sin proyectos) toda carpeta cuenta como de confianza.
   */
  confianza?: (carpeta: string) => boolean | Promise<boolean>;
}

/**
 * Claves de `.git/config` que puede traer el repositorio de un proyecto que no es de confianza.
 * Es una lista de claves EXACTAS (no de secciones): ninguna nombra un programa, una ruta de
 * configuración ni una inclusión. `core.hookspath` y `core.fsmonitor` se admiten porque en ese modo
 * siempre se pisan desde la línea de órdenes. Lo que no está aquí hace que git no se ejecute.
 */
const lista = (seccion: string, claves: string): string => `${seccion}\\.(?:${claves})`;
const CONFIG_INOFENSIVA = new RegExp(
  '^(?:' +
    [
      lista(
        'core',
        'repositoryformatversion|filemode|bare|logallrefupdates|symlinks|ignorecase|autocrlf|eol|safecrlf|precomposeunicode|longpaths|quotepath|protectntfs|protecthfs|hookspath|fsmonitor|untrackedcache|splitindex|commitgraph|multipackindex|sparsecheckout|sparsecheckoutcone|compression|preloadindex|fscache|abbrev|bigfilethreshold|checkstat|trustctime|whitespace',
      ),
      // `gh-resolved` y `gh-merge-base` las escribe la CLI de GitHub (gh); son un texto o una
      // referencia, no nombran ningún programa, así que no deben bloquear git.
      'remote\\..+\\.(?:url|fetch|push|tagopt|prune|promisor|partialclonefilter|skipdefaultupdate|mirror|lfsurl|gh-resolved)',
      'branch\\..+\\.(?:remote|merge|rebase|pushremote|description|vscode-merge-base|github-pr-owner-number|gh-merge-base)',
      lista('user', 'name|email'),
      lista('extensions', 'objectformat|partialclone'),
      'submodule\\..+\\.(?:url|active)',
      lista('submodule', 'active|fetchjobs'),
      lista('pull', 'rebase|ff'),
      lista('push', 'default|autosetupremote|followtags|usebitmaps|negotiate'),
      lista(
        'fetch',
        'prune|prunetags|fsckobjects|parallel|output|negotiationalgorithm|writecommitgraph|showforcedupdates|unpacklimit',
      ),
      lista(
        'rebase',
        'autostash|autosquash|updaterefs|stat|backend|forkpoint|missingcommitscheck|rebasemerges',
      ),
      lista('init', 'defaultbranch'),
      // Colores y avisos: todas sus claves son un color o un sí/no.
      'color\\.[a-z]+(?:\\.[a-z]+)?',
      'advice\\.[a-z0-9]+',
      lista(
        'gc',
        'auto|autopacklimit|autodetach|aggressivewindow|aggressivedepth|pruneexpire|worktreepruneexpire|reflogexpire|reflogexpireunreachable|rerereresolved|rerereunresolved|writecommitgraph|packrefs|bigpackthreshold|cruftpacks|maxcruftsize|logexpiry',
      ),
      lista(
        'pack',
        'packsizelimit|threads|window|windowmemory|depth|compression|deltacachesize|deltacachelimit|usebitmaps|writebitmaps|writebitmaphashcache|usesparse|allowpackreuse|indexversion|writereverseindex',
      ),
      lista('index', 'version|threads|sparse|skiphash|recordendofindexentries|recordoffsettable'),
      lista('feature', 'manyfiles|experimental'),
      lista(
        'status',
        'short|branch|showuntrackedfiles|relativepaths|showstash|renames|renamelimit|aheadbehind|displaycommentprefix',
      ),
      lista('column', 'ui|branch|status|tag|clean'),
      lista('gui', 'wmstate|geometry|encoding'),
      // De la extensión git-flow: git no las lee.
      'gitflow\\.(?:branch|prefix)\\.[a-z]+',
      lista('maintenance', 'auto|strategy|autodetach'),
      lista(
        'log',
        'date|decorate|abbrevcommit|follow|showroot|mailmap|excludedecoration|initialdecorationset|graphcolors',
      ),
      lista('tag', 'sort'),
      lista('branch', 'autosetupmerge|autosetuprebase|sort'),
      lista(
        'merge',
        'ff|conflictstyle|renames|renamelimit|stat|log|autostash|defaulttoupstream|verbosity|directoryrenames',
      ),
      lista(
        'diff',
        'renames|renamelimit|algorithm|colormoved|colormovedws|mnemonicprefix|noprefix|context|interhunkcontext|statgraphwidth|statnamewidth|wserrorhighlight|indentheuristic|autorefreshindex|suppressblankempty|relative|ignoresubmodules|wordregex|dirstat',
      ),
      // git-lfs: a dónde pide los archivos y cómo; nunca agentes de transferencia ni extensiones.
      lista(
        'lfs',
        'url|pushurl|repositoryformatversion|fetchinclude|fetchexclude|fetchrecentrefsdays|fetchrecentcommitsdays|fetchrecentalways|batch|concurrenttransfers|allowincompletepush|skipdownloaderrors|tustransfers|locksverify|activitytimeout|dialtimeout|tlstimeout|keepalive|transfer\\.maxretries|transfer\\.maxretrydelay|transfer\\.maxverifies',
      ),
      'lfs\\.https://.+\\.(?:access|locksverify)',
    ].join('|') +
    ')$',
);

/** Una dirección de red de las que git usa sin ejecutar nada: https, http, ssh o `usuario@host:`. */
const DIRECCION_REMOTA = /^(?:https?:\/\/|ssh:\/\/|[A-Za-z0-9._-]+@[A-Za-z0-9.-]+:)[^\s]*$/;

/** Órdenes que comparan el árbol de trabajo: en modo estricto nunca entran en los submódulos. */
const COMPARAN_ARBOL = new Set(['status', 'diff', 'diff-files', 'diff-index']);
/** Órdenes que muestran cambios: en modo estricto, sin programas de comparación ni de conversión. */
const MUESTRAN_CAMBIOS = new Set(['diff', 'log', 'show']);
/**
 * Órdenes que no tocan el árbol de trabajo ni el de un submódulo. Cualquier otra, en un proyecto
 * que no es de confianza y tiene submódulos, no se ejecuta.
 */
const NO_TOCAN_ARBOL = new Set([
  ...COMPARAN_ARBOL,
  'log',
  'show',
  'rev-parse',
  'rev-list',
  'remote',
  'branch',
  'for-each-ref',
  'symbolic-ref',
  'ls-files',
  'ls-remote',
  'cat-file',
  'merge-base',
  'config',
  'fetch',
  'push',
  'init',
  'tag',
  'check-ignore',
  'ls-tree',
]);

/** Primera clave de `git config --local --list -z` que no es inofensiva, o null. */
export function claveConfigNoConfiable(salida: string): string | null {
  /** Remotos con dirección, y los que se nombran con la clave que lo hace. */
  const conDireccion = new Set<string>(['.']);
  const nombrados: [nombre: string, clave: string][] = [];
  for (const entrada of salida.split('\0')) {
    if (!entrada) continue;
    const corte = entrada.indexOf('\n');
    const clave = corte === -1 ? entrada : entrada.slice(0, corte);
    const valor = corte === -1 ? '' : entrada.slice(corte + 1);
    // Sección y variable en minúsculas; la subsección (el nombre del remoto) como venga.
    const partes = clave.split('.');
    const normal =
      partes.length < 2
        ? clave.toLowerCase()
        : [partes[0]!.toLowerCase(), ...partes.slice(1, -1), partes.at(-1)!.toLowerCase()].join(
            '.',
          );
    if (!CONFIG_INOFENSIVA.test(normal)) return clave;
    // Una dirección solo puede ser de red: ni otro transporte (`x::…`), ni una ruta de este equipo
    // o de otro de la red local, ni algo que parezca una opción.
    if (
      /^(?:remote\..+\.(?:url|lfsurl)|submodule\..+\.url|lfs\.(?:url|pushurl))$/.test(normal) &&
      (valor.includes('::') || !DIRECCION_REMOTA.test(valor))
    ) {
      return clave;
    }
    // El remoto de una rama es el nombre de uno de los de arriba (o «.»), o una dirección de red.
    if (
      /^branch\..+\.(?:remote|pushremote)$/.test(normal) &&
      !/^(?:\.|[A-Za-z0-9_][\w.-]*)$/.test(valor) &&
      (valor.includes('::') || !DIRECCION_REMOTA.test(valor))
    ) {
      return clave;
    }
    // git-lfs solo con usuario y clave: ningún otro modo de identificarse ante ese servidor.
    if (/^lfs\..+\.access$/.test(normal) && !/^(?:basic|none)$/i.test(valor)) return clave;
    const remoto = /^remote\.(.+)\.([a-z]+)$/s.exec(normal);
    if (remoto?.[2] === 'url') conDireccion.add(remoto[1]!);
    else if (remoto) nombrados.push([remoto[1]!, clave]);
    else if (/^branch\..+\.(?:remote|pushremote)$/.test(normal) && !DIRECCION_REMOTA.test(valor)) {
      nombrados.push([valor, clave]);
    }
  }
  // Un remoto sin dirección sería, para git, la carpeta de ese nombre dentro del proyecto.
  return nombrados.find(([nombre]) => !conDireccion.has(nombre))?.[1] ?? null;
}

/** Lo que siempre se le quita a git: ni monitor de archivos configurable ni el transporte `ext`. */
const ARGS_BASE = ['-c', 'core.fsmonitor=false', '-c', 'protocol.ext.allow=never'] as const;
/**
 * Lo que se añade en un proyecto que no es de confianza: git no entra en los submódulos (su
 * configuración no se revisa) ni lanza por su cuenta tareas de mantenimiento.
 */
const ARGS_SIN_SUBMODULOS = [
  '-c',
  'submodule.recurse=false',
  '-c',
  'fetch.recurseSubmodules=false',
  '-c',
  'push.recurseSubmodules=no',
  '-c',
  'diff.ignoreSubmodules=all',
  '-c',
  'status.submoduleSummary=false',
  '-c',
  'gc.auto=0',
  '-c',
  'maintenance.auto=false',
] as const;
const VIDA_REVISION_MS = 3000;
/** Código con el que git termina cuando se niega a trabajar (`fatal: …`), en cualquier idioma. */
const GIT_SE_NIEGA = 128;

const configNoConfiable = (clave: string): ErrorWolf =>
  new ErrorWolf(
    'git.config_no_confiable',
    `El repositorio trae configuración propia (${clave}) que puede ejecutar programas en este equipo. Si confía en él, use «Confiar en este proyecto» en su ficha.`,
    { clave: clave.slice(0, 80) },
  );

/** Plazo por defecto de un clon. */
export const PLAZO_CLON_MS = 30 * 60_000;

/** ssh sin preguntas: falla en vez de pedir clave; acepta solo hosts nuevos (no cambiados). */
export const SSH_EN_LOTE = 'ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new';

/**
 * Valida la URL de un clon: https:// (sin credenciales), git@host:ruta o owner/name (con gh).
 * Rechaza file://, ext::, http:// y todo lo que empiece con '-' (se leería como opción).
 */
export function validarUrlGit(url: string): { tipo: 'url' | 'gh' } {
  const mala = (): Error => new Error('URL de Git no válida: use https://… o git@…');
  const conControl = [...url].some((c) => c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f);
  if (!url || url.startsWith('-') || /\s/.test(url) || conControl) throw mala();
  if (OWNER_NAME.test(url)) {
    if (url.split('/').some((p) => /^\.+$/.test(p))) throw mala();
    return { tipo: 'gh' };
  }
  if (url.startsWith('git@')) {
    if (!SCP_GIT.test(url) || url.includes('::')) throw mala();
    return { tipo: 'url' };
  }
  if (!url.startsWith('https://')) throw mala();
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw mala();
  }
  if (u.protocol !== 'https:' || !u.hostname) throw mala();
  if (u.username || u.password) {
    throw new ErrorWolf(
      'git.url_con_credenciales',
      'La URL no debe llevar usuario ni clave: use un token por separado',
    );
  }
  return { tipo: 'url' };
}

/** Valida el token antes de ponerlo en una cabecera (evita inyectar cabeceras o filtrarlo). */
export function validarToken(token: string): void {
  if (!TOKEN_VALIDO.test(token)) throw new ErrorWolf('git.token_invalido', MENSAJE_TOKEN_INVALIDO);
}

const basicDe = (token: string): string =>
  Buffer.from(`x-access-token:${token}`).toString('base64');

/** Quita el token (literal y en base64) y demás secretos de un texto antes de mostrarlo. */
export function sinSecretos(texto: string, token?: string): string {
  let t = texto;
  if (token) {
    t = t.split(token).join('***').split(basicDe(token)).join('***');
  }
  return sanear(t);
}

/** URL sin usuario ni clave (para mostrar el remoto). */
export function urlSinCredenciales(url: string): string {
  if (!/^https?:\/\//i.test(url)) return url;
  try {
    const u = new URL(url);
    u.username = '';
    u.password = '';
    return u.toString();
  } catch {
    return sanear(url);
  }
}

const esGithubHttps = (url: string): boolean => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.toLowerCase() === 'github.com';
  } catch {
    return false;
  }
};

/** Últimas líneas útiles (fatal/error/remote) de la salida de git, sin secretos. */
export function resumen(texto: string, token?: string): string {
  const lineas = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const utiles = lineas.filter((l) => /^(fatal|error|remote):/i.test(l));
  return sinSecretos((utiles.length ? utiles : lineas).slice(-3).join(' | '), token);
}

const vacio = (): CambiosTraidos => ({
  composerLock: false,
  packageLock: false,
  migraciones: [],
  requirements: false,
});

/** Clasifica los archivos que cambiaron en un avance (rutas con '/', como las da git). */
export function clasificarCambios(archivos: string[]): CambiosTraidos {
  const c = vacio();
  for (const a of archivos) {
    const base = a.split('/').pop() ?? a;
    if (base === 'composer.lock') c.composerLock = true;
    else if (base === 'package-lock.json') c.packageLock = true;
    else if (/^requirements.*\.txt$/i.test(base)) c.requirements = true;
    if (/(^|\/)(migrations|alembic\/versions)\//i.test(a)) c.migraciones.push(a);
  }
  return c;
}

interface StatusV2 {
  rama: string | null;
  upstream: boolean;
  adelante: number;
  atras: number;
  entradas: number;
}

function interpretarStatus(salida: string): StatusV2 {
  const r: StatusV2 = { rama: null, upstream: false, adelante: 0, atras: 0, entradas: 0 };
  for (const l of salida.split(/\r?\n/)) {
    if (!l) continue;
    if (l.startsWith('# branch.head ')) {
      const h = l.slice('# branch.head '.length).trim();
      r.rama = h === '(detached)' ? null : h;
    } else if (l.startsWith('# branch.upstream ')) r.upstream = true;
    else if (l.startsWith('# branch.ab ')) {
      const m = /\+(\d+) -(\d+)/.exec(l);
      if (m) {
        r.adelante = Number(m[1]);
        r.atras = Number(m[2]);
      }
    } else if (!l.startsWith('#')) r.entradas++;
  }
  return r;
}

export class Git {
  private readonly exec: Ejecutor;
  private readonly lanzar: Lanzador;
  private readonly entorno: NodeJS.ProcessEnv;
  private readonly existe: (ruta: string) => boolean;
  private readonly plazoClonMs: number;
  private readonly confianza: ((carpeta: string) => boolean | Promise<boolean>) | undefined;
  /** Carpetas no confiadas cuya configuración ya se revisó hace un instante. */
  private readonly revisadas = new Map<string, number>();

  constructor(d: DepsGit = {}) {
    this.confianza = d.confianza;
    this.plazoClonMs = d.plazoClonMs ?? PLAZO_CLON_MS;
    this.exec = d.exec ?? ejecutorPorDefecto;
    this.lanzar = d.lanzar ?? lanzadorPorDefecto;
    this.entorno = d.entorno ?? process.env;
    this.existe = d.existe ?? existsSync;
  }

  /**
   * Ruta de git o gh: primero el PATH, luego las rutas conocidas; null si no está. Se busca cada
   * vez (sin caché): un Git recién instalado con winget aparece sin reiniciar la app, aunque el
   * PATH de este proceso sea el de antes.
   */
  buscar(nombre: 'git' | 'gh'): string | null {
    return buscarEjecutableEnPath(nombre, {
      entorno: this.entorno,
      existe: this.existe,
      extras: rutasConocidas(nombre, this.entorno),
    });
  }

  /** `git --version` / `gh --version` con plazo corto; [] si no está o no responde bien. */
  async version(nombre: 'git' | 'gh', plazoMs = 5000): Promise<string[]> {
    const ruta = this.buscar(nombre);
    if (!ruta) return [];
    const r = await this.exec(ruta, ['--version'], {
      timeoutMs: plazoMs,
      env: { GH_NO_UPDATE_NOTIFIER: '1' },
    });
    if (r.codigo !== 0) return [];
    const m = /version (\d+(?:\.\d+)+)/.exec(r.stdout);
    return m?.[1] ? [m[1]] : [];
  }

  /**
   * Ruta completa de git. Sin git instalado no se lanza nada: un nombre a secas lo resolvería el
   * sistema, y lo buscaría también en la carpeta del proyecto.
   */
  private rutaGit(): string {
    const ruta = this.buscar('git');
    if (!ruta) throw new ErrorWolf('git.no_encontrado', 'No se encontró git: instálelo primero');
    return ruta;
  }

  /**
   * Opciones `-c` con las que git corre sobre la carpeta de un proyecto.
   *
   * Siempre: sin monitor de archivos configurable y sin el transporte `ext`. En un proyecto que no
   * es de confianza, además: sin hooks, sin tratar una carpeta suelta como repositorio y solo si
   * `.git/config` trae claves inofensivas; si nombra programas (filtros, controladores de diff,
   * órdenes de ssh, ayudantes de credenciales, inclusiones…) no se ejecuta nada y se pide confiar.
   */
  async argsSeguros(carpeta: string): Promise<string[]> {
    if (!this.confianza || (await this.confianza(carpeta))) return [...ARGS_BASE];
    const estrictos = [
      ...ARGS_BASE,
      '-c',
      `core.hooksPath=${devNull}`,
      '-c',
      'safe.bareRepository=explicit',
      ...ARGS_SIN_SUBMODULOS,
    ];
    const clave = path.resolve(carpeta);
    const ahora = Date.now();
    const vista = this.revisadas.get(clave);
    if (vista !== undefined && ahora - vista < VIDA_REVISION_MS) return estrictos;
    const leer = (args: string[]): Promise<{ codigo: number; stdout: string }> =>
      this.exec(this.rutaGit(), [...estrictos, ...args], {
        cwd: carpeta,
        timeoutMs: 10_000,
        env: this.entornoGit(),
      });
    const r = await leer(['config', '--local', '--no-includes', '--list', '-z']);
    const mala = r.codigo === 0 ? claveConfigNoConfiable(r.stdout) : null;
    if (mala !== null) throw configNoConfiable(mala);
    const comun = await leer(['rev-parse', '--git-common-dir']);
    if (r.codigo !== 0) {
      // Solo hay una razón para seguir sin haber leído la configuración: que git se niegue a
      // trabajar en la carpeta (128: no hay repositorio, no es de este usuario…), porque entonces
      // se negará también a la orden y dirá lo suyo. Una salida demasiado grande, un plazo agotado
      // o cualquier otro fallo es una revisión sin hacer: no se ejecuta nada ni se da por revisada.
      if (r.codigo === GIT_SE_NIEGA && comun.codigo === GIT_SE_NIEGA) return estrictos;
      throw configNoConfiable('config');
    }
    const antiguo = await this.remotosAntiguos(carpeta, comun);
    if (antiguo !== null) throw configNoConfiable(antiguo);
    this.revisadas.set(clave, ahora);
    if (this.revisadas.size > 200) this.revisadas.clear();
    return estrictos;
  }

  /**
   * Carpeta del repositorio con remotos en el formato antiguo (`remotes/` o `branches/`), que git
   * obedece y no salen en `git config`, o null. Ante la duda, la carpeta que no se pudo mirar.
   */
  private async remotosAntiguos(
    carpeta: string,
    comun: { codigo: number; stdout: string },
  ): Promise<string | null> {
    const dir = comun.stdout.replace(/\r?\n$/, '');
    if (comun.codigo !== 0 || dir === '') return 'config';
    for (const nombre of ['remotes', 'branches']) {
      try {
        if ((await readdir(path.resolve(carpeta, dir, nombre))).length > 0) return nombre;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'ENOENT') return nombre;
      }
    }
    return null;
  }

  /** ¿La carpeta es de un proyecto en el que la persona confía? (Sin la dependencia, sí.) */
  async esDeConfianza(carpeta: string): Promise<boolean> {
    return !this.confianza || (await this.confianza(carpeta));
  }

  /**
   * Argumentos completos de una orden de git sobre la carpeta de un proyecto: los de `argsSeguros`
   * y la orden. En un proyecto que no es de confianza la orden se ajusta: comparar el árbol nunca
   * entra en los submódulos, traer no los recorre, mostrar cambios no usa programas de comparación
   * y, si el repositorio tiene submódulos, las órdenes que tocan el árbol no se ejecutan.
   */
  async ordenSegura(carpeta: string, args: readonly string[]): Promise<string[]> {
    const pre = await this.argsSeguros(carpeta);
    if (await this.esDeConfianza(carpeta)) return [...pre, ...args];
    const [orden, ...resto] = args;
    if (orden === undefined || orden.startsWith('-')) return [...pre, ...args];
    const extra: string[] = [];
    if (COMPARAN_ARBOL.has(orden)) extra.push('--ignore-submodules=all');
    if (MUESTRAN_CAMBIOS.has(orden)) extra.push('--no-ext-diff', '--no-textconv');
    if (orden === 'fetch' || orden === 'pull') extra.push('--no-recurse-submodules');
    if (!NO_TOCAN_ARBOL.has(orden) && (await this.tieneSubmodulos(carpeta, pre))) {
      throw new ErrorWolf(
        'git.config_no_confiable',
        'El repositorio tiene submódulos, que traen su propia configuración y pueden ejecutar programas en este equipo. Si confía en él, use «Confiar en este proyecto» en su ficha.',
        { clave: 'submodule' },
      );
    }
    return [...pre, orden, ...extra.filter((x) => !resto.includes(x)), ...resto];
  }

  /**
   * ¿El índice del repositorio tiene submódulos? Ante la duda, sí. Solo lee el índice, y entero:
   * la carpeta del proyecto puede ser una subcarpeta del repositorio.
   */
  private async tieneSubmodulos(carpeta: string, pre: readonly string[]): Promise<boolean> {
    const r = await this.exec(this.rutaGit(), [...pre, 'ls-files', '--stage', '-z', '--', ':/'], {
      cwd: carpeta,
      timeoutMs: 30_000,
      env: this.entornoGit(),
    });
    if (r.codigo !== 0) return !/not a git repository/i.test(r.stderr);
    return /(?:^|\0)160000 /.test(r.stdout);
  }

  /**
   * ¿Git ya sigue `archivo` (por defecto `.env`) en la carpeta? Un `.gitignore` no deja de
   * seguir un archivo versionado: el próximo commit subiría lo que se escriba en él.
   * - false: la carpeta no está en un repositorio (sin `.git` hacia arriba) o git no lo sigue.
   * - true: está en el índice (`git ls-files -z -- <archivo>` lo lista).
   * - null: desconocido (git no está, no responde o falla, p. ej. "dubious ownership").
   * Sin shell: git con sus argumentos y el archivo detrás de `--`.
   */
  async versionado(carpeta: string, archivo = '.env'): Promise<boolean | null> {
    let dir = path.resolve(carpeta);
    for (;;) {
      if (this.existe(path.join(dir, '.git'))) break;
      const padre = path.dirname(dir);
      if (padre === dir) return false;
      dir = padre;
    }
    let r: { codigo: number; stdout: string };
    try {
      r = await this.exec(
        this.rutaGit(),
        [...(await this.argsSeguros(carpeta)), 'ls-files', '-z', '--', archivo],
        { cwd: carpeta, timeoutMs: 10_000, env: this.entornoGit() },
      );
    } catch {
      // Sin git, o con un repositorio en el que no se confía: no se sabe.
      return null;
    }
    if (r.codigo !== 0) return null;
    return r.stdout.split('\0').some((l) => l === archivo);
  }

  async disponible(): Promise<DisponibilidadGit> {
    const git = this.buscar('git');
    const gh = this.buscar('gh');
    if (!gh) return { git, gh, ghSesion: false };
    const r = await this.exec(gh, ['auth', 'status', '--hostname', 'github.com'], {
      timeoutMs: 15_000,
      env: { GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1' },
    }).catch(() => ({ codigo: 1, stdout: '', stderr: '' }));
    const ghSesion = r.codigo === 0;
    const m = /Logged in to \S+ (?:account|as) ([A-Za-z0-9-]+)/.exec(`${r.stdout}\n${r.stderr}`);
    return ghSesion && m ? { git, gh, ghSesion, usuario: m[1] } : { git, gh, ghSesion };
  }

  /**
   * Variables de entorno para git: sin preguntas (ni terminal ni askpass) ni trazas y, con token,
   * la cabecera Authorization por GIT_CONFIG_COUNT/KEY/VALUE (nunca en argumentos, URL ni
   * .git/config). La cabecera va con clave por URL (solo https://github.com/) y, si se da `url`,
   * solo se agrega cuando apunta a github.com. Para ssh (URL git@ o sin URL, como en fetch) se usa
   * ssh en modo lote, salvo que el usuario tenga su propio GIT_SSH_COMMAND o GIT_SSH.
   */
  entornoGit(token?: string, url?: string): Record<string, string> {
    const env: Record<string, string> = {
      GIT_TERMINAL_PROMPT: '0',
      GIT_ASKPASS: '',
      SSH_ASKPASS: '',
      GCM_INTERACTIVE: 'never',
      GIT_TRACE: '0',
      GIT_TRACE_CURL: '0',
      GIT_TRACE_PACKET: '0',
      // GIT_CURL_VERBOSE no se toca: git la activa con solo existir (aun con "0").
      GIT_TRACE_REDACT: '1',
      // Mensajes de git siempre en inglés (no en el idioma del equipo): así la app los
      // clasifica igual en Windows, Linux y Mac. `quotePath` mantiene las rutas en ASCII.
      LC_ALL: 'C',
      LANG: 'C',
      LANGUAGE: 'C',
      LC_MESSAGES: 'C',
    };
    const config: [string, string][] = [['core.askPass', '']];
    if (token && (url === undefined || esGithubHttps(url))) {
      validarToken(token);
      config.push(['credential.helper', '']);
      config.push([CLAVE_CABECERA, `Authorization: Basic ${basicDe(token)}`]);
    }
    env.GIT_CONFIG_COUNT = String(config.length);
    config.forEach(([k, v], i) => {
      env[`GIT_CONFIG_KEY_${i}`] = k;
      env[`GIT_CONFIG_VALUE_${i}`] = v;
    });
    const sshPropio = this.entorno.GIT_SSH_COMMAND || this.entorno.GIT_SSH;
    if (!sshPropio && (url === undefined || url.startsWith('git@'))) {
      env.GIT_SSH_COMMAND = SSH_EN_LOTE;
    }
    return env;
  }

  /**
   * Convierte el stderr de un `fetch` fallido en un error con código estable y mensaje traducible,
   * en vez de dejar salir el texto crudo de git: sin sesión (repo privado), sin red, o un fallo
   * genérico con el detalle ya sin secretos. Los mensajes de git llegan en inglés (LC_ALL=C).
   */
  private falloTraer(stderr: string, token?: string): ErrorWolf {
    if (
      /authentication failed|could not read username|invalid username or password|terminal prompts disabled|repository not found|permission denied|\b403\b|\b401\b/i.test(
        stderr,
      )
    )
      return new ErrorWolf(
        'github.sin_sesion',
        'No hay una sesión de GitHub con permiso para este repositorio.',
      );
    if (
      /could not resolve host|couldn'?t resolve|unable to access|failed to connect|connection (?:timed out|refused|reset)|network is unreachable|temporary failure in name resolution|could not resolve proxy|operation timed out|timed out/i.test(
        stderr,
      )
    )
      return new ErrorWolf(
        'git.traer_sin_red',
        'No se pudieron traer los cambios: parece que no hay conexión.',
      );
    return new ErrorWolf('git.traer_fallo', 'No se pudieron traer los cambios.', {
      detalle: resumen(stderr, token),
    });
  }

  /**
   * Clona `url` en `destino` (que no debe existir o debe estar vacío). `owner/name` se clona con
   * `gh repo clone`. Si falla, borra solo lo que creó el clon.
   */
  async clonar(url: string, destino: string, o: OpcionesClonar = {}): Promise<void> {
    const { tipo } = validarUrlGit(url);
    const absoluto = path.resolve(destino);
    const existia = await this.verificarDestino(absoluto);
    // Carpeta más alta que no existía: es lo que hay que quitar si el clon falla.
    // mkdir devuelve la primera carpeta que creó (undefined si ya existían todas): es lo que hay
    // que quitar si el clon falla.
    const creada = existia
      ? absoluto
      : ((await mkdir(path.dirname(absoluto), { recursive: true })) ?? absoluto);

    const token = o.token;
    let cmd: string;
    let args: string[];
    let env: Record<string, string>;
    if (tipo === 'gh') {
      const gh = this.buscar('gh');
      if (!gh) {
        throw new ErrorWolf(
          'git.gh_no_encontrado',
          'No se encontró gh (GitHub CLI): instálelo o use una URL https://',
        );
      }
      cmd = gh;
      args = ['repo', 'clone', url, absoluto, '--', '--progress'];
      env = { ...this.entornoGit(), GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1' };
      if (token) {
        validarToken(token);
        env.GH_TOKEN = token;
      }
    } else {
      cmd = this.rutaGit();
      args = ['clone', '--progress', '--', url, absoluto];
      env = this.entornoGit(token, url);
    }

    const finales: string[] = [];
    const alLinea = (l: string): void => {
      // El lanzador ya corta en \r (progreso en vivo); por si acaso, se toma el último tramo.
      const tramo = l
        .split('\r')
        .filter((x) => x.trim())
        .pop();
      if (!tramo) return;
      const limpio = sinSecretos(tramo, token);
      finales.push(limpio);
      if (finales.length > 20) finales.shift();
      o.alProgreso?.(limpio);
    };
    // Señal propia: se aborta con la del llamador o al vencer el plazo.
    const control = new AbortController();
    let vencido = false;
    const alAbortar = (): void => control.abort();
    if (o.senal?.aborted) control.abort();
    o.senal?.addEventListener('abort', alAbortar, { once: true });
    const reloj = setTimeout(() => {
      vencido = true;
      control.abort();
    }, this.plazoClonMs);
    const soltar = (): void => {
      clearTimeout(reloj);
      o.senal?.removeEventListener('abort', alAbortar);
    };
    const minutos = Math.max(1, Math.round(this.plazoClonMs / 60_000));
    const mensajePlazo = `El clon superó el plazo de ${minutos} min y se canceló`;
    let codigo: number;
    try {
      ({ codigo } = await this.lanzar(cmd, args, {
        env,
        alLinea,
        senal: control.signal,
        cortarEnRetorno: true,
      }));
    } catch (e) {
      soltar();
      await this.deshacer(existia, absoluto, creada);
      if (vencido) throw new ErrorWolf('git.plazo', mensajePlazo, { minutos });
      if ((e as { code?: unknown }).code === 'ENOENT') {
        throw tipo === 'gh'
          ? new ErrorWolf(
              'git.gh_no_encontrado',
              'No se encontró GitHub CLI (gh): instálelo primero',
            )
          : new ErrorWolf('git.no_encontrado', 'No se encontró git: instálelo primero');
      }
      if (o.senal?.aborted) throw new Error(MENSAJE_CANCELADO);
      throw new Error(
        `No se pudo clonar: ${sinSecretos((e as Error).message ?? String(e), token)}`,
      );
    }
    soltar();
    if (codigo !== 0) {
      await this.deshacer(existia, absoluto, creada);
      if (vencido) throw new ErrorWolf('git.plazo', mensajePlazo, { minutos });
      if (o.senal?.aborted) throw new Error(MENSAJE_CANCELADO);
      const detalle = resumen(finales.join('\n'), token) || `código ${codigo}`;
      const credenciales =
        /could not read Username|Authentication failed|terminal prompts disabled/i;
      throw new Error(
        credenciales.test(detalle)
          ? `No se pudo clonar: GitHub rechazó el acceso (token no válido o sin permiso para el repositorio). ${detalle}`
          : `No se pudo clonar: ${detalle}`,
      );
    }
  }

  /** true si el destino ya existía (vacío); error si existe con contenido o es un archivo. */
  private async verificarDestino(destino: string): Promise<boolean> {
    const s = await stat(destino).catch(() => null);
    if (!s) return false;
    if (!s.isDirectory())
      throw new ErrorWolf('git.destino_es_archivo', `El destino es un archivo: ${destino}`);
    if ((await readdir(destino)).length > 0) {
      throw new ErrorWolf(
        'git.destino_no_vacio',
        `La carpeta de destino no está vacía: ${destino}`,
      );
    }
    return true;
  }

  private async deshacer(existia: boolean, destino: string, creada: string): Promise<void> {
    if (existia) {
      for (const n of await readdir(destino).catch(() => [] as string[])) {
        await rm(path.join(destino, n), { recursive: true, force: true }).catch(() => undefined);
      }
    } else {
      await rm(creada, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  private async git(
    carpeta: string,
    args: string[],
    o: { token?: string; timeoutMs?: number; quotepath?: false } = {},
  ): Promise<{ codigo: number; stdout: string; stderr: string }> {
    // Sin comillas ni escapes en rutas con tildes (para leer la lista de archivos de diff).
    const pre = o.quotepath === false ? ['-c', 'core.quotepath=false'] : [];
    return this.exec(this.rutaGit(), [...pre, ...(await this.ordenSegura(carpeta, args))], {
      cwd: carpeta,
      timeoutMs: o.timeoutMs ?? 30_000,
      env: this.entornoGit(o.token),
    });
  }

  private async status(carpeta: string, conNoSeguidos: boolean): Promise<StatusV2> {
    const r = await this.git(carpeta, [
      'status',
      '--porcelain=v2',
      '--branch',
      `--untracked-files=${conNoSeguidos ? 'normal' : 'no'}`,
    ]);
    if (r.codigo !== 0) {
      if (/not a git repository/i.test(r.stderr)) {
        throw new ErrorWolf(
          'git.no_repositorio',
          `La carpeta no es un repositorio de git: ${carpeta}`,
        );
      }
      throw new Error(`No se pudo leer el estado de git: ${resumen(r.stderr)}`);
    }
    return interpretarStatus(r.stdout);
  }

  /**
   * Nombre del remoto del repositorio: el que sigue la rama actual (`branch.<rama>.remote`) o, si
   * no sigue ninguna, el primero que haya. No se da por hecho que se llame «origin»: un repositorio
   * clonado o configurado a mano puede tener el remoto con otro nombre (upstream, github, …).
   */
  private async nombreRemoto(carpeta: string, rama: string | null): Promise<string | null> {
    const valido = (n: string): boolean => /^[A-Za-z0-9._][A-Za-z0-9._/-]*$/.test(n);
    if (rama) {
      const r = await this.git(carpeta, ['config', '--get', `branch.${rama}.remote`]);
      const nombre = r.codigo === 0 ? r.stdout.trim() : '';
      if (nombre && valido(nombre)) return nombre;
    }
    const lista = await this.git(carpeta, ['remote']);
    if (lista.codigo !== 0) return null;
    const primero =
      lista.stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        .find(Boolean) ?? '';
    return primero && valido(primero) ? primero : null;
  }

  async estado(carpeta: string): Promise<EstadoGit> {
    const s = await this.status(carpeta, true);
    const nombre = await this.nombreRemoto(carpeta, s.rama);
    const r = nombre
      ? await this.git(carpeta, ['remote', 'get-url', nombre])
      : { codigo: 1, stdout: '', stderr: '' };
    const remoto = r.codigo === 0 && r.stdout.trim() ? urlSinCredenciales(r.stdout.trim()) : null;
    return {
      rama: s.rama,
      cambiosLocales: s.entradas,
      adelante: s.adelante,
      atras: s.atras,
      remoto,
    };
  }

  /**
   * `git fetch` y avance rápido (`merge --ff-only @{upstream}`, equivalente a `pull --ff-only`
   * tras el fetch). Con cambios locales en archivos seguidos, sin rama remota o con la rama
   * divergida, avisa sin tocar el árbol. Los archivos sin seguir no bloquean: si el avance los
   * pisara, git se niega sin cambiar nada.
   */
  async traerCambios(
    carpeta: string,
    o: { token?: string; destino?: string } = {},
  ): Promise<ResultadoTraer> {
    if (o.destino !== undefined && !esHash(o.destino)) {
      throw new ErrorWolf('git.destino_invalido', 'El commit de destino no es válido.');
    }
    const antes = await this.status(carpeta, false);
    if (antes.rama === null) {
      throw new ErrorWolf(
        'git.sin_rama',
        'El repositorio está en un commit suelto (sin rama): no se tocó nada.',
      );
    }
    if (!antes.upstream) throw new ErrorWolf('git.sin_upstream', MENSAJE_SIN_UPSTREAM);

    // Con un destino ya revisado (la vista previa hizo el fetch) no se vuelve a traer nada: se
    // avanza exactamente hasta lo que el usuario vio.
    if (o.destino === undefined) {
      const f = await this.git(carpeta, ['fetch', '--prune'], {
        token: o.token,
        timeoutMs: 300_000,
      });
      if (f.codigo !== 0) {
        throw this.falloTraer(f.stderr, o.token);
      }
    }
    const s = await this.status(carpeta, false);
    if (s.entradas > 0 && s.atras > 0 && (await this.pisaCambios(carpeta)))
      throw new ErrorWolf('git.cambios_locales', MENSAJE_CAMBIOS_LOCALES);
    if (s.adelante > 0 && s.atras > 0) throw new ErrorWolf('git.divergencia', MENSAJE_DIVERGENCIA);
    if (s.atras === 0) return { actualizado: false, cambios: vacio() };

    const h = await this.git(carpeta, ['rev-parse', 'HEAD']);
    const previo = h.stdout.trim();
    if (h.codigo !== 0 || !/^[0-9a-f]{4,64}$/i.test(previo)) {
      throw new Error(`No se pudo leer el commit actual: ${resumen(h.stderr)}`);
    }
    let objetivo = '@{upstream}';
    if (o.destino !== undefined) {
      // El destino tiene que ser parte de la rama remota y estar por delante de HEAD.
      const enRemoto = await this.git(carpeta, [
        'merge-base',
        '--is-ancestor',
        o.destino,
        '@{upstream}',
      ]);
      const delante = await this.git(carpeta, ['merge-base', '--is-ancestor', 'HEAD', o.destino]);
      if (enRemoto.codigo !== 0 || delante.codigo !== 0) {
        throw new ErrorWolf('git.destino_invalido', 'El commit de destino no es válido.');
      }
      if (o.destino === previo) return { actualizado: false, cambios: vacio() };
      objetivo = o.destino;
    }
    const m = await this.git(carpeta, ['merge', '--ff-only', objetivo], {
      timeoutMs: 120_000,
    });
    if (m.codigo !== 0) {
      const salida = `${m.stderr}\n${m.stdout}`;
      if (/untracked working tree files would be overwritten/i.test(salida)) {
        throw new ErrorWolf(
          'git.sin_seguir_pisados',
          'Hay archivos sin seguir que el avance sobrescribiría: muévalos o bórrelos antes de traer cambios. No se tocó nada.',
        );
      }
      if (/local changes .* would be overwritten/i.test(salida)) {
        throw new ErrorWolf('git.cambios_locales', MENSAJE_CAMBIOS_LOCALES);
      }
      if (/not possible to fast-forward/i.test(salida)) {
        throw new ErrorWolf('git.divergencia', MENSAJE_DIVERGENCIA);
      }
      throw new Error(`No se pudo avanzar la rama: ${resumen(salida)}`);
    }
    // Equivale a HEAD@{1}..HEAD, sin depender del reflog.
    const d = await this.git(
      carpeta,
      ['diff', '--name-only', '--diff-filter=ACMR', previo, 'HEAD'],
      {
        quotepath: false,
      },
    );
    const archivos = d.codigo === 0 ? d.stdout.split(/\r?\n/).filter(Boolean) : [];
    return { actualizado: true, cambios: clasificarCambios(archivos) };
  }

  /**
   * ¿Lo que llega del remoto toca algún archivo con cambios sin guardar? Si no, el avance rápido no
   * los roza y se puede traer sin guardar antes. Ante la duda, sí.
   */
  private async pisaCambios(carpeta: string): Promise<boolean> {
    const nombres = async (...args: string[]): Promise<string[] | null> => {
      const r = await this.lectura(carpeta, ['diff', '--name-only', '--no-renames', '-z', ...args]);
      return r.codigo === 0 ? r.stdout.split('\0').filter(Boolean) : null;
    };
    const [mios, llegan] = [await nombres('HEAD'), await nombres('HEAD', '@{upstream}')];
    if (!mios || !llegan) return true;
    const tocados = new Set(llegan);
    return mios.some((r) => tocados.has(r));
  }

  // ---- Lectura del repositorio (P5): nada de esto cambia el árbol, el índice ni las ramas ----

  /** git de solo lectura: sin fsmonitor (no se ejecuta nada configurado) y rutas sin escapar. */
  private async lectura(
    carpeta: string,
    args: string[],
    o: { timeoutMs?: number } = {},
  ): Promise<{ codigo: number; stdout: string; stderr: string }> {
    return this.exec(
      this.rutaGit(),
      ['-c', 'core.quotepath=false', ...(await this.ordenSegura(carpeta, args))],
      { cwd: carpeta, timeoutMs: o.timeoutMs ?? 30_000, env: this.entornoGit() },
    );
  }

  private noRepositorio(carpeta: string, stderr: string): Error {
    if (/not a git repository/i.test(stderr)) {
      return new ErrorWolf(
        'git.no_repositorio',
        `La carpeta no es un repositorio de git: ${carpeta}`,
      );
    }
    return new Error(`No se pudo leer el repositorio: ${resumen(stderr)}`);
  }

  /** Remotos configurados (para clasificar las ramas remotas del diagrama). */
  private async remotos(carpeta: string): Promise<string[]> {
    const r = await this.lectura(carpeta, ['remote']);
    if (r.codigo !== 0) return ['origin'];
    const lista = r.stdout
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
    return lista.length ? lista : ['origin'];
  }

  /**
   * Diagrama de ramas: los últimos commits de todas las ramas (locales, remotas y etiquetas, sin
   * el stash), HEAD y lo que sigue cada rama local.
   */
  async grafo(carpeta: string, max = MAX_COMMITS_GRAFO): Promise<GrafoRepositorio> {
    const tope = Math.max(1, Math.min(max, MAX_COMMITS_GRAFO));
    const h = await this.lectura(carpeta, ['rev-parse', '--verify', '--quiet', 'HEAD']);
    if (h.codigo !== 0 && /not a git repository/i.test(h.stderr)) {
      throw this.noRepositorio(carpeta, h.stderr);
    }
    const cabeza = h.codigo === 0 && esHash(h.stdout.trim()) ? h.stdout.trim() : null;
    const ramasR = await this.lectura(carpeta, [
      'for-each-ref',
      '--format=%(refname:short)%1f%(HEAD)%1f%(upstream:short)%1f%(upstream:track,nobracket)',
      'refs/heads',
    ]);
    const ramas = ramasR.codigo === 0 ? interpretarRamas(ramasR.stdout) : [];
    const ramaActual = ramas.find((r) => r.actual)?.nombre ?? null;
    const remotasR = await this.lectura(carpeta, [
      'for-each-ref',
      '--format=%(refname:short)',
      'refs/remotes',
    ]);
    const ramasRemotas =
      remotasR.codigo === 0
        ? interpretarRamasRemotas(
            remotasR.stdout,
            ramas.map((r) => r.nombre),
          )
        : [];
    if (cabeza === null && ramas.length === 0) {
      return { commits: [], ramas, ramasRemotas, cabeza: null, ramaActual: null, truncado: false };
    }
    const remotos = await this.remotos(carpeta);
    const l = await this.lectura(carpeta, [
      'log',
      '--exclude=refs/stash',
      '--all',
      '--topo-order',
      '--no-color',
      '--no-show-signature',
      `--max-count=${tope + 1}`,
      `--format=${FORMATO_LOG}`,
    ]);
    if (l.codigo !== 0) {
      // Sin commits todavía: el diagrama queda vacío.
      if (/does not have any commits|bad default revision|unknown revision/i.test(l.stderr)) {
        return { commits: [], ramas, ramasRemotas, cabeza, ramaActual, truncado: false };
      }
      throw this.noRepositorio(carpeta, l.stderr);
    }
    const commits = interpretarLog(l.stdout, remotos);
    const truncado = commits.length > tope;
    return { commits: commits.slice(0, tope), ramas, ramasRemotas, cabeza, ramaActual, truncado };
  }

  /** Cambios del árbol de trabajo: preparados, sin preparar, sin seguir y en conflicto. */
  async cambios(carpeta: string): Promise<CambiosRepositorio> {
    const r = await this.lectura(carpeta, [
      'status',
      '--porcelain=v2',
      '-z',
      '--branch',
      '--untracked-files=all',
      '--no-renames',
    ]);
    if (r.codigo !== 0) throw this.noRepositorio(carpeta, r.stderr);
    return interpretarStatusZ(r.stdout);
  }

  /**
   * Diff de un archivo de la lista de cambios. La ruta tiene que estar en esa lista (no se lee
   * nada fuera del repositorio); los archivos con credenciales no muestran su contenido y el
   * resto sale con los secretos conocidos enmascarados.
   */
  async diffArchivo(carpeta: string, ruta: string, zona: ZonaCambio): Promise<DiffArchivo> {
    const lista = await this.cambios(carpeta);
    if (!lista.cambios.some((c) => c.ruta === ruta && c.zona === zona)) {
      throw new ErrorWolf('git.ruta_sin_cambios', 'Ese archivo ya no tiene cambios.');
    }
    const base: DiffArchivo = {
      ruta,
      zona,
      diff: '',
      binario: false,
      sensible: false,
      truncado: false,
    };
    if (archivoSensible(ruta)) return { ...base, sensible: true };
    let texto: string;
    if (zona === 'sinSeguir') {
      const raiz = path.resolve(carpeta);
      const absoluta = path.resolve(raiz, ruta);
      const rel = path.relative(raiz, absoluta);
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
        throw new ErrorWolf('git.ruta_sin_cambios', 'Ese archivo ya no tiene cambios.');
      }
      const s = await lstat(absoluta).catch(() => null);
      if (!s || !s.isFile()) return { ...base, binario: true };
      const tam = Math.min(s.size, MAX_ARCHIVO_DIFF);
      const fh = await open(absoluta, 'r');
      let datos: Buffer;
      try {
        datos = Buffer.alloc(tam);
        await fh.read(datos, 0, tam, 0);
      } finally {
        await fh.close();
      }
      if (pareceBinario(datos)) return { ...base, binario: true };
      texto = diffDeArchivoNuevo(ruta, datos.toString('utf8'));
      if (s.size > MAX_ARCHIVO_DIFF) base.truncado = true;
    } else {
      const r = await this.lectura(carpeta, [
        'diff',
        ...(zona === 'preparado' ? ['--cached'] : []),
        '--no-color',
        '--no-ext-diff',
        '--no-textconv',
        '--no-renames',
        '--',
        `:(literal)${ruta}`,
      ]);
      if (r.codigo !== 0) throw this.noRepositorio(carpeta, r.stderr);
      texto = r.stdout;
      if (/^Binary files .* differ$/m.test(texto) && !/^@@/m.test(texto)) {
        return { ...base, binario: true };
      }
    }
    texto = enmascararSecretos(texto);
    if (texto.length > MAX_DIFF) {
      texto = texto.slice(0, MAX_DIFF);
      base.truncado = true;
    }
    return { ...base, diff: texto };
  }

  /**
   * Lo que traería «Actualizar desde el repositorio»: hace `git fetch` (solo descarga, no cambia
   * la rama ni los archivos) y lista los commits entrantes. Nunca avanza la rama.
   */
  async previaTraer(carpeta: string, o: { token?: string } = {}): Promise<PreviaTraer> {
    const antes = await this.status(carpeta, false);
    const vacia = (estado: PreviaTraer['estado']): PreviaTraer => ({
      estado,
      rama: antes.rama,
      upstream: null,
      entrantes: [],
      atras: 0,
      adelante: 0,
      cambiosLocales: antes.entradas,
      destino: null,
    });
    if (antes.rama === null) return vacia('sin_rama');
    if (!antes.upstream) return vacia('sin_upstream');
    const f = await this.git(carpeta, ['fetch', '--prune'], { token: o.token, timeoutMs: 300_000 });
    if (f.codigo !== 0) {
      throw this.falloTraer(f.stderr, o.token);
    }
    const s = await this.status(carpeta, false);
    const u = await this.lectura(carpeta, [
      'rev-parse',
      '--abbrev-ref',
      '--symbolic-full-name',
      '@{upstream}',
    ]);
    const d = await this.lectura(carpeta, ['rev-parse', '--verify', '--quiet', '@{upstream}']);
    const destino = d.codigo === 0 && esHash(d.stdout.trim()) ? d.stdout.trim() : null;
    let entrantes: CommitResumen[] = [];
    if (s.atras > 0) {
      const l = await this.lectura(carpeta, [
        'log',
        '--no-color',
        '--no-show-signature',
        `--max-count=${MAX_ENTRANTES}`,
        `--format=${FORMATO_LOG}`,
        'HEAD..@{upstream}',
      ]);
      if (l.codigo === 0) {
        entrantes = interpretarLog(l.stdout).map((c) => ({
          id: c.id,
          corto: c.corto,
          autor: c.autor,
          fecha: c.fecha,
          asunto: c.asunto,
        }));
      }
    }
    const estado: PreviaTraer['estado'] =
      s.atras === 0
        ? 'al_dia'
        : s.adelante > 0
          ? 'divergida'
          : s.entradas > 0 && (await this.pisaCambios(carpeta))
            ? 'cambios_locales'
            : 'avance';
    return {
      estado,
      rama: s.rama,
      upstream: u.codigo === 0 ? u.stdout.trim() || null : null,
      entrantes,
      atras: s.atras,
      adelante: s.adelante,
      cambiosLocales: s.entradas,
      destino,
    };
  }
  /**
   * Diff de lo preparado (`git diff --cached`) para describirlo: sin archivos sensibles
   * (`archivoSensible`) ni binarios, con los secretos conocidos enmascarados y como mucho
   * `max` caracteres. Solo lee: no cambia el índice ni el árbol.
   */
  async diffPreparado(carpeta: string, max = MAX_DIFF_PREPARADO): Promise<DiffPreparado> {
    const n = await this.git(
      carpeta,
      ['diff', '--cached', '--numstat', '-z', '--no-renames', '--no-ext-diff', '--no-textconv'],
      { quotepath: false },
    );
    if (n.codigo !== 0) {
      if (/not a git repository/i.test(n.stderr)) {
        throw new ErrorWolf(
          'git.no_repositorio',
          `La carpeta no es un repositorio de git: ${carpeta}`,
        );
      }
      throw new Error(`No se pudo leer lo preparado: ${resumen(n.stderr)}`);
    }
    const incluidos: string[] = [];
    const omitidos: string[] = [];
    // Formato -z: "añadidas\tquitadas\truta\0"; un binario tiene "-\t-".
    for (const reg of n.stdout.split('\0').filter(Boolean)) {
      const m = /^(-|\d+)\t(-|\d+)\t(.*)$/s.exec(reg);
      if (!m) continue;
      const ruta = m[3]!;
      if (m[1] === '-' || archivoSensible(ruta)) omitidos.push(ruta);
      else incluidos.push(ruta);
    }
    let diff = '';
    let truncado = false;
    for (const ruta of incluidos) {
      if (diff.length >= max) {
        truncado = true;
        break;
      }
      const r = await this.git(
        carpeta,
        [
          'diff',
          '--cached',
          '--no-color',
          // Ni diff externo ni textconv: un .gitattributes del repositorio podría ejecutar un
          // comando configurado al describir los cambios.
          '--no-ext-diff',
          '--no-textconv',
          '--no-renames',
          '--',
          `:(literal)${ruta}`,
        ],
        { quotepath: false },
      );
      if (r.codigo !== 0) continue;
      diff += r.stdout;
    }
    diff = enmascararSecretos(diff);
    if (diff.length > max) {
      diff = diff.slice(0, max);
      truncado = true;
    }
    return { diff, omitidos, truncado };
  }

  /**
   * "Hacer commit": `git commit -F -` con el mensaje por la entrada estándar, SOLO sobre lo
   * preparado. Nunca hace `add`, `-a` ni `push`; sin nada preparado no hace nada.
   */
  async commitPreparado(carpeta: string, mensaje: string): Promise<void> {
    if (
      typeof mensaje !== 'string' ||
      mensaje.trim() === '' ||
      mensaje.length > MAX_MENSAJE_COMMIT ||
      mensaje.includes('\0')
    ) {
      throw new ErrorWolf(
        'git.mensaje_invalido',
        'El mensaje de commit está vacío o no es válido.',
      );
    }
    const q = await this.git(carpeta, [
      'diff',
      '--cached',
      '--quiet',
      '--no-ext-diff',
      '--no-textconv',
    ]);
    if (q.codigo === 0) {
      throw new ErrorWolf(
        'agentes.sin_cambios_preparados',
        'No hay cambios preparados (git add) para el commit.',
      );
    }
    if (q.codigo !== 1) {
      if (/not a git repository/i.test(q.stderr)) {
        throw new ErrorWolf(
          'git.no_repositorio',
          `La carpeta no es un repositorio de git: ${carpeta}`,
        );
      }
      throw new ErrorWolf('git.commit_fallo', 'No se pudo hacer el commit.', {
        detalle: resumen(q.stderr),
      });
    }
    const r = await this.exec(
      this.rutaGit(),
      // «whitespace» (no «strip») para no borrar las líneas que empiezan por «#»: son parte del
      // mensaje (p. ej. «#12 arregla…»), no comentarios que haya que quitar.
      await this.ordenSegura(carpeta, ['commit', '--file=-', '--cleanup=whitespace']),
      {
        cwd: carpeta,
        timeoutMs: 120_000,
        env: this.entornoGit(),
        entrada: mensaje,
      },
    );
    if (r.codigo !== 0) {
      throw new ErrorWolf('git.commit_fallo', 'No se pudo hacer el commit.', {
        detalle: resumen(`${r.stderr}\n${r.stdout}`),
      });
    }
  }
}
