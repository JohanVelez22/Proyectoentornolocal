/**
 * Job Object de Windows para los procesos que deben morir con WolfCore Dev (los túneles: F8).
 *
 * Un Job con `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` mata a todos sus procesos cuando se cierra el
 * último handle del Job. El handle lo tiene solo WolfCore Dev, así que al cerrarse la app, o si se
 * cae (el sistema cierra los handles de un proceso que termina, también por la fuerza), el sistema
 * mata el árbol entero: el proceso asignado y todo lo que él lance después de la asignación.
 *
 * No hace falta administrador ni PowerShell: son cuatro llamadas a kernel32 por FFI con koffi
 * (binarios precompilados dentro del paquete). Si koffi no carga (empaquetado, antivirus), no
 * hay Job y el llamador sigue como antes: queda el barrido de huérfanos de `Tuneles`.
 * Fuera de Windows no hace nada.
 *
 * Límites conocidos (revisión de F8):
 * - B1: el Job solo cubre lo que nace DESPUÉS de la asignación. Un hijo que el proceso ya hubiera
 *   lanzado antes queda fuera; cloudflared, ngrok y Expose no lanzan hijos antes de que el
 *   supervisor los asigne (lo hace en cuanto tiene el PID).
 * - B7: un proceso ya metido en otro Job que no admita anidados (Windows anterior a 8) no se puede
 *   asignar: `asignar` devuelve false, el estado del túnel dice «sin atar» y queda el barrido de
 *   huérfanos de `Tuneles` al volver a abrir la app. Windows 10 y 11 sí admiten Jobs anidados.
 */
/** Lo que debe cumplir el proceso para que se asigne: el PID por sí solo se puede reciclar. */
export interface EsperadoProceso {
  /** Ruta del ejecutable que se lanzó. */
  ruta: string;
  /** Instante (ms) previo al lanzamiento: un proceso creado antes no es el que se lanzó. */
  desdeMs: number;
}

export interface JobDeLaApp {
  /**
   * Mete el proceso (por su PID) en el Job. Con `esperado` comprueba, sobre el handle ya abierto,
   * la ruta del ejecutable y la hora de creación: si el PID se reutilizó por otro proceso, o no se
   * puede confirmar, no asigna y devuelve false. Sin `esperado` solo asigna (pruebas).
   */
  asignar(pid: number, esperado?: EsperadoProceso): boolean;
  /** Por qué no se pudo atar ese PID la última vez (para el log del proceso); null si se ató. */
  motivo(pid: number): string | null;
  /** Cierra los handles: el sistema mata lo que quede en los Jobs. */
  cerrar(): void;
}

/** Las llamadas a kernel32 que usa el Job (se sustituyen en las pruebas). */
export interface Kernel32Job {
  crearJob(): unknown;
  limitarAlCerrar(job: unknown, soloElProceso?: boolean): boolean;
  abrirProceso(pid: number): unknown;
  /** Ruta del ejecutable y hora de creación (ms desde 1970) del proceso abierto; null si no se lee. */
  infoProceso(proceso: unknown): { ruta: string | null; creadoMs: number | null };
  asignarProceso(job: unknown, proceso: unknown): boolean;
  cerrarHandle(h: unknown): void;
  /** Código de Windows de la última llamada fallida (GetLastError), solo para el diagnóstico. */
  ultimoError?(): number;
}

const JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE = 0x2000;
/** Los hijos del proceso nacen fuera del Job: solo muere él (la consola, no lo que se abrió desde ella). */
const JOB_OBJECT_LIMIT_SILENT_BREAKAWAY_OK = 0x1000;
const JOB_OBJECT_EXTENDED_LIMIT_INFORMATION = 9;
const PROCESS_SET_QUOTA = 0x0100;
const PROCESS_TERMINATE = 0x0001;
const PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
/** FILETIME (100 ns desde 1601) a ms desde 1970. */
const FILETIME_A_UNIX_MS = 11_644_473_600_000n;
/** Tolerancia entre el reloj de Node y la hora de creación que anota el sistema. */
export const TOLERANCIA_CREACION_MS = 2000;

