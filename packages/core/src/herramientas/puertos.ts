import { procesosDelSistema, type ProcesosSistema } from '../plataforma/procesosSistema';
import { type FilaNetstat, type ProtocoloPuerto } from '../plataforma/netstat';
import { ErrorWolf } from '../errores';
export { interpretarTablaProcesos, type ProcesoTabla } from '../plataforma/procesosWin';
import { hijosPorPadre, type ProcesoTabla } from '../plataforma/procesosWin';
import type { Ejecutor } from '../plataforma/tipos';
import { ejecutorPorDefecto } from '../plataforma/win';
import { nombreArchivoDeRuta, rutaDentroDe } from '../plataforma/sistema';
import type {
  InfoProceso,
  ObjetivoFinalizarElevado,
  PrivilegioProceso,
  ResultadoFinalizarElevado,
} from '../plataforma/inspeccionProcesosWin';

export type { PrivilegioProceso } from '../plataforma/inspeccionProcesosWin';

/**
 * Servidores que WolfCore Dev instala en su `bin/` y que pueden quedar abiertos de una sesión
 * anterior. Solo de estos se averigua el origen y solo estos se pueden finalizar elevados. Sin
 * `.exe` y en minúsculas. Nunca runtimes genéricos (node, python, java): su nombre no dice nada.
 */
export const SERVIDORES_WOLFCORE: ReadonlySet<string> = new Set([
  'php-cgi',
  'nginx',
  'httpd',
  'mysqld',
  'mariadbd',
  'postgres',
  'redis-server',
  'memcached',
  'mongod',
  'meilisearch',
  'mailpit',
  'inbucket',
  'ollama',
  'cloudflared',
]);

/**
 * De dónde es un proceso no propio que ocupa un puerto (solo para `SERVIDORES_WOLFCORE`).
 * Ninguna ruta sale de aquí hacia la interfaz: solo conclusiones.
 */
export interface OrigenProceso {
  /** La ruta completa de su ejecutable está dentro de `bin/` de WolfCore Dev; null si no se pudo leer. */
  deWolfcore: boolean | null;
  /** Con qué permisos corre respecto del usuario de la app. */
  privilegio: PrivilegioProceso;
  /** Su PID, ruta y hora de creación coinciden con lo que registró una sesión anterior. */
  deSesionAnterior: boolean;
}

/** Lo que el supervisor recuerda de la sesión anterior (ver `Supervisor.procesosAnteriores`). */
export interface RegistroProcesoAnterior {
  pid: number;
  ruta: string;
  creado: string;
}

export {
  interpretarNetstatTodos,
  type FilaNetstat,
  type ProtocoloPuerto,
} from '../plataforma/netstat';

export interface PuertoEnUso {
  puerto: number;
  protocolo: ProtocoloPuerto;
  pid: number;
  nombre: string;
  /** Es de WolfCore Dev: la propia aplicación, un proceso del supervisor o de un proyecto, o un hijo suyo. */
  propio: boolean;
  /** Direcciones locales donde escucha (IPv4 e IPv6 se agrupan en una fila). */
  direcciones: string[];
  /**
   * Hora de creación (FILETIME UTC en texto, la misma que `inicioProceso`), o null si no se
   * pudo leer. Se devuelve a `finalizarProceso` para no matar un PID reutilizado.
   */
  creado: string | null;
  /** Solo en los no propios con nombre de un servidor de WolfCore Dev: de dónde es (P6b). */
  origen?: OrigenProceso;
}

/** Una escucha TCP de un árbol de procesos, con el nombre de quien la tiene (null si no se sabe). */
export interface EscuchaArbol extends FilaNetstat {
  nombre: string | null;
}

/** Escuchas de varios árboles; `completa` es false si no se pudo leer la tabla de procesos. */
export interface TomaEscuchas {
  escuchas: Map<number, EscuchaArbol[]>;
  completa: boolean;
}

export interface OpcionesFinalizar {
  /** Permite finalizar procesos propios de WolfCore Dev. NO salta la lista del sistema. */
  forzar?: boolean;
  /** Hora de creación que vio la lista (`PuertoEnUso.creado`); si no coincide, no se mata. */
  creado?: string | null;
}

