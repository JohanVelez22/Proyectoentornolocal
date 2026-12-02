import { statfs } from 'node:fs/promises';
import os from 'node:os';
import type { Eventos, EventosNucleo } from '../eventos';
import type { ContadorDisco, MuestraPlataforma } from '../plataforma/tipos';
import type { Supervisor } from '../procesos/supervisor';
import { separarIdSupervisor } from '../proyectos/procesos';

/** Uso de un proceso supervisado en una muestra. */
export interface ProcesoMuestra {
  /** Id del supervisor ('nginx', 'php-8.4-0', 'proy-<sitio>-<proceso>'…). */
  id: string;
  pid: number;
  /** Porcentaje del total del equipo (0–100), normalizado por los núcleos lógicos. */
  cpu: number;
  ramBytes: number;
  uptimeS: number;
  /** Solo en los procesos de proyecto (`proy-…`). */
  sitioId?: string;
  procesoId?: string;
}

export interface MuestraSistema {
  /** Momento de la muestra (ms desde la época). */
  marca: number;
  /** CPU del equipo (0–100). */
  cpu: number;
  ramUsada: number;
  ramTotal: number;
  /** Disco donde viven los datos de WolfCore Dev. */
  discoDatos: { usado: number; libre: number };
  red: { rxBps: number; txBps: number };
  /**
   * Actividad de cada unidad con letra (D2b), como en el Administrador de tareas; null si el
   * sistema no da los contadores (fuera de Windows o si la consulta falló).
   */
  discos: ActividadDisco[] | null;
  /**
   * Procesador (ronda usuario): velocidad actual en MHz, núcleos físicos, hilos y segundos desde
   * que se encendió el equipo. null lo que el sistema no da (la interfaz dice «no disponible»).
   */
  procesador: InfoProcesador;
  procesos: ProcesoMuestra[];
}

export interface InfoProcesador {
  mhz: number | null;
  nucleos: number | null;
  hilos: number | null;
  encendidoS: number | null;
}

/** Actividad de una unidad entre dos muestras. */
export interface ActividadDisco {
  /** «C:», «D:»… */
  unidad: string;
  /** Tiempo activo (0–100): la parte del intervalo en la que la unidad estuvo ocupada. */
  actividad: number;
  lecturaBps: number;
  escrituraBps: number;
}

interface TiemposCpu {
  user: number;
  nice: number;
  sys: number;
  idle: number;
  irq: number;
}

/** Lo que se lee del sistema operativo (en las pruebas, valores fijos). */
export interface SistemaMetricas {
  cpus: () => { times: TiemposCpu; speed?: number }[];
  /** Segundos desde que se encendió el equipo (`os.uptime`); opcional en las pruebas. */
  uptime?: () => number;
  totalmem: () => number;
  freemem: () => number;
  statfs: (ruta: string) => Promise<{
    bsize: number;
    blocks: number;
    bfree: number;
    bavail: number;
  }>;
}

export interface DepsMetricas {
  eventos: Eventos<EventosNucleo>;
  /** Los PIDs que conoce el supervisor: solo esos se consultan. */
  supervisor: Pick<Supervisor, 'ids' | 'pid'>;
  /** Una sola consulta al sistema por muestra (en Windows, `muestraSistemaWindows`). */
  consultar: (pids: number[], opciones?: { nucleos?: boolean }) => Promise<MuestraPlataforma>;
  /**
   * Descendientes de los procesos supervisados (`Plataforma.descendientes`): su CPU y su RAM se
   * suman al proceso (p. ej. uvicorn detrás del lanzador del venv). Sin esto, solo el proceso.
   */
  descendientes?: (pids: number[]) => Promise<Map<number, number[]>>;
  /** Cada cuánto se vuelve a leer el árbol de procesos (por defecto, 15 s). */
  refrescoDescendientesMs?: number;
  /** Carpeta de datos de WolfCore Dev (para el disco). */
  rutaDatos: string;
  sistema?: SistemaMetricas;
  ahora?: () => number;
  intervaloMs?: number;
}

