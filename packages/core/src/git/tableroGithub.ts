/**
 * «GitHub» en Herramientas (17-dic): cómo van los repositorios de la persona y los que sigue, sin
 * abrir github.com. Estrellas, bifurcaciones, ramas, cambios, problemas reportados, propuestas,
 * comentarios, versiones con sus descargas y visitas.
 *
 * Todo sale de una consulta GraphQL de solo lectura por pantalla, con la sesión de `gh`. Lo único
 * que escribe en GitHub es `responder`, y solo con `confirmado === true`. Los textos son de otras
 * personas: se limpian aquí y la ventana los dibuja sin HTML.
 */
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { Ejecutor } from '../plataforma/tipos';
import { escribirAtomico } from '../sitios/urlbase';
import { urlGithubSegura } from './avisosGithub';
import { repoGithubDeRemoto } from './novedadesGithub';
import { textoAjeno } from './textoAjeno';

export interface RepoTablero {
  /** `dueño/nombre`. */
  repo: string;
  propio: boolean;
  privado: boolean;
  descripcion: string;
  lenguaje: string;
  estrellas: number;
  bifurcaciones: number;
  /** Problemas reportados (issues) sin cerrar. */
  problemas: number;
  /** Propuestas de cambio (pull requests) sin cerrar. */
  propuestas: number;
  actualizado: string;
  url: string;
}
export interface RamaGithub {
  nombre: string;
  principal: boolean;
  asunto: string;
  autor: string;
  fecha: string;
}
export interface CambioGithub {
  corto: string;
  asunto: string;
  autor: string;
  fecha: string;
  url: string;
}
export interface ConversacionGithub {
  numero: number;
  tipo: 'problema' | 'propuesta';
  titulo: string;
  autor: string;
  fecha: string;
  estado: 'abierto' | 'cerrado' | 'fusionado';
  comentarios: number;
  etiquetas: string[];
  url: string;
}
export interface VersionGithub {
  nombre: string;
  etiqueta: string;
  fecha: string;
  previa: boolean;
  /** Veces que se bajó algo instalable: sin firmas, huellas ni archivos del actualizador. */
  descargas: number;
  archivos: { nombre: string; descargas: number }[];
  url: string;
}
export interface TraficoGithub {
  visitas: number;
  visitantes: number;
  clones: number;
}
export interface DetalleGithub extends RepoTablero {
  observadores: number;
  ramaPrincipal: string;
  totalRamas: number;
  ramas: RamaGithub[];
  cambios: CambioGithub[];
  conversaciones: ConversacionGithub[];
  versiones: VersionGithub[];
  estrellasRecientes: { usuario: string; fecha: string }[];
  /** Visitas y clones de los últimos 14 días; null si la cuenta no administra el repositorio. */
  trafico: TraficoGithub | null;
  /** Cuándo se consultó (ms). */
  consultado: number;
}
export interface ComentarioGithub {
  autor: string;
  fecha: string;
  texto: string;
  propio: boolean;
}
export interface HiloGithub extends ConversacionGithub {
  texto: string;
  respuestas: ComentarioGithub[];
  /** Comentarios anteriores a los que se muestran. */
  anteriores: number;
  cerradoAComentarios: boolean;
}
export interface TableroGithub {
  usuario: string;
  repos: RepoTablero[];
  /** Los que sigue y GitHub ya no encuentra (borrados, privados o renombrados). */
  perdidos: string[];
}

export interface DepsTableroGithub {
  /** `etc/github-seguidos.json`: solo nombres `dueño/nombre`. */
  archivo: string;
  exec: Ejecutor;
  rutaGh: () => string | null;
  sesion: () => Promise<{ conectado: boolean; usuario: string | null }>;
  ahora?: () => number;
}

export const MAX_REPOS_SEGUIDOS = 20;
export const MAX_RESPUESTA_GITHUB = 20_000;
/** Dos visitas seguidas a la misma pantalla no vuelven a preguntar a GitHub. */
export const CACHE_TABLERO_MS = 60_000;