export interface DepsPuertos {
  ejecutar?: Ejecutor;
  /** PIDs de los procesos del supervisor y de los proyectos (sus hijos también cuentan como propios). */
  pidsPropios?: () => Iterable<number>;
  /** PID del proceso principal (Electron main); por defecto `process.pid`. */
  pidApp?: number;
  /** PID del padre del proceso principal; por defecto `process.ppid`. */
  pidPadre?: number;
  env?: NodeJS.ProcessEnv;
  /** Hora de creación actual de un PID; por defecto la consulta del sistema. */
  inicioProceso?: (pid: number) => Promise<string | null>;
  /** Ruta, hora y permisos de los PIDs (`Plataforma.inspeccionarProcesos`); sin ella no hay `origen`. */
  inspeccionar?: (pids: number[]) => Promise<Map<number, InfoProceso>>;
  /** Carpeta `bin/` de WolfCore Dev: un ejecutable dentro de ella es de la app. */
  carpetaBin?: string;
  /** Procesos que registró la sesión anterior y no se readoptaron (elevados o de otra cuenta). */
  anteriores?: () => readonly RegistroProcesoAnterior[];
  /** Finalizar con permiso de administrador (`Plataforma.finalizarProcesoElevado`). */
  finalizarElevado?: (o: ObjetivoFinalizarElevado) => Promise<ResultadoFinalizarElevado>;
}

export interface OpcionesFinalizarElevado {
  /** Hora de creación que vio la lista (`PuertoEnUso.creado`): obligatoria. */
  creado: string | null;
  /** Tiene que ser exactamente `true`: el usuario confirmó en un diálogo. */
  confirmado: boolean;
}

/** Procesos del sistema que nunca se finalizan, ni con `forzar`. Comparación sin `.exe` y en minúsculas. */
const LISTA_NEGRA = new Set([
  'system',
  'system idle process',
  'secure system',
  'registry',
  'memory compression',
  'smss',
  'csrss',
  'wininit',
  'services',
  'lsass',
  'lsaiso',
  'winlogon',
  'svchost',
  'explorer',
  'dwm',
  // Linux y macOS: el arranque, la sesión gráfica y la red.
  'systemd',
  'init',
  'launchd',
  'kernel_task',
  'windowserver',
  'loginwindow',
  'finder',
  'dbus-daemon',
  'networkmanager',
  'gnome-shell',
  'plasmashell',
  'xorg',
  'xwayland',
]);

/** Nombre comparable: sin espacios a los lados, en minúsculas y sin `.exe`. */
const normalizar = (n: string): string =>
  n
    .trim()
    .toLowerCase()
    .replace(/\.exe$/, '');

const PID_MINIMO = 5;

/** Puertos en uso y finalización controlada del proceso que ocupa uno. */
export class HerramientasPuertos {
  private readonly ejecutar: Ejecutor;
  private readonly inicioProceso: (pid: number) => Promise<string | null>;
  private readonly sistema: ProcesosSistema;

  constructor(private readonly d: DepsPuertos = {}) {
    this.ejecutar = d.ejecutar ?? ejecutorPorDefecto;
    this.sistema = procesosDelSistema(this.ejecutar, d.env ?? process.env);
    this.inicioProceso = d.inicioProceso ?? ((pid) => this.sistema.inicioProceso(pid));
  }

  private get pidApp(): number {
    return this.d.pidApp ?? process.pid;
  }

  private get pidPadre(): number {
    return this.d.pidPadre ?? process.ppid;
  }

  /** PID → padre, hora de creación y nombre en una sola consulta; null si no se pudo leer. */
  private tablaProcesos(): Promise<Map<number, ProcesoTabla> | null> {
    return this.sistema.tabla();
  }

  /**
   * PIDs propios: la app, los del supervisor y proyectos, y todos sus descendientes (según la
   * tabla, si la hay). Un padre ya muerto cuyo PID se reutilizó podría colar un proceso ajeno;
   * eso solo lo vuelve más difícil de finalizar, nunca más fácil.
   */
  private propios(tabla: Map<number, ProcesoTabla> | null): Set<number> {
    return this.conDescendientes([this.pidApp, ...(this.d.pidsPropios?.() ?? [])], tabla);
  }