/** Tamaño de JOBOBJECT_EXTENDED_LIMIT_INFORMATION: 144 bytes en 64 bits, 112 en 32. */
export const tamanoInfoLimite = (arch: string = process.arch): number =>
  arch === 'ia32' || arch === 'arm' ? 112 : 144;

/** La estructura con solo `LimitFlags` (desplazamiento 16 en ambas) puesto. */
export function infoLimiteAlCerrar(
  arch: string = process.arch,
  soloElProceso: boolean = false,
): Buffer {
  const b = Buffer.alloc(tamanoInfoLimite(arch));
  b.writeUInt32LE(
    JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE | (soloElProceso ? JOB_OBJECT_LIMIT_SILENT_BREAKAWAY_OK : 0),
    16,
  );
  return b;
}

/** kernel32 por koffi. Lanza si koffi o la librería no cargan. */
export async function cargarKernel32(): Promise<Kernel32Job> {
  const mod = (await import('koffi')) as unknown as { default?: unknown };
  const koffi = (mod.default ?? mod) as {
    load(n: string): { func(firma: string): (...a: unknown[]) => unknown };
  };
  const k = koffi.load('kernel32.dll');
  const CreateJobObjectW = k.func('void * __stdcall CreateJobObjectW(void *a, const char16_t *n)');
  const SetInformationJobObject = k.func(
    'int __stdcall SetInformationJobObject(void *j, int c, void *i, uint32 t)',
  );
  const OpenProcess = k.func('void * __stdcall OpenProcess(uint32 a, int h, uint32 p)');
  const AssignProcessToJobObject = k.func(
    'int __stdcall AssignProcessToJobObject(void *j, void *p)',
  );
  const CloseHandle = k.func('int __stdcall CloseHandle(void *h)');
  const GetLastError = k.func('uint32 __stdcall GetLastError()');
  const QueryFullProcessImageNameW = k.func(
    'int __stdcall QueryFullProcessImageNameW(void *h, uint32 f, void *b, _Inout_ uint32 *n)',
  );
  const GetProcessTimes = k.func(
    'int __stdcall GetProcessTimes(void *h, void *c, void *e, void *k, void *u)',
  );
  return {
    crearJob: () => CreateJobObjectW(null, null),
    limitarAlCerrar: (job, soloElProceso) =>
      SetInformationJobObject(
        job,
        JOB_OBJECT_EXTENDED_LIMIT_INFORMATION,
        infoLimiteAlCerrar(process.arch, soloElProceso),
        tamanoInfoLimite(),
      ) !== 0,
    abrirProceso: (pid) =>
      OpenProcess(
        PROCESS_SET_QUOTA | PROCESS_TERMINATE | PROCESS_QUERY_LIMITED_INFORMATION,
        0,
        pid,
      ),
    infoProceso: (proceso) => {
      let ruta: string | null = null;
      const buf = Buffer.alloc(2 * 32768);
      const largo = [32768];
      if (QueryFullProcessImageNameW(proceso, 0, buf, largo) !== 0) {
        // Hasta el primer NUL: no se fía de que el largo vuelva actualizado.
        const texto = buf.toString('utf16le');
        ruta = texto.slice(0, texto.indexOf('\0') < 0 ? texto.length : texto.indexOf('\0'));
      }
      let creadoMs: number | null = null;
      const c = Buffer.alloc(8);
      if (GetProcessTimes(proceso, c, Buffer.alloc(8), Buffer.alloc(8), Buffer.alloc(8)) !== 0) {
        creadoMs = Number(c.readBigUInt64LE(0) / 10_000n - FILETIME_A_UNIX_MS);
      }
      return { ruta, creadoMs };
    },
    asignarProceso: (job, proceso) => AssignProcessToJobObject(job, proceso) !== 0,
    cerrarHandle: (h) => void CloseHandle(h),
    ultimoError: () => Number(GetLastError()),
  };
}

