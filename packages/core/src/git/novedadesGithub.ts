/**
 * Novedades de GitHub del repositorio de un proyecto (P11): issues, pull requests y comentarios
 * nuevos, para el panel «Novedades» del repositorio. Solo lectura: lo único que se guarda es qué
 * se marcó como leído, y se guarda aquí, no en GitHub.
 *
 * Usa la sesión de `gh` que ya está conectada (sin sesión no se consulta nada) y cuida el cupo de
 * la API: como mucho dos consultas por repositorio y vuelta, con `If-None-Match` (una respuesta
 * 304 no gasta cupo), una espera mínima entre consultas y parada hasta `X-RateLimit-Reset` cuando
 * el cupo se acaba. Un solo aviso por tanda de novedades, y nunca dos veces por la misma.
 *
 * `gh`, el reloj y la sesión llegan por parámetro: las pruebas no tocan la red.
 */
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { Ejecutor } from '../plataforma/tipos';
import { escribirAtomico } from '../sitios/urlbase';
import { interpretarRespuestaIncluida, urlGithubSegura } from './avisosGithub';

export type TipoNovedadGithub = 'issue' | 'pr' | 'comentario';

export interface NovedadGithub {
  /** `issue:12`, `pr:7` o `coment:99887766`. */
  id: string;
  tipo: TipoNovedadGithub;
  /** Número del issue o del pull request (en un comentario, el de su conversación). */
  numero: number;
  titulo: string;
  autor: string;
  /** Fecha ISO en que se creó. */
  fecha: string;
  /** Página en github.com (validada con `urlGithubSegura`). */
  url: string;
  leido: boolean;
}

/**
 * - `no_github`: el remoto no es de github.com.
 * - `sin_sesion`: es de GitHub, pero la cuenta no está conectada (no se consulta nada).
 * - `pendiente`: aún no se consultó.
 * - `limite`: GitHub pidió esperar; se muestra lo último que se vio.
 * - `error`: la última consulta falló (sin acceso al repositorio, sin red…).
 */
export type EstadoConsultaGithub =
  'no_github' | 'sin_sesion' | 'pendiente' | 'ok' | 'limite' | 'error';

export interface EstadoNovedadesGithub {
  estado: EstadoConsultaGithub;
  /** `dueño/nombre`, o null si el remoto no es de GitHub. */
  repo: string | null;
  /** Última consulta correcta (ms), o null. */
  ultima: number | null;
  novedades: NovedadGithub[];
  sinLeer: number;
}

export interface AvisoNovedadesGithub {
  sitioId: string;
  nombre: string;
  repo: string;
  /** Novedades sin leer de las que aún no se había avisado. */
  n: number;
}

export interface DepsNovedadesGithub {
  /** `run/novedades-github.json` (sin secretos: títulos, autores y marcas de leído). */
  archivo: string;
  exec: Ejecutor;
  rutaGh: () => string | null;
  sesion: () => Promise<{ conectado: boolean; usuario: string | null }>;
  /** Un aviso por tanda. Si falta, no se avisa (el panel lo muestra igual). */
  publicar?: (a: AvisoNovedadesGithub) => void;
  ahora?: () => number;
}

/** Espera mínima entre dos consultas automáticas del mismo repositorio. */
export const ESPERA_NOVEDADES_MS = 10 * 60_000;
/** Espera mínima cuando lo pide la persona («Actualizar»). */
export const ESPERA_NOVEDADES_MANUAL_MS = 60_000;
/** Novedades que se guardan de cada repositorio. */
export const MAX_NOVEDADES = 60;
/** Con menos cupo que este se deja de consultar hasta que GitHub lo reponga. */
export const CUPO_MINIMO = 50;
const POR_PAGINA = 30;

