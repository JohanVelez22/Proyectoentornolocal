/**
 * Cambios remotos en los repositorios de los proyectos (P4b). Cada cierto tiempo (30 min como
 * mínimo, y se puede apagar) hace `git fetch` en los proyectos que son un repositorio con remoto y,
 * si la rama seguida tiene commits que aún no están aquí, publica UN aviso por cada novedad
 * («N commits nuevos en origin/rama»). No avanza la rama ni toca los archivos: traer los cambios
 * sigue siendo una decisión de la persona, desde Git.
 *
 * Sin credenciales nuevas: `git` corre sin preguntas (ni terminal ni ventanas) y usa lo que el
 * equipo ya tiene (su gestor de credenciales o su llave ssh). Un repositorio que pide iniciar
 * sesión queda como «error» y no se insiste hasta la siguiente vuelta.
 *
 * El reloj, el temporizador y `git` llegan por parámetro: las pruebas no esperan ni tocan la red.
 */
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { MIN_MINUTOS_REMOTOS } from '../constantesUi';
import { escribirAtomico } from '../sitios/urlbase';
import { textoAjeno } from './textoAjeno';

/** Repositorios que se miran por vuelta, como mucho. */
export const MAX_REPOS_REMOTOS = 40;
/** Cada cuánto despierta el temporizador para ver si ya toca (no es el intervalo de consulta). */
const TICK_MS = 60_000;
const HASH = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;
const RAMA = /^[\w./-]{1,200}$/;
/** Commits entrantes que se guardan de cada repositorio para el panel de novedades. */
export const MAX_ENTRANTES_REMOTO = 30;

/** Un commit del remoto que aún no está aquí (lo que muestra el panel de novedades). */
export interface CommitEntrante {
  id: string;
  corto: string;
  autor: string;
  /** Fecha ISO del commit. */
  fecha: string;
  asunto: string;
}

/** Deja solo los commits bien formados, con sus textos acotados (vienen de un repositorio ajeno). */
export function limpiarEntrantes(v: unknown): CommitEntrante[] {
  if (!Array.isArray(v)) return [];
  const res: CommitEntrante[] = [];
  for (const c of v as Record<string, unknown>[]) {
    const id = typeof c?.['id'] === 'string' ? c['id'] : '';
    if (!HASH.test(id)) continue;
    res.push({
      id,
      corto: id.slice(0, 7),
      autor: textoAjeno(c['autor'], 80),
      fecha: textoAjeno(c['fecha'], 40),
      asunto: textoAjeno(c['asunto'], 200),
    });
    if (res.length >= MAX_ENTRANTES_REMOTO) break;
  }
  return res;
}

export interface RepoVigilado {
  /** Id del proyecto. */
  id: string;
  nombre: string;
  ruta: string;
}

/** Lo que se necesita saber de un `git fetch` (lo da `Git.previaTraer`). */
export interface LecturaRemoto {
  estado: string;
  /** Rama remota seguida (`origin/main`), o null si no hay. */
  upstream: string | null;
  /** Commits del remoto que aún no están en la rama local. */
  atras: number;
  /** Hash del remoto que se vio. */
  destino: string | null;
  /** Los commits entrantes (los más nuevos primero), si se leyeron. */
  entrantes?: readonly unknown[];
}

/** `no_confiado`: el proyecto no es de confianza y no se consulta su remoto por cuenta propia. */
export type EstadoRepoRemoto = 'al_dia' | 'cambios' | 'sin_remoto' | 'error' | 'no_confiado';

export interface RepoRemoto {
  id: string;
  nombre: string;
  estado: EstadoRepoRemoto;
  commits: number;
  rama: string | null;
  /** Los commits entrantes, los más nuevos primero (como mucho `MAX_ENTRANTES_REMOTO`). */
  entrantes: CommitEntrante[];
  /** Cuándo se miró este repositorio por última vez (ms). */
  revisado: number;
}

export interface EstadoRemotos {
  activo: boolean;
  minutos: number;
  /** Última vuelta completa (ms), o null si aún no hubo. */
  ultima: number | null;
  revisando: boolean;
  repos: RepoRemoto[];
}

export interface AvisoRemoto {
  sitioId: string;
  nombre: string;
  commits: number;
  /** `origin/main`. */
  rama: string;
}

export interface DepsVigilanteRemotos {
  /** `run/remotos-git.json`: la última vuelta y el último hash avisado de cada repositorio. */
  archivo: string;
  /** Los proyectos con carpeta (cualquiera; aquí se descartan los que no son un repositorio). */
  repos(): Promise<RepoVigilado[]>;
  /** ¿La carpeta es la raíz de un repositorio de git? */
  esRepositorio(ruta: string): boolean;
  /**
   * ¿La carpeta es de un proyecto en el que la persona confía? En los demás no se lanza git por
   * cuenta propia: quedan como `no_confiado`. Sin esta dependencia, todos cuentan como de confianza.
   */
  deConfianza?: (ruta: string) => boolean | Promise<boolean>;
  /** `git fetch` + lectura de la rama seguida. Lanza si el remoto no responde o pide sesión. */
  leer(ruta: string): Promise<LecturaRemoto>;
  config(): Promise<{ activo: boolean; minutos: number }>;
  publicar(a: AvisoRemoto): void;
  /**
   * Tras mirar un repositorio con remoto: lo aprovecha quien mira además sus novedades de GitHub
   * (issues, pull requests y comentarios). Si falla, la vuelta sigue.
   */
  trasRepo?: (r: RepoVigilado) => Promise<void>;
  /** Cambió el estado (la interfaz lo vuelve a pedir). */
  alCambio?: () => void;
  ahora?: () => number;
  cada?: (fn: () => void, ms: number) => () => void;
}