  /** Los PIDs dados y todos sus descendientes según la tabla (solo ellos si no hay tabla). */
  private conDescendientes(raices: number[], tabla: Map<number, ProcesoTabla> | null): Set<number> {
    const res = new Set<number>(raices);
    if (!tabla) return res;
    const hijos = hijosPorPadre(tabla);
    const pendientes = [...res];
    while (pendientes.length > 0) {
      for (const h of hijos.get(pendientes.pop()!) ?? []) {
        if (!res.has(h)) {
          res.add(h);
          pendientes.push(h);
        }
      }
    }
    return res;
  }

  /**
   * Escuchas TCP de cada proceso `pids` y de todo su árbol (los hijos que lanzó: `npm` → `node`,
   * `mvn` → `java`), con **una sola** lectura de netstat y de la tabla de procesos para todos.
   * Cada escucha trae el nombre del proceso que la tiene (de la tabla). Sin la tabla no se pueden
   * saber los hijos: solo cuenta cada PID y la toma sale `completa: false` (quien vigila no debe
   * darla por buena).
   */
  async escuchasTcpDeArboles(pids: number[]): Promise<TomaEscuchas> {
    const escuchas = new Map<number, EscuchaArbol[]>(pids.map((p) => [p, []]));
    if (pids.length === 0) return { escuchas, completa: true };
    const filas = (await this.sistema.puertos()).filter((f) => f.protocolo === 'TCP');
    const tabla = await this.tablaProcesos();
    for (const pid of pids) {
      const arbol = this.conDescendientes([pid], tabla);
      escuchas.set(
        pid,
        filas
          .filter((f) => arbol.has(f.pid))
          .map((f) => ({ ...f, nombre: tabla?.get(f.pid)?.nombre ?? null })),
      );
    }
    return { escuchas, completa: tabla !== null };
  }

  /** Escuchas TCP del proceso `pid` y de su árbol. */
  async escuchasTcpDelArbol(pid: number): Promise<EscuchaArbol[]> {
    return (await this.escuchasTcpDeArboles([pid])).escuchas.get(pid) ?? [];
  }

  async puertosEnUso(): Promise<PuertoEnUso[]> {
    const filas = await this.sistema.puertos();
    const tabla = await this.tablaProcesos();
    let nombres: Map<number, string>;
    if (tabla) {
      nombres = new Map([...tabla].map(([pid, p]) => [pid, p.nombre]));
    } else {
      nombres = await this.sistema.nombres();
    }
    const propios = this.propios(tabla);
    const agrupado = new Map<string, PuertoEnUso>();
    for (const f of filas) {
      const clave = `${f.protocolo}|${f.puerto}|${f.pid}`;
      const actual = agrupado.get(clave);
      if (actual) {
        if (!actual.direcciones.includes(f.direccion)) actual.direcciones.push(f.direccion);
        continue;
      }
      agrupado.set(clave, {
        puerto: f.puerto,
        protocolo: f.protocolo,
        pid: f.pid,
        nombre: nombres.get(f.pid) ?? (f.pid === 0 ? 'System Idle Process' : 'desconocido'),
        propio: propios.has(f.pid),
        direcciones: [f.direccion],
        creado: tabla?.get(f.pid)?.creado ?? null,
      });
    }
    const lista = [...agrupado.values()].sort(
      (a, b) => a.puerto - b.puerto || a.protocolo.localeCompare(b.protocolo) || a.pid - b.pid,
    );
    await this.anotarOrigen(lista);
    return lista;
  }

  /** Última inspección de cada PID (se reutiliza mientras su hora de creación sea la misma). */
  private readonly inspecciones = new Map<number, InfoProceso>();

