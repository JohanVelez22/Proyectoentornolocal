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
 */
export interface JobDeLaApp {
  /** Mete el proceso (por su PID, que debe ser nuestro) en el Job. false si no se pudo. */
  asignar(pid: number): boolean;
  /** Cierra el handle: el sistema mata lo que quede en el Job. */
  cerrar(): void;
}

/** Las llamadas a kernel32 que usa el Job (se sustituyen en las pruebas). */
export interface Kernel32Job {
  crearJob(): unknown;
  limitarAlCerrar(job: unknown): boolean;
  abrirProceso(pid: number): unknown;
  asignarProceso(job: unknown, proceso: unknown): boolean;
  cerrarHandle(h: unknown): void;
}

const JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE = 0x2000;
const JOB_OBJECT_EXTENDED_LIMIT_INFORMATION = 9;
const PROCESS_SET_QUOTA = 0x0100;
const PROCESS_TERMINATE = 0x0001;

/** Tamaño de JOBOBJECT_EXTENDED_LIMIT_INFORMATION: 144 bytes en 64 bits, 112 en 32. */
export const tamanoInfoLimite = (arch: string = process.arch): number =>
  arch === 'ia32' || arch === 'arm' ? 112 : 144;

/** La estructura con solo `LimitFlags` (desplazamiento 16 en ambas) puesto. */
export function infoLimiteAlCerrar(arch: string = process.arch): Buffer {
  const b = Buffer.alloc(tamanoInfoLimite(arch));
  b.writeUInt32LE(JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE, 16);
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
  return {
    crearJob: () => CreateJobObjectW(null, null),
    limitarAlCerrar: (job) =>
      SetInformationJobObject(
        job,
        JOB_OBJECT_EXTENDED_LIMIT_INFORMATION,
        infoLimiteAlCerrar(),
        tamanoInfoLimite(),
      ) !== 0,
    abrirProceso: (pid) => OpenProcess(PROCESS_SET_QUOTA | PROCESS_TERMINATE, 0, pid),
    asignarProceso: (job, proceso) => AssignProcessToJobObject(job, proceso) !== 0,
    cerrarHandle: (h) => void CloseHandle(h),
  };
}

export interface OpcionesJob {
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
    if (!k.limitarAlCerrar(job)) {
      k.cerrarHandle(job);
      return null;
    }
  } catch {
    return null;
  }
  let abierto = true;
  return {
    asignar(pid) {
      if (!abierto || !Number.isInteger(pid) || pid <= 4) return false;
      try {
        const proceso = k.abrirProceso(pid);
        if (!proceso) return false;
        try {
          return k.asignarProceso(job, proceso);
        } finally {
          k.cerrarHandle(proceso);
        }
      } catch {
        return false;
      }
    },
    cerrar() {
      if (!abierto) return;
      abierto = false;
      try {
        k.cerrarHandle(job);
      } catch {
        // ya cerrado
      }
    },
  };
}