export const INTERVALO_METRICAS_MS = 3000;
/** Ventana que guarda el búfer circular. */
export const VENTANA_METRICAS_MS = 5 * 60_000;

const sistemaReal: SistemaMetricas = {
  cpus: () => os.cpus(),
  totalmem: () => os.totalmem(),
  freemem: () => os.freemem(),
  uptime: () => os.uptime(),
  statfs: (ruta) => statfs(ruta),
};

const acotar = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/**
 * Actividad de cada unidad entre dos lecturas de sus contadores (D2b), con el reloj del propio
 * contador: tiempo activo = 100 − % inactivo, y lectura/escritura = bytes / segundos. Una unidad
 * nueva (sin lectura anterior), un reloj que no avanzó o un contador que bajó (unidad quitada y
 * vuelta a poner) dan 0, nunca un valor negativo ni infinito.
 */
export function actividadDiscos(
  antes: readonly ContadorDisco[] | null,
  ahora: readonly ContadorDisco[],
): ActividadDisco[] {
  const previos = new Map((antes ?? []).map((c) => [c.unidad, c]));
  return ahora.map((c) => {
    const a = previos.get(c.unidad);
    const seg = a ? (c.tiempo - a.tiempo) / c.frecuencia : 0;
    if (!a || !(seg > 0) || a.frecuencia !== c.frecuencia) {
      return { unidad: c.unidad, actividad: 0, lecturaBps: 0, escrituraBps: 0 };
    }
    const inactivo = Math.max(0, c.inactivo - a.inactivo) / 1e7 / seg;
    return {
      unidad: c.unidad,
      actividad: acotar((1 - inactivo) * 100, 0, 100),
      lecturaBps: Math.max(0, (c.leidos - a.leidos) / seg),
      escrituraBps: Math.max(0, (c.escritos - a.escritos) / seg),
    };
  });
}

/**
 * Métricas del equipo y de los procesos supervisados. Con `iniciar()` muestrea cada 3 s (solo
 * mientras la interfaz lo pide; `pausar()` lo detiene) y guarda los últimos 5 minutos. Nunca hay
 * dos muestras a la vez: un tic que llega con una muestra en curso se salta.
 */
export class Metricas {
  private readonly sistema: SistemaMetricas;
  private readonly ahora: () => number;
  private readonly intervaloMs: number;
  private bufer: MuestraSistema[] = [];
  private temporizador: ReturnType<typeof setInterval> | null = null;
  private enCurso: Promise<MuestraSistema> | null = null;
  /** Sube en cada pausar(): una muestra empezada antes no se guarda ni se emite. */
  private generacion = 0;
  private cpuAnterior: { ocupado: number; total: number } | null = null;
  private redAnterior: { rx: number; tx: number; marca: number } | null = null;
  private discosAnteriores: ContadorDisco[] | null = null;
  /** Último árbol leído: cambia poco y leerlo cuesta otra consulta al sistema. */
  private arbol: { pids: string; marca: number; hijos: Map<number, number[]> } | null = null;
  /**
   * Núcleos e hilos del sistema: no cambian y se piden hasta tenerlos. Esa consulta es la lenta y al
   * abrir la app compite con otras: tres muestras seguidas y después una de cada diez (12 en total).
   */
  private nucleos: { nucleos: number | null; hilos: number | null } | null = null;
  private intentosNucleos = 0;
  private muestrasSinNucleos = 0;

  constructor(private readonly d: DepsMetricas) {
    this.sistema = d.sistema ?? sistemaReal;
    this.ahora = d.ahora ?? Date.now;
    this.intervaloMs = d.intervaloMs ?? INTERVALO_METRICAS_MS;
  }

  /** Empieza a muestrear cada 3 s (la primera muestra, enseguida). Idempotente. */
  iniciar(): void {
    if (this.temporizador) return;
    this.temporizador = setInterval(() => this.tic(), this.intervaloMs);
    this.tic();
  }

  pausar(): void {
    this.generacion++;
    // Al volver, la primera diferencia sería la media de toda la pausa: se empieza de cero.
    this.discosAnteriores = null;
    if (this.temporizador) clearInterval(this.temporizador);
    this.temporizador = null;
  }