interface Guardado {
  ultima: number | null;
  /** id del proyecto → último hash remoto del que ya se avisó. */
  vistos: Record<string, string>;
  /** Lo que se vio en la última vuelta: el panel de novedades lo muestra también tras reiniciar. */
  repos: RepoRemoto[];
}

const ESTADOS: readonly EstadoRepoRemoto[] = [
  'al_dia',
  'cambios',
  'sin_remoto',
  'error',
  'no_confiado',
];

function repoGuardado(v: unknown): RepoRemoto | null {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const id = typeof o['id'] === 'string' && o['id'].length <= 128 ? o['id'] : '';
  const estado = ESTADOS.find((e) => e === o['estado']);
  if (!id || !estado) return null;
  const rama = typeof o['rama'] === 'string' && RAMA.test(o['rama']) ? o['rama'] : null;
  const n = Number(o['commits']);
  return {
    id,
    nombre: textoAjeno(o['nombre'], 200),
    estado,
    commits: Number.isInteger(n) && n > 0 ? n : 0,
    rama,
    entrantes: limpiarEntrantes(o['entrantes']),
    revisado:
      typeof o['revisado'] === 'number' && Number.isFinite(o['revisado']) ? o['revisado'] : 0,
  };
}

export class VigilanteRemotos {
  private guardado: Guardado | null = null;
  private parar: (() => void) | null = null;
  private enCurso: Promise<EstadoRemotos> | null = null;
  private enCursoUno = new Map<string, Promise<RepoRemoto | null>>();
  private cfg = { activo: true, minutos: MIN_MINUTOS_REMOTOS };