const ENV_GH = { GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1' };
const USUARIO = /^[A-Za-z0-9-]{1,39}(?:\[bot\])?$/;
const FECHA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/;

const RESUMEN = `nameWithOwner isPrivate description stargazerCount forkCount pushedAt url
 primaryLanguage { name } abiertos: issues(states: OPEN) { totalCount }
 porRevisar: pullRequests(states: OPEN) { totalCount }`;
const CONVERSACION = `number title createdAt state url author { login } comments { totalCount }
 labels(first: 5) { nodes { name } }`;
const COMMIT =
  '... on Commit { abbreviatedOid messageHeadline committedDate url author { name user { login } } }';

type Json = Record<string, unknown>;
const obj = (v: unknown): Json =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {};
const nodos = (v: unknown): Json[] => {
  const n = obj(v)['nodes'];
  return Array.isArray(n) ? n.map(obj) : [];
};
const entero = (v: unknown): number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : 0;
const total = (v: unknown): number => entero(obj(v)['totalCount']);
const fecha = (v: unknown): string => (typeof v === 'string' && FECHA.test(v) ? v : '');
const usuario = (v: unknown): string => {
  const l = obj(v)['login'];
  return typeof l === 'string' && USUARIO.test(l) ? l : '';
};
const url = (v: unknown): string => {
  try {
    return urlGithubSegura(v);
  } catch {
    return '';
  }
};
/** Un comentario completo: varias líneas, sin marcas de dirección ni otros invisibles. */
const parrafos = (v: unknown, max: number): string =>
  typeof v !== 'string'
    ? ''
    : v
        .slice(0, max)
        .split(/\r?\n/)
        .map((l) => {
          const sangria = /^[ \t]*/.exec(l)![0];
          return sangria + textoAjeno(l, max);
        })
        .join('\n')
        .trim();

/**
 * Primeros tramos de github.com que no son una cuenta: `github.com/topics/jobs` es la página de
 * un tema, no el repositorio `jobs` de la cuenta `topics`.
 */
const RUTAS_RESERVADAS = new Set([
  'about',
  'apps',
  'codespaces',
  'collections',
  'contact',
  'customer-stories',
  'enterprise',
  'events',
  'explore',
  'features',
  'issues',
  'login',
  'marketplace',
  'new',
  'notifications',
  'orgs',
  'organizations',
  'pricing',
  'pulls',
  'readme',
  'search',
  'security',
  'settings',
  'signup',
  'site',
  'sponsors',
  'stars',
  'topics',
  'trending',
  'users',
]);
const CUENTA = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;

/** Lo que alguien escribió en «Siga cualquier repositorio», ya entendido. */
export type EntradaGithub =
  | { tipo: 'repo'; repo: string }
  /** `github.com/topics/<tema>`: una página de temas. */
  | { tipo: 'tema'; tema: string }
  /** `github.com/<cuenta>` o `@cuenta`: la página de una persona u organización. */
  | { tipo: 'cuenta'; cuenta: string }
  /** Palabras sueltas («laravel jobs»): se buscan. */
  | { tipo: 'busqueda'; texto: string };

/**
 * Entiende `dueño/nombre` (con espacios alrededor de la barra), las direcciones https de github.com
 * (con o sin `www.`, `.git`, barra final, `/tree/rama`, `/issues/4`, `?tab=…`), `git@github.com:`,
 * `ssh://git@github.com/`, y además temas, cuentas y palabras sueltas. null: no es nada de GitHub.
 */
export function entradaGithub(v: unknown): EntradaGithub | null {
  if (typeof v !== 'string' || v.length > 500) return null;
  const t = v.trim();
  if (!t) return null;
  // Otra forja (gitlab.com, bitbucket.org…): no es de GitHub.
  if (/^(?:[a-z]+:\/\/|git@)/i.test(t) || /^(?:www\.)?[a-z0-9-]+\.[a-z.]+\//i.test(t)) {
    const m =
      /^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/|ssh:\/\/git@github\.com(?::\d+)?\/|git@github\.com:)(.*)$/i.exec(
        t,
      );
    if (!m) return null;
    const tramos = m[1]!.split(/[?#]/)[0]!.split('/').filter(Boolean);
    const [uno, dos] = tramos;
    if (!uno) return null;
    if (uno.toLowerCase() === 'topics') {
      return dos && /^[A-Za-z0-9][A-Za-z0-9-]{0,49}$/.test(dos)
        ? { tipo: 'tema', tema: dos.toLowerCase() }
        : null;
    }
    if (RUTAS_RESERVADAS.has(uno.toLowerCase())) return null;
    if (!dos) return CUENTA.test(uno) ? { tipo: 'cuenta', cuenta: uno } : null;
    const repo = repoGithubDeRemoto(`https://github.com/${uno}/${dos.replace(/\.git$/i, '')}`);
    return repo ? { tipo: 'repo', repo } : null;
  }
  const partes = /^([^/\s]+)\s*\/\s*([^/\s]+?)(?:\.git)?\/?$/.exec(t);
  if (partes) {
    if (RUTAS_RESERVADAS.has(partes[1]!.toLowerCase())) return null;
    const repo = repoGithubDeRemoto(`https://github.com/${partes[1]}/${partes[2]}`);
    return repo ? { tipo: 'repo', repo } : null;
  }
  if (t.includes('/') || t.includes('\\')) return null;
  if (/^@[A-Za-z0-9-]+$/.test(t) && CUENTA.test(t.slice(1))) {
    return { tipo: 'cuenta', cuenta: t.slice(1) };
  }
  const texto = t.replace(/\s+/g, ' ');
  return /^[\p{L}\p{N} ._+#-]{2,80}$/u.test(texto) ? { tipo: 'busqueda', texto } : null;
}

/** `dueño/nombre`, una dirección de github.com o null. */
export function repoGithubDicho(v: unknown): string | null {
  const e = entradaGithub(v);
  return e?.tipo === 'repo' ? e.repo : null;
}

/** Repositorios para elegir cuando lo escrito no era uno (un tema, una cuenta, una búsqueda). */
export interface SugerenciasGithub {
  /** `repo`: lo escrito era un repositorio y existe (se enseña para elegir seguirlo). */
  motivo: 'repo' | 'tema' | 'cuenta' | 'busqueda' | 'no_encontrado' | 'invalido';
  /** El tema, la cuenta, el texto buscado o el repositorio que no se encontró. */
  termino: string;
  repos: RepoTablero[];
}

function exigirRepo(v: unknown): [string, string] {
  const r = repoGithubDicho(v);
  if (!r) throw new ErrorWolf('github.repo_invalido', 'Ese repositorio de GitHub no es válido.');
  return r.split('/') as [string, string];
}
function exigirNumero(v: unknown): number {
  if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 1 || v > 1e9)
    throw new ErrorWolf('github.hilo_invalido', 'La conversación de GitHub no es válida.');
  return v;
}

function resumen(d: Json, quien: string): RepoTablero | null {
  const repo = repoGithubDicho(d['nameWithOwner']);
  if (!repo) return null;
  return {
    repo,
    propio: repo.split('/')[0]!.toLowerCase() === quien.toLowerCase(),
    privado: d['isPrivate'] === true,
    descripcion: textoAjeno(d['description'], 300),
    lenguaje: textoAjeno(obj(d['primaryLanguage'])['name'], 40),
    estrellas: entero(d['stargazerCount']),
    bifurcaciones: entero(d['forkCount']),
    problemas: total(d['abiertos']),
    propuestas: total(d['porRevisar']),
    actualizado: fecha(d['pushedAt']),
    url: url(d['url']) || `https://github.com/${repo}`,
  };
}

/** Una conversación por número (en GitHub problemas y propuestas comparten la numeración). */
function sinRepetir(l: ConversacionGithub[]): ConversacionGithub[] {
  const vistos = new Set<number>();
  return l.filter((x) => x.numero > 0 && !vistos.has(x.numero) && (vistos.add(x.numero), true));
}

function conversacion(d: Json, tipo: ConversacionGithub['tipo']): ConversacionGithub {
  const e = d['state'];
  return {
    numero: entero(d['number']),
    tipo,
    titulo: textoAjeno(d['title'], 250),
    autor: usuario(d['author']),
    fecha: fecha(d['createdAt']),
    estado: e === 'MERGED' ? 'fusionado' : e === 'CLOSED' ? 'cerrado' : 'abierto',
    comentarios: total(d['comments']),
    etiquetas: nodos(d['labels'])
      .map((l) => textoAjeno(l['name'], 40))
      .filter(Boolean),
    url: url(d['url']),
  };
}
/**
 * Archivos que acompañan a una versión pero nadie «descarga» a propósito: firmas, huellas y lo que
 * lee solo el actualizador de las aplicaciones (`latest.yml` se pide en cada búsqueda).
 */
const ACOMPANANTE =
  /(?:\.(?:ya?ml|blockmap|sig|asc|minisig|sigstore|pem|sha\d*|sha\d+sums?|md5|sum|sbom|intoto\.jsonl|(?:spdx|cdx)\.json)|(?:^|[-_.])(?:checksums?|sha\d+sums?|md5sums?)(?:\.txt)?|(?:^|\/)(?:latest|releases)[\w.-]*\.json|^RELEASES)$/i;

/** Suma de descargas sin los acompañantes; si la versión solo trae archivos así, cuentan todos. */
export function descargasReales(
  archivos: readonly { nombre: string; descargas: number }[],
): number {
  const propios = archivos.filter((a) => !ACOMPANANTE.test(a.nombre));
  return (propios.length > 0 ? propios : archivos).reduce((n, a) => n + a.descargas, 0);
}

const autorCommit = (d: Json): string => {
  const a = obj(d['author']);
  return usuario(a['user']) || textoAjeno(a['name'], 60);
};

export class ServicioTableroGithub {
  private readonly cache = new Map<string, { en: number; valor: unknown }>();
  private escritura: Promise<unknown> = Promise.resolve();

  constructor(private readonly d: DepsTableroGithub) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private async gh(): Promise<{ ruta: string; usuario: string }> {
    const ruta = this.d.rutaGh();
    if (!ruta) throw new ErrorWolf('github.gh_no_instalado', 'GitHub CLI no está instalado.');
    const s = await this.d.sesion();
    if (!s.conectado) throw new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
    return { ruta, usuario: s.usuario ?? '' };
  }

  private async guardado<T>(clave: string, forzar: boolean, pedir: () => Promise<T>): Promise<T> {
    const c = this.cache.get(clave);
    if (c && !forzar && this.ahora() - c.en < CACHE_TABLERO_MS) return c.valor as T;
    const valor = await pedir();
    this.cache.set(clave, { en: this.ahora(), valor });
    return valor;
  }

  private fallo(stderr: string): ErrorWolf {
    if (/rate limit|abuse|secondary/i.test(stderr))
      return new ErrorWolf('github.limite', 'GitHub pide esperar un poco antes de seguir.');
    if (/auth login|not logged|no oauth token|HTTP 401|Bad credentials/i.test(stderr))
      return new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
    if (/HTTP 404|Could not resolve to/i.test(stderr))
      return new ErrorWolf('github.repo_no_encontrado', 'GitHub no encuentra ese repositorio.');
    if (/HTTP 403|HTTP 410|locked/i.test(stderr))
      return new ErrorWolf('github.sin_permiso', 'GitHub no permite hacer eso con su cuenta.');
    return new ErrorWolf('github.sin_respuesta', 'GitHub no respondió.');
  }

  /** Consulta de solo lectura. Lo que falte (un repositorio borrado) llega como null en `data`. */
  private async graphql(gh: string, consulta: string, variables: Json): Promise<Json> {
    const r = await this.d.exec(gh, ['api', 'graphql', '--input', '-'], {
      timeoutMs: 45_000,
      env: ENV_GH,
      entrada: JSON.stringify({ query: consulta, variables }),
    });
    let datos: unknown;
    try {
      datos = obj(JSON.parse(r.stdout))['data'];
    } catch {
      datos = null;
    }
    // Con un error parcial `gh` sale con código 1, pero lo que sí encontró viene en `data`.
    if (datos === null || datos === undefined) throw this.fallo(`${r.stderr}\n${r.stdout}`);
    return obj(datos);
  }

  // ---- lista

  private async leerSeguidos(): Promise<string[]> {
    try {
      const v = obj(JSON.parse(await readFile(this.d.archivo, 'utf8')))['repos'];
      if (!Array.isArray(v)) return [];
      return [...new Set(v.map(repoGithubDicho).filter((x): x is string => x !== null))].slice(
        0,
        MAX_REPOS_SEGUIDOS,
      );
    } catch {
      return [];
    }
  }
  private cambiarSeguidos(f: (l: string[]) => string[]): Promise<void> {
    const t = this.escritura.then(async () => {
      const nuevos = f(await this.leerSeguidos());
      await mkdir(path.dirname(this.d.archivo), { recursive: true });
      await escribirAtomico(
        this.d.archivo,
        Buffer.from(`${JSON.stringify({ version: 1, repos: nuevos }, null, 2)}\n`, 'utf8'),
      );
      this.cache.delete('lista');
    });
    this.escritura = t.catch(() => undefined);
    return t;
  }

  /** Los repositorios de la cuenta (los 50 con cambios más recientes) y los que sigue. */
  async lista(forzar = false): Promise<TableroGithub> {
    const gh = await this.gh();
    return this.guardado('lista', forzar, async () => {
      const seguidos = await this.leerSeguidos();
      const variables: Json = {};
      const extra = seguidos
        .map((r, i) => {
          [variables[`o${i}`], variables[`n${i}`]] = r.split('/');
          return `r${i}: repository(owner: $o${i}, name: $n${i}) { ${RESUMEN} }`;
        })
        .join('\n');
      const firma = seguidos.map((_, i) => `$o${i}: String!, $n${i}: String!`).join(', ');
      const d = await this.graphql(
        gh.ruta,
        `query${firma ? `(${firma})` : ''} { viewer { login repositories(first: 50, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) { nodes { ${RESUMEN} } } } ${extra} }`,
        variables,
      );
      const quien = usuario(d['viewer']) || gh.usuario;
      const propios = nodos(obj(d['viewer'])['repositories'])
        .map((x) => resumen(x, quien))
        .filter((x): x is RepoTablero => x !== null);
      const ya = new Set(propios.map((x) => x.repo.toLowerCase()));
      const perdidos: string[] = [];
      const otros: RepoTablero[] = [];
      seguidos.forEach((nombre, i) => {
        const r = resumen(obj(d[`r${i}`]), quien);
        if (!r) perdidos.push(nombre);
        else if (!ya.has(r.repo.toLowerCase())) otros.push(r);
      });
      return { usuario: quien, repos: [...otros, ...propios], perdidos };
    });
  }

  /** Empieza a seguir un repositorio (solo aquí, no en GitHub). Comprueba antes que exista. */
  async seguir(dicho: unknown): Promise<string> {
    const [dueno, nombre] = exigirRepo(dicho);
    const gh = await this.gh();
    const d = await this.graphql(
      gh.ruta,
      `query($o: String!, $n: String!) { repository(owner: $o, name: $n) { ${RESUMEN} } }`,
      { o: dueno, n: nombre },
    );
    const r = resumen(obj(d['repository']), gh.usuario);
    if (!r)
      throw new ErrorWolf('github.repo_no_encontrado', 'GitHub no encuentra ese repositorio.');
    await this.cambiarSeguidos((l) => {
      const sin = l.filter((x) => x.toLowerCase() !== r.repo.toLowerCase());
      if (sin.length >= MAX_REPOS_SEGUIDOS)
        throw new ErrorWolf('github.demasiados_repos', 'Ya sigue el máximo de repositorios.', {
          maximo: MAX_REPOS_SEGUIDOS,
        });
      return [r.repo, ...sin];
    });
    return r.repo;
  }
  /**
   * Para lo que no se pudo seguir: si era un tema, sus repositorios más populares; si era una
   * cuenta, los suyos; si eran palabras, una búsqueda; si era un repositorio que GitHub no
   * encuentra, los de nombre parecido. Solo lectura.
   */
  async sugerencias(dicho: unknown): Promise<SugerenciasGithub> {
    const e = entradaGithub(dicho);
    if (!e) return { motivo: 'invalido', termino: '', repos: [] };
    if (e.tipo === 'repo') {
      // Primero el repositorio tal cual: si existe, es el único resultado.
      const [o, n] = e.repo.split('/') as [string, string];
      const gh = await this.gh();
      const d = await this.graphql(
        gh.ruta,
        `query($o: String!, $n: String!) { repository(owner: $o, name: $n) { ${RESUMEN} } }`,
        { o, n },
      ).catch(() => ({}) as Json);
      const r = resumen(obj(d['repository']), gh.usuario);
      if (r) return { motivo: 'repo', termino: e.repo, repos: [r] };
    }
    const comillas = (x: string): string => x.replace(/["\\]/g, '');
    const [motivo, termino, consulta] =
      e.tipo === 'tema'
        ? (['tema', e.tema, `topic:${comillas(e.tema)} sort:stars`] as const)
        : e.tipo === 'cuenta'
          ? (['cuenta', e.cuenta, `user:${comillas(e.cuenta)} sort:updated`] as const)
          : e.tipo === 'busqueda'
            ? (['busqueda', e.texto, `${comillas(e.texto)} sort:stars`] as const)
            : ([
                'no_encontrado',
                e.repo,
                `${comillas(e.repo.split('/')[1]!)} in:name sort:stars`,
              ] as const);
    const gh = await this.gh();
    const d = await this.graphql(
      gh.ruta,
      `query($q: String!) { search(query: $q, type: REPOSITORY, first: 12) { nodes { ... on Repository { ${RESUMEN} } } } }`,
      { q: consulta },
    );
    const repos = nodos(obj(d['search']))
      .map((n) => resumen(n, gh.usuario))
      .filter((r): r is RepoTablero => r !== null);
    return { motivo, termino, repos };
  }

  async dejarDeSeguir(dicho: unknown): Promise<void> {
    const r = exigirRepo(dicho).join('/').toLowerCase();
    await this.cambiarSeguidos((l) => l.filter((x) => x.toLowerCase() !== r));
  }

  // ---- un repositorio

  async detalle(dicho: unknown, forzar = false): Promise<DetalleGithub> {
    const [dueno, nombre] = exigirRepo(dicho);
    const gh = await this.gh();
    const repo = `${dueno}/${nombre}`;
    return this.guardado(`d:${repo.toLowerCase()}`, forzar, async () => {
      const [d, trafico] = await Promise.all([
        this.graphql(
          gh.ruta,
          `query($o: String!, $n: String!) { repository(owner: $o, name: $n) { ${RESUMEN}
 watchers { totalCount }
 defaultBranchRef { name target { ... on Commit { history(first: 15) { nodes { ${COMMIT} } } } } }
 refs(refPrefix: "refs/heads/", first: 30, orderBy: { field: TAG_COMMIT_DATE, direction: DESC }) { totalCount nodes { name target { ${COMMIT} } } }
 issues(first: 30, orderBy: { field: UPDATED_AT, direction: DESC }) { nodes { ${CONVERSACION} } }
 pullRequests(first: 20, orderBy: { field: UPDATED_AT, direction: DESC }) { nodes { ${CONVERSACION} } }
 problemasAbiertos: issues(first: 50, states: OPEN, orderBy: { field: UPDATED_AT, direction: DESC }) { nodes { ${CONVERSACION} } }
 propuestasAbiertas: pullRequests(first: 50, states: OPEN, orderBy: { field: UPDATED_AT, direction: DESC }) { nodes { ${CONVERSACION} } }
 releases(first: 100, orderBy: { field: CREATED_AT, direction: DESC }) { nodes { name tagName publishedAt isPrerelease isDraft url releaseAssets(first: 30) { nodes { name downloadCount } } } }
 stargazers(first: 12, orderBy: { field: STARRED_AT, direction: DESC }) { edges { starredAt node { login } } } } }`,
          { o: dueno, n: nombre },
        ),
        this.trafico(gh.ruta, repo),
      ]);
      const r = obj(d['repository']);
      const base = resumen(r, gh.usuario);
      if (!base)
        throw new ErrorWolf('github.repo_no_encontrado', 'GitHub no encuentra ese repositorio.');
      const principal = obj(r['defaultBranchRef']);
      const ramaPrincipal = textoAjeno(principal['name'], 200);
      const estrellas = obj(r['stargazers'])['edges'];
      return {
        ...base,
        observadores: total(r['watchers']),
        ramaPrincipal,
        totalRamas: total(r['refs']),
        ramas: nodos(r['refs'])
          .map((x) => {
            const c = obj(x['target']);
            const n = textoAjeno(x['name'], 200);
            return {
              nombre: n,
              principal: n === ramaPrincipal,
              asunto: textoAjeno(c['messageHeadline'], 200),
              autor: autorCommit(c),
              fecha: fecha(c['committedDate']),
            };
          })
          .sort((a, b) =>
            a.principal !== b.principal ? (a.principal ? -1 : 1) : b.fecha.localeCompare(a.fecha),
          ),
        cambios: nodos(obj(principal['target'])['history']).map((c) => ({
          corto: textoAjeno(c['abbreviatedOid'], 12),
          asunto: textoAjeno(c['messageHeadline'], 200),
          autor: autorCommit(c),
          fecha: fecha(c['committedDate']),
          url: url(c['url']),
        })),
        // Las abiertas van aparte: la cifra «Problemas» lleva al filtro de abiertas, y entre las
        // últimas actualizadas podían no estar (todas cerradas hace poco).
        conversaciones: sinRepetir([
          ...nodos(r['problemasAbiertos']).map((x) => conversacion(x, 'problema')),
          ...nodos(r['issues']).map((x) => conversacion(x, 'problema')),
          ...nodos(r['propuestasAbiertas']).map((x) => conversacion(x, 'propuesta')),
          ...nodos(r['pullRequests']).map((x) => conversacion(x, 'propuesta')),
        ]),
        versiones: nodos(r['releases'])
          .filter((x) => x['isDraft'] !== true)
          .map((x) => {
            const archivos = nodos(x['releaseAssets']).map((a) => ({
              nombre: textoAjeno(a['name'], 200),
              descargas: entero(a['downloadCount']),
            }));
            const etiqueta = textoAjeno(x['tagName'], 100);
            return {
              nombre: textoAjeno(x['name'], 200) || etiqueta,
              etiqueta,
              fecha: fecha(x['publishedAt']),
              previa: x['isPrerelease'] === true,
              descargas: descargasReales(archivos),
              archivos,
              url: url(x['url']),
            };
          }),
        estrellasRecientes: (Array.isArray(estrellas) ? estrellas.map(obj) : [])
          .map((e) => ({ usuario: usuario(e['node']), fecha: fecha(e['starredAt']) }))
          .filter((e) => e.usuario !== ''),
        trafico,
        consultado: this.ahora(),
      };
    });
  }

  /** Visitas y clones: GitHub solo los da a quien administra el repositorio. */
  private async trafico(gh: string, repo: string): Promise<TraficoGithub | null> {
    const pedir = async (que: string): Promise<Json | null> => {
      try {
        const r = await this.d.exec(
          gh,
          ['api', '--method', 'GET', `repos/${repo}/traffic/${que}`],
          { timeoutMs: 20_000, env: ENV_GH },
        );
        return r.codigo === 0 ? obj(JSON.parse(r.stdout)) : null;
      } catch {
        return null;
      }
    };
    const [v, c] = await Promise.all([pedir('views'), pedir('clones')]);
    if (!v && !c) return null;
    return {
      visitas: entero(v?.['count']),
      visitantes: entero(v?.['uniques']),
      clones: entero(c?.['count']),
    };
  }

  // ---- una conversación

  async hilo(dicho: unknown, num: unknown): Promise<HiloGithub> {
    const [dueno, nombre] = exigirRepo(dicho);
    const numero = exigirNumero(num);
    const gh = await this.gh();
    const cuerpo = `${CONVERSACION.replace('comments { totalCount }', 'comments(last: 50) { totalCount nodes { body createdAt author { login } } }')} body locked`;
    const d = await this.graphql(
      gh.ruta,
      `query($o: String!, $n: String!, $i: Int!) { repository(owner: $o, name: $n) { issueOrPullRequest(number: $i) { __typename ... on Issue { ${cuerpo} } ... on PullRequest { ${cuerpo.replace('state', 'estadoPr: state')} } } } }`,
      { o: dueno, n: nombre, i: numero },
    );
    const x = obj(obj(d['repository'])['issueOrPullRequest']);
    if (entero(x['number']) !== numero)
      throw new ErrorWolf('github.hilo_invalido', 'La conversación de GitHub no es válida.');
    const pr = x['__typename'] === 'PullRequest';
    const respuestas = nodos(x['comments']).map((c) => {
      const autor = usuario(c['author']);
      return {
        autor,
        fecha: fecha(c['createdAt']),
        texto: parrafos(c['body'], 20_000),
        propio: autor !== '' && autor === gh.usuario,
      };
    });
    const base = conversacion(
      pr ? { ...x, state: x['estadoPr'] } : x,
      pr ? 'propuesta' : 'problema',
    );
    return {
      ...base,
      texto: parrafos(x['body'], 60_000),
      respuestas,
      anteriores: Math.max(0, base.comentarios - respuestas.length),
      cerradoAComentarios: x['locked'] === true,
    };
  }

  /** Publica un comentario con la cuenta de la persona. Solo si acaba de confirmarlo. */
  async responder(
    dicho: unknown,
    num: unknown,
    texto: unknown,
    confirmado: unknown,
  ): Promise<HiloGithub> {
    const repo = exigirRepo(dicho).join('/');
    const numero = exigirNumero(num);
    if (typeof texto !== 'string' || texto.trim() === '' || texto.length > MAX_RESPUESTA_GITHUB)
      throw new ErrorWolf('github.respuesta_invalida', 'Escriba la respuesta antes de publicarla.');
    if (confirmado !== true)
      throw new ErrorWolf(
        'github.confirmar_respuesta',
        'Confirme que quiere publicar la respuesta.',
      );
    const gh = await this.gh();
    const r = await this.d.exec(
      gh.ruta,
      ['api', '--method', 'POST', `repos/${repo}/issues/${numero}/comments`, '--input', '-'],
      { timeoutMs: 45_000, env: ENV_GH, entrada: JSON.stringify({ body: texto.trim() }) },
    );
    if (r.codigo !== 0) throw this.fallo(r.stderr);
    this.cache.delete(`d:${repo.toLowerCase()}`);
    return this.hilo(repo, numero);
  }
}