  activo(): boolean {
    return this.temporizador !== null;
  }

  /** Muestras de los últimos `min` minutos (como mucho, los 5 que se guardan). */
  ultimos(min = 5): MuestraSistema[] {
    const desde = this.ahora() - acotar(Number.isFinite(min) ? min : 5, 0, 5) * 60_000;
    return this.bufer.filter((m) => m.marca >= desde);
  }

  /**
   * Toma una muestra (o devuelve la que ya está en curso), la guarda y la emite. No lanza. Si se
   * pausa mientras está en curso, se devuelve pero no se guarda ni se emite.
   */
  muestrear(): Promise<MuestraSistema> {
    if (this.enCurso) return this.enCurso;
    const p = this.tomar().finally(() => {
      this.enCurso = null;
    });
    this.enCurso = p;
    return p;
  }

  private tic(): void {
    if (this.enCurso) return;
    this.muestrear().catch((e: unknown) => console.error('No se pudo tomar la muestra:', e));
  }

  private async tomar(): Promise<MuestraSistema> {
    const generacion = this.generacion;
    const conocidos: { id: string; pid: number }[] = [];
    for (const id of this.d.supervisor.ids()) {
      const pid = this.d.supervisor.pid(id);
      if (pid !== null) conocidos.push({ id, pid });
    }
    const hijos = await this.hijosDe(conocidos.map((c) => c.pid));
    const consultados = new Set(conocidos.map((c) => c.pid));
    for (const l of hijos.values()) for (const h of l) consultados.add(h);
    let externa: MuestraPlataforma = { procesos: [], red: null };
    const pedirNucleos =
      this.nucleos === null &&
      this.intentosNucleos < 12 &&
      (this.intentosNucleos < 3 || this.muestrasSinNucleos++ % 10 === 9);
    if (pedirNucleos) this.intentosNucleos++;
    try {
      externa = await this.d.consultar(
        hijos.size > 0 ? [...consultados] : conocidos.map((c) => c.pid),
        pedirNucleos ? { nucleos: true } : {},
      );
    } catch {
      // Sin PowerShell la muestra sale igual con lo que da `os`.
    }
    const marca = this.ahora();
    const nucleos = Math.max(1, this.sistema.cpus().length);
    const porPid = new Map(externa.procesos.map((p) => [p.pid, p]));
    const supervisados = new Set(conocidos.map((c) => c.pid));
    const procesos: ProcesoMuestra[] = [];
    for (const c of conocidos) {
      const u = porPid.get(c.pid);
      if (!u) continue;
      let cpu = u.cpu;
      let ramBytes = u.ramBytes;
      for (const h of hijos.get(c.pid) ?? []) {
        // Un descendiente que es otro proceso supervisado se cuenta en su propia fila.
        if (supervisados.has(h)) continue;
        const uh = porPid.get(h);
        if (!uh) continue;
        cpu += uh.cpu;
        ramBytes += uh.ramBytes;
      }
      const proy = separarIdSupervisor(c.id);
      procesos.push({
        id: c.id,
        pid: c.pid,
        cpu: acotar(cpu / nucleos, 0, 100),
        ramBytes,
        uptimeS: u.uptimeS,
        ...(proy ? { sitioId: proy.sitioId, procesoId: proy.procesoId } : {}),
      });
    }
    const ramTotal = this.sistema.totalmem();
    const muestra: MuestraSistema = {
      marca,
      cpu: this.cpuSistema(),
      ramUsada: Math.max(0, ramTotal - this.sistema.freemem()),
      ramTotal,
      discoDatos: await this.disco(),
      red: this.red(externa.red, marca),
      discos: this.discos(externa.discos),
      procesador: this.procesador(externa.procesador ?? null),
      procesos,
    };
    if (generacion !== this.generacion) return muestra;
    this.guardar(muestra);
    this.d.eventos.emit('metricas:muestra', muestra);
    return muestra;
  }