  /**
   * Inspecciona los PIDs (con caché por PID y hora de creación de la tabla). Un fallo deja el
   * PID sin datos: nunca se inventa un origen.
   */
  private async inspeccionarPids(
    pids: number[],
    creados: ReadonlyMap<number, string | null> = new Map(),
  ): Promise<Map<number, InfoProceso>> {
    const res = new Map<number, InfoProceso>();
    if (!this.d.inspeccionar || pids.length === 0) return res;
    const faltan: number[] = [];
    for (const pid of pids) {
      const previa = this.inspecciones.get(pid);
      const creado = creados.get(pid);
      if (previa && previa.creado !== null && creado != null && previa.creado === creado) {
        res.set(pid, previa);
      } else {
        faltan.push(pid);
      }
    }
    if (faltan.length > 0) {
      try {
        const nuevas = await this.d.inspeccionar(faltan);
        for (const [pid, i] of nuevas) {
          if (!faltan.includes(pid)) continue;
          res.set(pid, i);
          this.inspecciones.set(pid, i);
        }
      } catch {
        // Sin inspección no hay origen; la alerta lo dice de forma neutra.
      }
    }
    // La caché no crece sin límite: solo quedan los PIDs que se acaban de mirar.
    for (const pid of [...this.inspecciones.keys()])
      if (!pids.includes(pid)) this.inspecciones.delete(pid);
    return res;
  }

  /** Origen (de WolfCore Dev o no, permisos, sesión anterior) a partir de una inspección. */
  private origenDe(i: InfoProceso): OrigenProceso {
    const bin = this.d.carpetaBin;
    const ruta = i.ruta;
    const deWolfcore = ruta === null || !bin ? null : rutaDentroDe(bin, ruta);
    const deSesionAnterior =
      ruta !== null &&
      i.creado !== null &&
      (this.d.anteriores?.() ?? []).some(
        (a) =>
          a.pid === i.pid && a.creado === i.creado && a.ruta.toLowerCase() === ruta.toLowerCase(),
      );
    return { deWolfcore, privilegio: i.privilegio, deSesionAnterior };
  }

  /** Añade `origen` a los procesos no propios con nombre de un servidor de WolfCore Dev. */
  private async anotarOrigen(lista: PuertoEnUso[]): Promise<void> {
    const candidatos = lista.filter(
      (p) => !p.propio && SERVIDORES_WOLFCORE.has(normalizar(p.nombre)),
    );
    if (candidatos.length === 0 || !this.d.inspeccionar) return;
    const pids = [...new Set(candidatos.map((p) => p.pid))];
    const infos = await this.inspeccionarPids(
      pids,
      new Map(candidatos.map((p) => [p.pid, p.creado])),
    );
    for (const p of candidatos) {
      const i = infos.get(p.pid);
      // Si la hora de la inspección no es la de la tabla, el PID cambió entre las dos lecturas.
      if (i && (p.creado === null || i.creado === p.creado)) p.origen = this.origenDe(i);
    }
  }

  /**
   * ¿Se puede ofrecer finalizarlo con permiso de administrador? Solo un servidor de WolfCore Dev
   * cuyo ejecutable (por ruta completa, con el mismo nombre) está dentro de `bin/`, que la app no
   * puede finalizar (elevado, de otra cuenta o sin token legible) y del que se sabe la hora exacta.
   */
  private esElevable(nombre: string, i: InfoProceso): boolean {
    const bin = this.d.carpetaBin;
    return (
      this.d.finalizarElevado !== undefined &&
      !!bin &&
      i.privilegio !== 'usuario' &&
      i.ruta !== null &&
      i.creadoExacto !== null &&
      SERVIDORES_WOLFCORE.has(normalizar(nombre)) &&
      normalizar(nombreArchivoDeRuta(i.ruta)) === normalizar(nombre) &&
      rutaDentroDe(bin, i.ruta)
    );
  }

  /** Nombre actual del proceso (tasklist), o null si no existe. */
  private nombreDe(pid: number): Promise<string | null> {
    return this.sistema.nombreDe(pid);
  }