const normalizar = (r: string): string => r.replace(/\//g, '\\').toLowerCase();

/**
 * ¿Es el proceso que se lanzó? La ruta DEBE poder leerse y ser la misma: sin ella no se asigna. La
 * hora de creación es una comprobación extra (si se lee, no puede ser anterior al lanzamiento).
 */
export function esElProceso(
  info: { ruta: string | null; creadoMs: number | null },
  esperado: EsperadoProceso,
): boolean {
  if (info.ruta === null || normalizar(info.ruta) !== normalizar(esperado.ruta)) return false;
  if (info.creadoMs !== null && info.creadoMs < esperado.desdeMs - TOLERANCIA_CREACION_MS) {
    return false;
  }
  return true;
}

export interface OpcionesJob {
  /** Solo muere el proceso asignado; lo que él lance queda fuera del Job. */
  soloElProceso?: boolean;
  /** Solo para pruebas: el kernel32 falso o el que falla. */
  cargar?: () => Promise<Kernel32Job>;
  /** Solo para pruebas: fuerza el sistema. */
  plataforma?: NodeJS.Platform;
}

/** Crea el Job de la app; null si no es Windows o si no se pudo crear (nunca lanza). */
export async function crearJobDeLaApp(o: OpcionesJob = {}): Promise<JobDeLaApp | null> {
  if ((o.plataforma ?? process.platform) !== 'win32') return null;
  let k: Kernel32Job;
  let job: unknown;
  try {
    k = await (o.cargar ?? cargarKernel32)();
    job = k.crearJob();
    if (!job) return null;
    if (!k.limitarAlCerrar(job, o.soloElProceso)) {
      k.cerrarHandle(job);
      return null;
    }
  } catch {
    return null;
  }
  let abierto = true;
  /** Jobs propios de procesos que el compartido rechazó: se cierran con la app, como él. */
  const propios: unknown[] = [];
  const motivos = new Map<number, string>();
  const codigo = (): string => {
    try {
      return String(k.ultimoError?.() ?? '?');
    } catch {
      return '?';
    }
  };
  /**
   * Un Job vacío acepta cualquier proceso: queda anidado bajo los Jobs que ya tenga (los que pone
   * Windows o libuv). El compartido, en cambio, solo acepta procesos de su misma jerarquía: un
   * proceso que nació en otra (p. ej. lanzado por el lanzador oculto) puede no caber en él.
   */
  const asignarEnPropio = (proceso: unknown): boolean => {
    const nuevo = k.crearJob();
    if (!nuevo) return false;
    if (!k.limitarAlCerrar(nuevo, o.soloElProceso) || !k.asignarProceso(nuevo, proceso)) {
      k.cerrarHandle(nuevo);
      return false;
    }
    propios.push(nuevo);
    return true;
  };
  return {
    asignar(pid, esperado) {
      if (!abierto || !Number.isInteger(pid) || pid <= 4) return false;
      motivos.delete(pid);
      try {
        const proceso = k.abrirProceso(pid);
        if (!proceso) {
          motivos.set(pid, `OpenProcess falló (código de Windows ${codigo()})`);
          return false;
        }
        try {
          if (esperado) {
            const info = k.infoProceso(proceso);
            if (!esElProceso(info, esperado)) {
              motivos.set(
                pid,
                `el PID ${pid} no es el proceso lanzado (ruta ${info.ruta ?? 'ilegible'}, creado ${
                  info.creadoMs === null ? 'desconocido' : new Date(info.creadoMs).toISOString()
                })`,
              );
              return false;
            }
          }
          if (k.asignarProceso(job, proceso)) return true;
          const primero = codigo();
          if (asignarEnPropio(proceso)) return true;
          motivos.set(
            pid,
            `AssignProcessToJobObject falló (código de Windows ${primero}; en un Job propio, ${codigo()})`,
          );
          return false;
        } finally {
          k.cerrarHandle(proceso);
        }
      } catch (e) {
        motivos.set(pid, `error al atar: ${e instanceof Error ? e.message : String(e)}`);
        return false;
      }
    },
    motivo(pid) {
      return motivos.get(pid) ?? null;
    },
    cerrar() {
      if (!abierto) return;
      abierto = false;
      for (const h of [job, ...propios.splice(0)]) {
        try {
          k.cerrarHandle(h);
        } catch {
          // ya cerrado
        }
      }
    },
  };
}