const ENV_GH = { GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1' };
const PARTE = /^[A-Za-z0-9._-]{1,100}$/;
const ETAG = /^(?:W\/)?"[A-Za-z0-9+/=_.:-]{1,200}"$/;
const ID = /^(?:issue|pr|coment):\d{1,20}$/;
const AUTOR = /^[A-Za-z0-9-]{1,39}(?:\[bot\])?$/;
const FECHA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/;

/**
 * `dueño/nombre` de un remoto de github.com (`https://github.com/o/r.git`, `git@github.com:o/r.git`
 * o `ssh://git@github.com/o/r`); null si el remoto es de otro sitio o no tiene esa forma.
 */
export function repoGithubDeRemoto(url: unknown): string | null {
  if (typeof url !== 'string' || url.length > 500) return null;
  const m =
    /^(?:https:\/\/(?:[^@/\s]+@)?github\.com\/|ssh:\/\/git@github\.com(?::\d+)?\/|git@github\.com:)([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/i.exec(
      url.trim(),
    );
  if (!m) return null;
  const [, dueno, nombre] = m;
  if (!PARTE.test(dueno!) || !PARTE.test(nombre!)) return null;
  if (/^\.+$/.test(dueno!) || /^\.+$/.test(nombre!)) return null;
  return `${dueno}/${nombre}`;
}

export function validarIdNovedad(id: unknown): string {
  if (typeof id !== 'string' || !ID.test(id)) {
    throw new ErrorWolf('github.hilo_invalido', 'La notificación de GitHub no es válida.');
  }
  return id;
}

type Item = Omit<NovedadGithub, 'leido'>;

interface RepoGuardado {
  repo: string;
  ultima: number | null;
  /** Último intento (ms), saliera bien o mal: de él cuenta la espera entre consultas. */
  intento: number | null;
  /** Ya se hizo la primera consulta: lo que había entonces no cuenta como nuevo. */
  base: boolean;
  etagIssues: string | null;
  etagComentarios: string | null;
  /** No consultar antes de este momento (ms): GitHub pidió esperar. */
  esperarHasta: number;
  error: boolean;
  items: Item[];
  /** Ids marcados como leídos. */
  leidos: string[];
  /** Ids de los que ya se avisó. */
  avisados: string[];
}

const limpio = (v: unknown, max: number): string =>
  typeof v === 'string'
    ? v
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f]+/g, ' ')
        .trim()
        .slice(0, max)
    : '';

const autorDe = (v: unknown): string => {
  const login = (v as { login?: unknown } | null)?.login;
  return typeof login === 'string' && AUTOR.test(login) ? login : '';
};

function urlDe(v: unknown): string | null {
  try {
    return urlGithubSegura(v);
  } catch {
    return null;
  }
}

/** Issues y pull requests de `GET /repos/{o}/{r}/issues` (un PR trae `pull_request`). */
export function interpretarIssues(datos: unknown): Item[] {
  if (!Array.isArray(datos)) return [];
  const res: Item[] = [];
  for (const d of datos as Record<string, unknown>[]) {
    const numero = Number(d?.['number']);
    const fecha = typeof d?.['created_at'] === 'string' ? d['created_at'] : '';
    const url = urlDe(d?.['html_url']);
    if (!Number.isSafeInteger(numero) || numero <= 0 || !FECHA.test(fecha) || !url) continue;
    const pr = d['pull_request'] !== undefined && d['pull_request'] !== null;
    res.push({
      id: `${pr ? 'pr' : 'issue'}:${numero}`,
      tipo: pr ? 'pr' : 'issue',
      numero,
      titulo: limpio(d['title'], 160),
      autor: autorDe(d['user']),
      fecha,
      url,
    });
  }
  return res;
}

/** Comentarios de `GET /repos/{o}/{r}/issues/comments` (de issues y de pull requests). */
export function interpretarComentarios(datos: unknown): Item[] {
  if (!Array.isArray(datos)) return [];
  const res: Item[] = [];
  for (const d of datos as Record<string, unknown>[]) {
    const id = Number(d?.['id']);
    const fecha = typeof d?.['created_at'] === 'string' ? d['created_at'] : '';
    const url = urlDe(d?.['html_url']);
    const m = /\/issues\/(\d{1,12})$/.exec(
      typeof d?.['issue_url'] === 'string' ? d['issue_url'] : '',
    );
    if (!Number.isSafeInteger(id) || id <= 0 || !FECHA.test(fecha) || !url || !m) continue;
    res.push({
      id: `coment:${id}`,
      tipo: 'comentario',
      numero: Number(m[1]),
      // El comienzo del comentario hace de título (una línea, sin formato).
      titulo: limpio(d['body'], 160),
      autor: autorDe(d['user']),
      fecha,
      url,
    });
  }
  return res;
}

function itemGuardado(v: unknown): Item | null {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const id = typeof o['id'] === 'string' && ID.test(o['id']) ? o['id'] : '';
  const url = urlDe(o['url']);
  const numero = Number(o['numero']);
  const fecha = typeof o['fecha'] === 'string' && FECHA.test(o['fecha']) ? o['fecha'] : '';
  if (!id || !url || !fecha || !Number.isSafeInteger(numero) || numero <= 0) return null;
  const tipo: TipoNovedadGithub = id.startsWith('pr:')
    ? 'pr'
    : id.startsWith('issue:')
      ? 'issue'
      : 'comentario';
  const autor = typeof o['autor'] === 'string' && AUTOR.test(o['autor']) ? o['autor'] : '';
  return { id, tipo, numero, titulo: limpio(o['titulo'], 160), autor, fecha, url };
}

const ids = (v: unknown): string[] =>
  Array.isArray(v)
    ? v.filter((x): x is string => typeof x === 'string' && ID.test(x)).slice(0, MAX_NOVEDADES * 4)
    : [];

function repoGuardado(v: unknown): RepoGuardado | null {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const repo =
    typeof o['repo'] === 'string' ? repoGithubDeRemoto(`https://github.com/${o['repo']}`) : null;
  if (!repo) return null;
  const num = (x: unknown): number | null =>
    typeof x === 'number' && Number.isFinite(x) ? x : null;
  const etag = (x: unknown): string | null => (typeof x === 'string' && ETAG.test(x) ? x : null);
  return {
    repo,
    ultima: num(o['ultima']),
    intento: num(o['intento']),
    base: o['base'] === true,
    etagIssues: etag(o['etagIssues']),
    etagComentarios: etag(o['etagComentarios']),
    esperarHasta: num(o['esperarHasta']) ?? 0,
    error: o['error'] === true,
    items: (Array.isArray(o['items']) ? o['items'] : [])
      .map(itemGuardado)
      .filter((x): x is Item => x !== null)
      .slice(0, MAX_NOVEDADES),
    leidos: ids(o['leidos']),
    avisados: ids(o['avisados']),
  };
}

interface Consulta {
  /** null = sin cambios (304). */
  datos: unknown[] | null;
  etag: string | null;
}

export class NovedadesGithub {
  private guardado: Record<string, RepoGuardado> | null = null;
  private readonly enCurso = new Map<string, Promise<EstadoNovedadesGithub>>();

  constructor(private readonly d: DepsNovedadesGithub) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private async cargar(): Promise<Record<string, RepoGuardado>> {
    if (this.guardado) return this.guardado;
    const g: Record<string, RepoGuardado> = {};
    try {
      const o = JSON.parse(await readFile(this.d.archivo, 'utf8')) as Record<string, unknown>;
      const repos = o['repos'];
      if (repos !== null && typeof repos === 'object' && !Array.isArray(repos)) {
        for (const [k, v] of Object.entries(repos).slice(0, 200)) {
          const r = k.length <= 128 ? repoGuardado(v) : null;
          if (r) g[k] = r;
        }
      }
    } catch {
      // Sin archivo o ilegible: se empieza de cero (la primera consulta vuelve a ser la base).
    }
    return (this.guardado = g);
  }

  private async guardar(): Promise<void> {
    if (!this.guardado) return;
    await mkdir(path.dirname(this.d.archivo), { recursive: true });
    await escribirAtomico(
      this.d.archivo,
      Buffer.from(`${JSON.stringify({ repos: this.guardado })}\n`, 'utf8'),
    );
  }

  private vista(r: RepoGuardado, estado: EstadoConsultaGithub): EstadoNovedadesGithub {
    const leidos = new Set(r.leidos);
    const novedades = r.items.map((i) => ({ ...i, leido: leidos.has(i.id) }));
    return {
      estado,
      repo: r.repo,
      ultima: r.ultima,
      novedades,
      sinLeer: novedades.filter((n) => !n.leido).length,
    };
  }

  private estadoDe(r: RepoGuardado): EstadoConsultaGithub {
    if (r.esperarHasta > this.ahora()) return 'limite';
    if (r.error) return 'error';
    return r.ultima === null ? 'pendiente' : 'ok';
  }

  private static vacio(estado: EstadoConsultaGithub, repo: string | null): EstadoNovedadesGithub {
    return { estado, repo, ultima: null, novedades: [], sinLeer: 0 };
  }

  /** Lo último que se vio, sin consultar a GitHub. */
  async estado(sitioId: string, remoto: string | null): Promise<EstadoNovedadesGithub> {
    const repo = repoGithubDeRemoto(remoto);
    if (!repo) return NovedadesGithub.vacio('no_github', null);
    const r = (await this.cargar())[sitioId];
    if (!r || r.repo !== repo) return NovedadesGithub.vacio('pendiente', repo);
    return this.vista(r, this.estadoDe(r));
  }

  /**
   * Consulta las novedades del repositorio del proyecto si ya toca (o `forzar`, con una espera
   * más corta) y devuelve lo que hay. Nunca lanza: un fallo queda como estado.
   */
  consultar(
    sitio: { id: string; nombre: string },
    remoto: string | null,
    o: { forzar?: boolean; avisar?: boolean } = {},
  ): Promise<EstadoNovedadesGithub> {
    let p = this.enCurso.get(sitio.id);
    if (!p) {
      p = this.consulta(sitio, remoto, o).finally(() => this.enCurso.delete(sitio.id));
      this.enCurso.set(sitio.id, p);
    }
    return p;
  }

  private async consulta(
    sitio: { id: string; nombre: string },
    remoto: string | null,
    o: { forzar?: boolean; avisar?: boolean },
  ): Promise<EstadoNovedadesGithub> {
    const repo = repoGithubDeRemoto(remoto);
    if (!repo) return NovedadesGithub.vacio('no_github', null);
    const g = await this.cargar();
    let r = g[sitio.id];
    if (!r || r.repo !== repo) {
      // Proyecto nuevo o remoto cambiado: lo anterior ya no vale.
      r = g[sitio.id] = {
        repo,
        ultima: null,
        intento: null,
        base: false,
        etagIssues: null,
        etagComentarios: null,
        esperarHasta: 0,
        error: false,
        items: [],
        leidos: [],
        avisados: [],
      };
    }
    const ahora = this.ahora();
    if (r.esperarHasta > ahora) return this.vista(r, 'limite');
    const espera = o.forzar ? ESPERA_NOVEDADES_MANUAL_MS : ESPERA_NOVEDADES_MS;
    const desde = r.intento === null ? Infinity : ahora - r.intento;
    if (desde >= 0 && desde < espera) return this.vista(r, this.estadoDe(r));
    let sesion: { conectado: boolean; usuario: string | null };
    try {
      sesion = await this.d.sesion();
    } catch {
      sesion = { conectado: false, usuario: null };
    }
    const gh = this.d.rutaGh();
    if (!sesion.conectado || !gh) return this.vista(r, 'sin_sesion');

    r.intento = ahora;
    try {
      const base = `repos/${repo}/issues`;
      const q = `sort=created&direction=desc&per_page=${POR_PAGINA}`;
      const issues = await this.pedir(gh, `${base}?state=open&${q}`, r.etagIssues, r);
      const coment = await this.pedir(gh, `${base}/comments?${q}`, r.etagComentarios, r);
      const nuevos = [
        ...(issues.datos ? interpretarIssues(issues.datos) : []),
        ...(coment.datos ? interpretarComentarios(coment.datos) : []),
      ];
      r.etagIssues = issues.etag ?? r.etagIssues;
      r.etagComentarios = coment.etag ?? r.etagComentarios;
      const conocidos = new Set(r.items.map((i) => i.id));
      const leidos = new Set(r.leidos);
      for (const n of nuevos) {
        if (conocidos.has(n.id)) continue;
        // Lo que ya estaba en la primera consulta y lo que escribió la propia persona no es nuevo.
        if (!r.base || (sesion.usuario !== null && n.autor === sesion.usuario)) leidos.add(n.id);
      }
      const porId = new Map<string, Item>();
      for (const i of [...nuevos, ...r.items]) if (!porId.has(i.id)) porId.set(i.id, i);
      r.items = [...porId.values()]
        .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0))
        .slice(0, MAX_NOVEDADES);
      const vivos = new Set(r.items.map((i) => i.id));
      r.leidos = [...leidos].filter((x) => vivos.has(x));
      r.avisados = r.avisados.filter((x) => vivos.has(x));
      r.base = true;
      r.error = false;
      r.ultima = ahora;
      const avisados = new Set(r.avisados);
      const porAvisar = r.items.filter((i) => !leidos.has(i.id) && !avisados.has(i.id));
      if (porAvisar.length > 0) {
        r.avisados.push(...porAvisar.map((i) => i.id));
        if (o.avisar !== false) {
          try {
            this.d.publicar?.({
              sitioId: sitio.id,
              nombre: sitio.nombre,
              repo,
              n: porAvisar.length,
            });
          } catch {
            // Un oyente que falla no pierde lo consultado.
          }
        }
      }
    } catch (e) {
      if (e instanceof ErrorWolf && e.codigo === 'github.sin_sesion') {
        await this.guardar().catch(() => undefined);
        return this.vista(r, 'sin_sesion');
      }
      // Un fallo no se reintenta enseguida: el intento ya cuenta para la espera.
      r.error = !(r.esperarHasta > ahora);
      await this.guardar().catch(() => undefined);
      return this.vista(r, r.error ? 'error' : 'limite');
    }
    await this.guardar().catch(() => undefined);
    return this.vista(r, 'ok');
  }

  /** Una consulta de solo lectura con `gh api`. Anota el cupo en `r` y lanza si no hay datos. */
  private async pedir(
    gh: string,
    ruta: string,
    etag: string | null,
    r: RepoGuardado,
  ): Promise<Consulta> {
    const args = ['api', '--include', '--method', 'GET', ruta];
    if (etag && ETAG.test(etag)) args.push('--header', `If-None-Match: ${etag}`);
    const s = await this.d.exec(gh, args, { timeoutMs: 60_000, env: ENV_GH });
    const resp = interpretarRespuestaIncluida(s.stdout);
    if (!resp) {
      if (/\(HTTP 304\)|Not Modified/i.test(s.stderr)) return { datos: null, etag: null };
      if (/auth login|not logged|no oauth token|authentication/i.test(s.stderr)) {
        throw new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
      }
      throw new Error('GitHub no respondió como se esperaba.');
    }
    const cupo = Number(resp.cabeceras['x-ratelimit-remaining']);
    const repone = Number(resp.cabeceras['x-ratelimit-reset']);
    const reintentar = Number(resp.cabeceras['retry-after']);
    const sinCupo = resp.cabeceras['x-ratelimit-remaining'] !== undefined && cupo < CUPO_MINIMO;
    if (resp.estado === 429 || (resp.estado === 403 && (sinCupo || reintentar > 0)) || sinCupo) {
      const hasta =
        Number.isFinite(reintentar) && reintentar > 0
          ? this.ahora() + reintentar * 1000
          : Number.isFinite(repone) && repone > 0
            ? repone * 1000
            : this.ahora() + 60 * 60_000;
      // Como mucho un día: una cabecera rara no apaga las novedades para siempre.
      r.esperarHasta = Math.min(Math.max(hasta, this.ahora() + 60_000), this.ahora() + 86_400_000);
    }
    if (resp.estado === 304) return { datos: null, etag: null };
    if (resp.estado === 401)
      throw new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
    if (resp.estado !== 200) throw new Error(`GitHub respondió ${resp.estado}`);
    let datos: unknown;
    try {
      datos = JSON.parse(resp.cuerpo);
    } catch {
      throw new Error('GitHub no respondió como se esperaba.');
    }
    if (!Array.isArray(datos)) throw new Error('GitHub no respondió como se esperaba.');
    const nueva = resp.cabeceras['etag'];
    return { datos, etag: nueva && ETAG.test(nueva) ? nueva : null };
  }

  /** Marca como leídas las novedades indicadas (o todas con `null`). Solo se guarda aquí. */
  async marcarLeidas(sitioId: string, cuales: readonly string[] | null): Promise<void> {
    const r = (await this.cargar())[sitioId];
    if (!r) return;
    const leidos = new Set(r.leidos);
    const pedir = cuales === null ? null : new Set(cuales.map(validarIdNovedad));
    for (const i of r.items) if (pedir === null || pedir.has(i.id)) leidos.add(i.id);
    r.leidos = [...leidos];
    await this.guardar();
  }

  /** Dirección de una novedad guardada (ya validada: solo `https://github.com/...`). */
  async url(sitioId: string, id: string): Promise<string> {
    const buscado = validarIdNovedad(id);
    const item = (await this.cargar())[sitioId]?.items.find((i) => i.id === buscado);
    if (!item) {
      throw new ErrorWolf('github.hilo_invalido', 'La notificación de GitHub no es válida.');
    }
    return urlGithubSegura(item.url);
  }

  /** Los proyectos que ya no existen dejan de ocupar sitio. */
  async olvidar(vivos: ReadonlySet<string>): Promise<void> {
    const g = await this.cargar();
    let cambio = false;
    for (const k of Object.keys(g)) {
      if (!vivos.has(k)) {
        delete g[k];
        cambio = true;
      }
    }
    if (cambio) await this.guardar().catch(() => undefined);
  }
}