  /**
   * Finaliza un proceso ajeno que ocupa un puerto. `confirmacion` debe ser su nombre (sin
   * distinguir mayúsculas, con o sin `.exe`). Nunca toca los PIDs bajos, la lista del sistema,
   * la propia aplicación ni su padre; los procesos propios (o si no se puede saber si lo son)
   * solo con `forzar`. Con `creado`, la hora de creación debe seguir siendo la de la lista.
   */
  async finalizarProceso(
    pid: number,
    confirmacion: string,
    o: OpcionesFinalizar = {},
  ): Promise<{ pid: number; nombre: string }> {
    if (!Number.isSafeInteger(pid) || pid < 0)
      throw new ErrorWolf('herramientas.pid_invalido', 'El PID no es válido.');
    if (pid < PID_MINIMO)
      throw new ErrorWolf(
        'herramientas.pid_sistema',
        `El PID ${pid} es del sistema y no se puede finalizar.`,
        { pid },
      );
    if (pid === this.pidApp || pid === this.pidPadre) {
      throw new ErrorWolf(
        'herramientas.proceso_propio',
        'No se puede finalizar WolfCore Dev ni el proceso que lo inició.',
      );
    }
    const nombre = await this.nombreDe(pid);
    if (nombre === null) {
      throw new ErrorWolf('herramientas.proceso_inexistente', `El proceso ${pid} ya no existe.`, {
        pid,
      });
    }
    if (LISTA_NEGRA.has(normalizar(nombre))) {
      throw new Error(`${nombre} es un proceso del sistema y no se puede finalizar.`);
    }
    if (typeof confirmacion !== 'string' || normalizar(confirmacion) !== normalizar(nombre)) {
      throw new Error(
        `La confirmación no coincide: escriba el nombre del proceso (${nombre}) para finalizarlo.`,
      );
    }
    if (!o.forzar) {
      const tabla = await this.tablaProcesos();
      // Sin la tabla no se ve si desciende de un proceso propio: no se arriesga.
      if (!tabla) {
        throw new Error(
          `No se pudo comprobar si ${nombre} (PID ${pid}) es un proceso de WolfCore Dev; use "forzar" para finalizarlo igualmente.`,
        );
      }
      if (this.propios(tabla).has(pid)) {
        throw new Error(
          `${nombre} (PID ${pid}) es un proceso de WolfCore Dev. Deténgalo desde su servicio o proyecto, o use "forzar".`,
        );
      }
    }
    // Justo antes de matar: el PID pudo quedar libre y reutilizarse por otro proceso.
    const ahora = await this.nombreDe(pid);
    if (ahora === null) {
      throw new ErrorWolf('herramientas.proceso_inexistente', `El proceso ${pid} ya no existe.`, {
        pid,
      });
    }
    if (normalizar(ahora) !== normalizar(nombre)) {
      throw new Error(`El PID ${pid} ahora pertenece a otro proceso (${ahora}); no se finalizó.`);
    }
    // Mismo nombre no basta: otro node.exe pudo heredar el PID desde que se listó.
    if (o.creado !== undefined && (await this.inicioProceso(pid)) !== o.creado) {
      throw new Error('El proceso cambió; actualice la lista.');
    }
    const r = await this.sistema.finalizar(pid);
    if (r.codigo !== 0) {
      const detalle = `${r.stderr}${r.stdout}`.trim();
      // ¿Acceso denegado? Lo dice la inspección (elevado, otra cuenta o sin token legible), no el
      // texto de taskkill, que cambia con el idioma de Windows (el texto queda solo de respaldo).
      const info = (await this.inspeccionarPids([pid])).get(pid);
      const denegado =
        (info !== undefined && info.privilegio !== 'usuario') ||
        /denegado|denied|refus|verweigert|negato/i.test(detalle);
      if (denegado) {
        const elevable = info !== undefined && this.esElevable(nombre, info);
        throw new ErrorWolf(
          'procesos.acceso_denegado',
          `No se pudo finalizar ${nombre} (PID ${pid}): acceso denegado. Corre con permisos de administrador o de otra cuenta.`,
          { pid, nombre, elevable: elevable ? 1 : 0 },
        );
      }
      throw new Error(
        `No se pudo finalizar ${nombre} (PID ${pid})${detalle ? `: ${detalle}` : '.'}`,
      );
    }
    return { pid, nombre };
  }

