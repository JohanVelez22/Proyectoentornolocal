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

/** Repositorios que se miran por vuelta, como mucho. */
export const MAX_REPOS_REMOTOS = 40;
/** Cada cuánto despierta el temporizador para ver si ya toca (no es el intervalo de consulta). */
const TICK_MS = 60_000;
const HASH = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;
const RAMA = /^[\w./-]{1,200}$/;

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
}

export type EstadoRepoRemoto = 'al_dia' | 'cambios' | 'sin_remoto' | 'error';

export interface RepoRemoto {
  id: string;
  nombre: string;
  estado: EstadoRepoRemoto;
  commits: number;
  rama: string | null;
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
  /** `git fetch` + lectura de la rama seguida. Lanza si el remoto no responde o pide sesión. */
  leer(ruta: string): Promise<LecturaRemoto>;
  config(): Promise<{ activo: boolean; minutos: number }>;
  publicar(a: AvisoRemoto): void;
  /** Cambió el estado (la interfaz lo vuelve a pedir). */
  alCambio?: () => void;
  ahora?: () => number;
  cada?: (fn: () => void, ms: number) => () => void;
}

interface Guardado {
  ultima: number | null;
  /** id del proyecto → último hash remoto del que ya se avisó. */
  vistos: Record<string, string>;
}

export class VigilanteRemotos {
  private guardado: Guardado | null = null;
  private parar: (() => void) | null = null;
  private enCurso: Promise<EstadoRemotos> | null = null;
  private repos: RepoRemoto[] = [];
  private cfg = { activo: true, minutos: MIN_MINUTOS_REMOTOS };

  constructor(private readonly d: DepsVigilanteRemotos) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private async cargar(): Promise<Guardado> {
    if (this.guardado) return this.guardado;
    const g: Guardado = { ultima: null, vistos: {} };
    try {
      const o = JSON.parse(await readFile(this.d.archivo, 'utf8')) as Record<string, unknown>;
      if (typeof o['ultima'] === 'number' && Number.isFinite(o['ultima'])) g.ultima = o['ultima'];
      const v = o['vistos'];
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        for (const [k, h] of Object.entries(v).slice(0, 500)) {
          if (k.length <= 128 && typeof h === 'string' && HASH.test(h)) g.vistos[k] = h;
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
    if (g.ultima !== null && this.ahora() - g.ultima < c.minutos * 60_000) return;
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
      repos: this.repos,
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
      const base = { id: r.id, nombre: r.nombre };
      let l: LecturaRemoto;
      try {
        l = await this.d.leer(r.ruta);
      } catch {
        // Sin el mensaje: puede traer la dirección del remoto.
        repos.push({ ...base, estado: 'error', commits: 0, rama: null });
        continue;
      }
      const rama = l.upstream !== null && RAMA.test(l.upstream) ? l.upstream : null;
      if (rama === null) {
        repos.push({ ...base, estado: 'sin_remoto', commits: 0, rama: null });
        continue;
      }
      const commits = Number.isInteger(l.atras) && l.atras > 0 ? l.atras : 0;
      repos.push({ ...base, estado: commits > 0 ? 'cambios' : 'al_dia', commits, rama });
      const destino = l.destino !== null && HASH.test(l.destino) ? l.destino : null;
      // Un aviso por novedad: el mismo hash remoto no vuelve a avisar.
      if (commits > 0 && destino !== null && g.vistos[r.id] !== destino) {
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
    this.repos = repos;
    await this.guardar(g).catch(() => undefined);
    return { ...(await this.estado()), revisando: false };
  }
}