  /**
   * Velocidad (la del sistema; si no la da, la que informa `os.cpus`), núcleos físicos e hilos (los
   * del sistema, guardados la primera vez; los hilos, si no, los núcleos lógicos de `os.cpus`) y el
   * tiempo encendido del equipo.
   */
  private procesador(p: MuestraPlataforma['procesador']): InfoProcesador {
    if (p && (p.nucleos !== null || p.hilos !== null) && this.nucleos === null) {
      this.nucleos = { nucleos: p.nucleos, hilos: p.hilos };
    }
    const cpus = this.sistema.cpus();
    const velocidadOs = cpus[0]?.speed;
    const positivo = (n: number | null | undefined): number | null =>
      typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : null;
    let encendidoS: number | null = null;
    try {
      encendidoS = positivo(this.sistema.uptime?.());
    } catch {
      encendidoS = null;
    }
    return {
      mhz: positivo(p?.mhz) ?? positivo(velocidadOs),
      nucleos: this.nucleos?.nucleos ?? null,
      hilos: this.nucleos?.hilos ?? positivo(cpus.length),
      encendidoS,
    };
  }

  /** Descendientes de los PIDs (de la caché si no cambiaron ni venció); vacío si falla. */
  private async hijosDe(pids: number[]): Promise<Map<number, number[]>> {
    if (!this.d.descendientes || pids.length === 0) return new Map();
    const clave = [...pids].sort((a, b) => a - b).join(',');
    const ahora = this.ahora();
    const refresco = this.d.refrescoDescendientesMs ?? 15_000;
    if (this.arbol && this.arbol.pids === clave && ahora - this.arbol.marca < refresco) {
      return this.arbol.hijos;
    }
    try {
      const hijos = await this.d.descendientes(pids);
      this.arbol = { pids: clave, marca: ahora, hijos };
      return hijos;
    } catch {
      return new Map();
    }
  }

  /** CPU del equipo por diferencia con la muestra anterior (la primera, desde el arranque). */
  private cpuSistema(): number {
    let ocupado = 0;
    let total = 0;
    for (const c of this.sistema.cpus()) {
      const t = c.times;
      const suma = t.user + t.nice + t.sys + t.idle + t.irq;
      total += suma;
      ocupado += suma - t.idle;
    }
    const antes = this.cpuAnterior ?? { ocupado: 0, total: 0 };
    this.cpuAnterior = { ocupado, total };
    const dTotal = total - antes.total;
    if (dTotal <= 0) return 0;
    return acotar(((ocupado - antes.ocupado) / dTotal) * 100, 0, 100);
  }

  private async disco(): Promise<{ usado: number; libre: number }> {
    try {
      const s = await this.sistema.statfs(this.d.rutaDatos);
      return {
        usado: Math.max(0, (s.blocks - s.bfree) * s.bsize),
        libre: Math.max(0, s.bavail * s.bsize),
      };
    } catch {
      return { usado: 0, libre: 0 };
    }
  }

  private red(actual: MuestraPlataforma['red'], marca: number): MuestraSistema['red'] {
    const antes = this.redAnterior;
    if (!actual) return { rxBps: 0, txBps: 0 };
    this.redAnterior = { ...actual, marca };
    if (!antes) return { rxBps: 0, txBps: 0 };
    const seg = (marca - antes.marca) / 1000;
    if (seg <= 0) return { rxBps: 0, txBps: 0 };
    // Un contador que baja (adaptador reiniciado o que desapareció) no da un valor negativo.
    return {
      rxBps: Math.max(0, (actual.rx - antes.rx) / seg),
      txBps: Math.max(0, (actual.tx - antes.tx) / seg),
    };
  }

  /** Sin contadores (fuera de Windows o consulta fallida), null: la interfaz dice «no disponible». */
  private discos(actual: MuestraPlataforma['discos']): ActividadDisco[] | null {
    if (!actual || actual.length === 0) return null;
    const res = actividadDiscos(this.discosAnteriores, actual);
    this.discosAnteriores = actual;
    return res;
  }

  private guardar(m: MuestraSistema): void {
    this.bufer.push(m);
    const desde = m.marca - VENTANA_METRICAS_MS;
    let i = 0;
    while (i < this.bufer.length && this.bufer[i]!.marca < desde) i++;
    if (i > 0) this.bufer.splice(0, i);
  }
}