  /**
   * «Finalizar con permisos de administrador» (P6b), tras un acceso denegado. Solo para un
   * servidor de WolfCore Dev cuyo ejecutable está dentro de `bin/` (ver `esElevable`), con el
   * nombre escrito como confirmación, la hora de creación de la lista y `confirmado === true`.
   *
   * Antes de pedir el UAC se identifica el proceso por PID, ruta completa y hora de creación; al
   * proceso elevado solo le llegan esos tres datos, que vuelve a comprobar (ver
   * `scriptFinalizarElevado`). Si algo cambió, no se toca nada.
   */
  async finalizarProcesoElevado(
    pid: number,
    confirmacion: string,
    o: OpcionesFinalizarElevado,
  ): Promise<{ pid: number; nombre: string }> {
    if (o?.confirmado !== true) {
      throw new ErrorWolf(
        'procesos.sin_confirmar',
        'Falta la confirmación para finalizar el proceso con permisos de administrador.',
      );
    }
    if (!Number.isSafeInteger(pid) || pid < 0)
      throw new ErrorWolf('herramientas.pid_invalido', 'El PID no es válido.');
    if (pid < PID_MINIMO)
      throw new ErrorWolf(
        'herramientas.pid_sistema',
        `El PID ${pid} es del sistema y no se puede finalizar.`,
        { pid },
      );
    if (pid === this.pidApp || pid === this.pidPadre) {
      throw new ErrorWolf(
        'herramientas.proceso_propio',
        'No se puede finalizar WolfCore Dev ni el proceso que lo inició.',
      );
    }
    if (!this.d.finalizarElevado || !this.d.inspeccionar || !this.d.carpetaBin) {
      throw new ErrorWolf(
        'procesos.elevado_no_disponible',
        'Finalizar con permisos de administrador no está disponible aquí.',
      );
    }
    const nombre = await this.nombreDe(pid);
    if (nombre === null) {
      throw new ErrorWolf('herramientas.proceso_inexistente', `El proceso ${pid} ya no existe.`, {
        pid,
      });
    }
    if (typeof confirmacion !== 'string' || normalizar(confirmacion) !== normalizar(nombre)) {
      throw new Error(
        `La confirmación no coincide: escriba el nombre del proceso (${nombre}) para finalizarlo.`,
      );
    }
    const cambio = (): ErrorWolf =>
      new ErrorWolf(
        'procesos.elevado_cambio',
        `El proceso ${pid} cambió desde que se listó; no se finalizó nada. Actualice la lista.`,
        { pid },
      );
    if (typeof o.creado !== 'string' || o.creado === '') throw cambio();
    // Inspección fresca (sin caché): ruta completa, hora de creación y permisos de AHORA.
    this.inspecciones.delete(pid);
    const info = (await this.inspeccionarPids([pid])).get(pid);
    if (!info) {
      throw new ErrorWolf('herramientas.proceso_inexistente', `El proceso ${pid} ya no existe.`, {
        pid,
      });
    }
    if (info.creado !== o.creado) throw cambio();
    if (!this.esElevable(nombre, info)) {
      throw new ErrorWolf(
        'procesos.no_elevable',
        `${nombre} (PID ${pid}) no es un servidor de WolfCore Dev que haga falta finalizar con permisos de administrador.`,
        { pid, nombre },
      );
    }
    const res = await this.d.finalizarElevado({
      pid,
      ruta: info.ruta!,
      creadoExacto: info.creadoExacto!,
    });
    this.inspecciones.delete(pid);
    switch (res) {
      case 'finalizado':
        return { pid, nombre };
      case 'cancelado':
        throw new ErrorWolf(
          'procesos.elevado_cancelado',
          'Se canceló el permiso de administrador; no se finalizó nada.',
        );
      case 'tiempo':
        throw new ErrorWolf(
          'procesos.elevado_tiempo',
          'Nadie aceptó el permiso de administrador a tiempo; no se finalizó nada.',
        );
      case 'cambio':
        throw cambio();
      case 'inexistente':
        throw new ErrorWolf('herramientas.proceso_inexistente', `El proceso ${pid} ya no existe.`, {
          pid,
        });
      case 'denegado':
        throw new ErrorWolf(
          'procesos.elevado_no_disponible',
          'Finalizar con permisos de administrador no está disponible aquí.',
        );
      default:
        throw new ErrorWolf(
          'procesos.elevado_fallo',
          `No se pudo finalizar ${nombre} (PID ${pid}) ni con permisos de administrador.`,
          { pid, nombre },
        );
    }
  }
}