  constructor(private readonly d: DepsVigilanteRemotos) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private async cargar(): Promise<Guardado> {
    if (this.guardado) return this.guardado;
    const g: Guardado = { ultima: null, vistos: {}, repos: [] };
    try {
      const o = JSON.parse(await readFile(this.d.archivo, 'utf8')) as Record<string, unknown>;
      if (typeof o['ultima'] === 'number' && Number.isFinite(o['ultima'])) g.ultima = o['ultima'];
      const v = o['vistos'];
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        for (const [k, h] of Object.entries(v).slice(0, 500)) {
          if (k.length <= 128 && typeof h === 'string' && HASH.test(h)) g.vistos[k] = h;
        }
      }
      if (Array.isArray(o['repos'])) {
        for (const r of o['repos'].slice(0, MAX_REPOS_REMOTOS)) {
          const limpio = repoGuardado(r);
          if (limpio) g.repos.push(limpio);
        }
      }
    } catch {
      // Sin archivo o ilegible: se empieza de cero (lo peor que pasa es un aviso repetido).
    }
    return (this.guardado = g);
  }

  private async guardar(g: Guardado): Promise<void> {
    await mkdir(path.dirname(this.d.archivo), { recursive: true });
    await escribirAtomico(this.d.archivo, Buffer.from(`${JSON.stringify(g)}\n`, 'utf8'));
  }

  private async leerConfig(): Promise<{ activo: boolean; minutos: number }> {
    try {
      const c = await this.d.config();
      this.cfg = {
        activo: c.activo !== false,
        minutos: Math.max(MIN_MINUTOS_REMOTOS, Math.floor(Number(c.minutos)) || 0),
      };
    } catch {
      // Se sigue con lo último que se leyó.
    }
    return this.cfg;
  }

  /** Arranca el temporizador: cada minuto mira si ya pasó el intervalo desde la última vuelta. */
  iniciar(): void {
    if (this.parar) return;
    const cada =
      this.d.cada ??
      ((fn, ms) => {
        const t = setInterval(fn, ms);
        t.unref();
        return () => clearInterval(t);
      });
    this.parar = cada(() => void this.tic().catch(() => undefined), TICK_MS);
  }

  detener(): void {
    this.parar?.();
    this.parar = null;
  }

  /** Un paso del temporizador: consulta solo si está activo y ya pasó el intervalo. */
  async tic(): Promise<void> {
    const c = await this.leerConfig();
    if (!c.activo) return;
    const g = await this.cargar();
    // Un reloj que retrocedió (la última vuelta «en el futuro») no deja el vigilante parado.
    const pasado = g.ultima === null ? Infinity : this.ahora() - g.ultima;
    if (pasado >= 0 && pasado < c.minutos * 60_000) return;
    await this.revisar();
  }

  async estado(): Promise<EstadoRemotos> {
    const c = await this.leerConfig();
    const g = await this.cargar();
    return {
      activo: c.activo,
      minutos: c.minutos,
      ultima: g.ultima,
      revisando: this.enCurso !== null,
      repos: g.repos,
    };
  }

  /** Lo último que se vio del repositorio de un proyecto, o null si aún no se miró. */
  async repo(id: string): Promise<RepoRemoto | null> {
    return (await this.cargar()).repos.find((r) => r.id === id) ?? null;
  }

  /**
   * Mira ahora un solo repositorio (lo pide el panel de novedades y «Traer cambios» al terminar).
   * No publica aviso: la persona ya lo está viendo; lo visto queda anotado para no avisar después.
   */
  revisarUno(id: string): Promise<RepoRemoto | null> {
    let p = this.enCursoUno.get(id);
    if (!p) {
      p = this.uno(id).finally(() => {
        this.enCursoUno.delete(id);
        this.d.alCambio?.();
      });
      this.enCursoUno.set(id, p);
    }
    return p;
  }

  private async uno(id: string): Promise<RepoRemoto | null> {
    const g = await this.cargar();
    const r = (await this.d.repos()).find((x) => x.id === id);
    if (!r || !this.d.esRepositorio(r.ruta)) return null;
    const { repo, destino } = await this.mirar(r);
    if (repo.commits > 0 && destino !== null) g.vistos[r.id] = destino;
    const i = g.repos.findIndex((x) => x.id === id);
    if (i >= 0) g.repos[i] = repo;
    else g.repos.push(repo);
    await this.guardar(g).catch(() => undefined);
    return repo;
  }

  /** `git fetch` de un repositorio y lo que se ve en su rama seguida. Nunca lanza. */
  private async mirar(r: RepoVigilado): Promise<{ repo: RepoRemoto; destino: string | null }> {
    const base = { id: r.id, nombre: r.nombre, entrantes: [], revisado: this.ahora() };
    let l: LecturaRemoto;
    try {
      // Ante la duda (no se pudo saber), como si no fuera de confianza.
      if (this.d.deConfianza && !(await this.d.deConfianza(r.ruta))) {
        return { repo: { ...base, estado: 'no_confiado', commits: 0, rama: null }, destino: null };
      }
    } catch {
      return { repo: { ...base, estado: 'no_confiado', commits: 0, rama: null }, destino: null };
    }
    try {
      l = await this.d.leer(r.ruta);
    } catch {
      // Sin el mensaje: puede traer la dirección del remoto.
      return { repo: { ...base, estado: 'error', commits: 0, rama: null }, destino: null };
    }
    const rama = l.upstream !== null && RAMA.test(l.upstream) ? l.upstream : null;
    if (rama === null) {
      return { repo: { ...base, estado: 'sin_remoto', commits: 0, rama: null }, destino: null };
    }
    const commits = Number.isInteger(l.atras) && l.atras > 0 ? l.atras : 0;
    const destino = l.destino !== null && HASH.test(l.destino) ? l.destino : null;
    if (this.d.trasRepo) await this.d.trasRepo(r).catch(() => undefined);
    return {
      repo: {
        ...base,
        estado: commits > 0 ? 'cambios' : 'al_dia',
        commits,
        rama,
        entrantes: commits > 0 ? limpiarEntrantes(l.entrantes) : [],
      },
      destino,
    };
  }

  /** Una vuelta por todos los repositorios, ahora (también la pide «Comprobar ahora»). */
  revisar(): Promise<EstadoRemotos> {
    this.enCurso ??= this.vuelta().finally(() => {
      this.enCurso = null;
      this.d.alCambio?.();
    });
    return this.enCurso;
  }

  private async vuelta(): Promise<EstadoRemotos> {
    const g = await this.cargar();
    const lista = (await this.d.repos()).slice(0, MAX_REPOS_REMOTOS);
    const repos: RepoRemoto[] = [];
    for (const r of lista) {
      if (!this.d.esRepositorio(r.ruta)) continue;
      const { repo, destino } = await this.mirar(r);
      repos.push(repo);
      const { commits, rama } = repo;
      // Un aviso por novedad: el mismo hash remoto no vuelve a avisar.
      if (commits > 0 && rama !== null && destino !== null && g.vistos[r.id] !== destino) {
        g.vistos[r.id] = destino;
        try {
          this.d.publicar({ sitioId: r.id, nombre: r.nombre, commits, rama });
        } catch {
          // Un oyente que falla no corta la vuelta.
        }
      }
    }
    // Los proyectos que ya no existen dejan de ocupar sitio.
    const vivos = new Set(lista.map((r) => r.id));
    for (const k of Object.keys(g.vistos)) if (!vivos.has(k)) delete g.vistos[k];
    g.ultima = this.ahora();
    g.repos = repos;
    await this.guardar(g).catch(() => undefined);
    return { ...(await this.estado()), revisando: false };
  }
}
