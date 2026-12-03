import { ErrorWolf } from '../errores';
import type { Plataforma } from '../plataforma/tipos';
import type { Config } from '../tipos';
import { puertosFijos, NOMBRE_SERVICIO } from './definicion';
import { puertosConfigurados } from './instancias';

/**
 * Puertos de los servidores web (P4): el HTTP de Nginx, su HTTPS y el de Apache. Siempre se ligan
 * a 127.0.0.1. Nunca se da por sabido quién usa un puerto: si está ocupado se nombra al proceso
 * real (PID y nombre) y, si está libre, no se avisa de nada.
 */
export type CampoPuertoWeb = 'nginx-http' | 'nginx-https' | 'apache';

/** Puertos que se ofrecen en lugar de uno que no se puede usar (HTTP y HTTPS alternativos). */
export const ALTERNATIVOS_WEB: Record<CampoPuertoWeb, readonly number[]> = {
  'nginx-http': [8080, 8081, 8000, 8888, 8082],
  'nginx-https': [8443, 8444, 8445, 9443],
  apache: [8581, 8582, 8083, 8084],
};

export type ProblemaPuertoWeb =
  'rango' | 'privilegios' | 'misma_que_otra' | 'asignado' | 'reservado' | 'ocupado';

export interface ComprobacionPuertoWeb {
  puerto: number;
  campo: CampoPuertoWeb;
  /** Se puede usar tal cual. */
  valido: boolean;
  problema: ProblemaPuertoWeb | null;
  /** Otro servicio de WolfCore Dev que ya lo tiene (`asignado`). */
  otro: string | null;
  /** Proceso real que lo usa (`ocupado`). */
  ocupante: { pid: number; nombre: string } | null;
  /** Puerto libre que se propone en su lugar (nunca uno que falle por lo mismo). */
  propuesta: number | null;
}

export interface DepsPuertosWeb {
  plataforma: Pick<Plataforma, 'quienUsaPuerto'> &
    Partial<Pick<Plataforma, 'rangosReservados' | 'descendientes'>> & {
      puertoMinimoSinPrivilegios?(): number;
    };
  /** PIDs de los procesos propios del servicio que cambia de puerto (su maestro). */
  pidsPropios: () => number[];
}

/** Puerto válido en general: 80, 443 o 1024–65535. */
export const esPuertoWebPermitido = (p: number): boolean =>
  Number.isInteger(p) && (p === 80 || p === 443 || (p >= 1024 && p <= 65535));

/** Quién tiene cada puerto en la configuración (sin contar el propio campo que se cambia). */
export function asignacionesPuertos(cfg: Config, excepto: CampoPuertoWeb): Map<number, string> {
  const m = new Map<number, string>();
  const poner = (p: number, nombre: string): void => {
    if (!m.has(p)) m.set(p, nombre);
  };
  if (excepto !== 'nginx-http') poner(cfg.servicios.nginx.puerto, 'Nginx');
  if (excepto !== 'nginx-https') poner(cfg.https.puerto, 'Nginx (HTTPS)');
  if (excepto !== 'apache') poner(cfg.servicios.apache.puerto, 'Apache');
  poner(cfg.ftp.puerto, 'FTP');
  poner(cfg.mcp.puerto, 'MCP');
  poner(cfg.depuracion.puerto, 'Dumps');
  for (const f of puertosFijos(cfg)) {
    // El HTTPS ya está arriba; los rangos (FTP pasivo, PHP) se comprueban aparte.
    if (f.desde === f.hasta && f.nombre !== 'HTTPS') poner(f.desde, f.nombre);
  }
  for (const p of puertosConfigurados(cfg)) poner(p.puerto, NOMBRE_SERVICIO[p.servicio]);
  for (const [id, l] of Object.entries(cfg.servicios.localesIa)) poner(l.puerto, id);
  for (const s of cfg.sitios) {
    if (s.puertoProxy !== null) poner(s.puertoProxy, s.nombre);
    for (const p of s.procesos) if (p.puerto !== null) poner(p.puerto, s.nombre);
  }
  return m;
}

/** Nombre del servicio cuyo rango (FTP pasivo, PHP) contiene el puerto, si alguno. */
function rangoAsignado(cfg: Config, puerto: number, excepto: CampoPuertoWeb): string | null {
  void excepto;
  const r = puertosFijos(cfg).find(
    (f) => f.desde !== f.hasta && puerto >= f.desde && puerto <= f.hasta,
  );
  return r?.nombre ?? null;
}

/**
 * Comprueba un puerto web sin guardar nada. Orden: rango, privilegios del sistema, que no sea el
 * otro puerto web, que no lo tenga otro servicio de WolfCore Dev, que no esté reservado por el
 * sistema y que ningún proceso lo esté usando (el propio servicio no cuenta).
 */
export async function comprobarPuertoWeb(
  d: DepsPuertosWeb,
  cfg: Config,
  campo: CampoPuertoWeb,
  puerto: number,
  /** Puerto que quedaría en el otro campo de Nginx (HTTP↔HTTPS no pueden coincidir). */
  otroCampo?: number,
): Promise<ComprobacionPuertoWeb> {
  const base: ComprobacionPuertoWeb = {
    puerto,
    campo,
    valido: false,
    problema: null,
    otro: null,
    ocupante: null,
    propuesta: null,
  };
  const fallo = async (
    problema: ProblemaPuertoWeb,
    extra: Partial<ComprobacionPuertoWeb> = {},
  ): Promise<ComprobacionPuertoWeb> => ({
    ...base,
    ...extra,
    problema,
    propuesta: await proponerPuerto(d, cfg, campo, otroCampo),
  });

  if (!esPuertoWebPermitido(puerto)) return fallo('rango');
  const minimo = d.plataforma.puertoMinimoSinPrivilegios?.() ?? 1;
  if (puerto < minimo) return fallo('privilegios');
  if (otroCampo !== undefined && puerto === otroCampo) return fallo('misma_que_otra');
  const asignado = asignacionesPuertos(cfg, campo).get(puerto) ?? rangoAsignado(cfg, puerto, campo);
  if (asignado) return fallo('asignado', { otro: asignado });
  const rangos = await rangosReservados(d);
  if (rangos.some((r) => puerto >= r.desde && puerto <= r.hasta)) return fallo('reservado');
  const uso = await d.plataforma.quienUsaPuerto(puerto);
  if (uso && !(await esPropio(d, uso.pid))) return fallo('ocupado', { ocupante: uso });
  return { ...base, valido: true };
}

/** Lanza el `ErrorWolf` del catálogo que corresponde a una comprobación que no es válida. */
export function lanzarSiInvalido(c: ComprobacionPuertoWeb): void {
  if (c.valido) return;
  const alt = c.propuesta ?? undefined;
  switch (c.problema) {
    case 'rango':
      throw new ErrorWolf(
        'servicios.puerto_web_rango',
        'El puerto debe ser 80, 443 o un número entre 1024 y 65535.',
        { puerto: c.puerto },
      );
    case 'privilegios':
      throw new ErrorWolf(
        'servicios.puerto_privilegiado',
        `El puerto ${c.puerto} necesita permisos de administrador en este sistema y WolfCore Dev no los pide. Use el ${alt ?? 8080}.`,
        { puerto: c.puerto, alternativo: alt ?? 8080 },
      );
    case 'misma_que_otra':
      throw new ErrorWolf(
        'servicios.puerto_web_repetido',
        'El puerto HTTP y el HTTPS no pueden ser el mismo.',
        { puerto: c.puerto },
      );
    case 'asignado':
      throw new ErrorWolf(
        'servicios.puerto_asignado',
        `El puerto ${c.puerto} ya está asignado a ${c.otro ?? 'otro servicio'}.`,
        { puerto: c.puerto, otro: c.otro ?? '' },
      );
    case 'reservado':
      throw new ErrorWolf(
        'servicios.puerto_reservado_web',
        `El puerto ${c.puerto} está reservado por el sistema: elija otro.`,
        { puerto: c.puerto },
      );
    default:
      throw new ErrorWolf(
        'servicios.puerto_ocupado',
        `El puerto ${c.puerto} lo usa ${c.ocupante?.nombre ?? 'otro programa'} (PID ${c.ocupante?.pid ?? 0}).${alt === undefined ? '' : ` Use el puerto ${alt}.`}`,
        {
          puerto: c.puerto,
          pid: c.ocupante?.pid ?? 0,
          nombre: c.ocupante?.nombre ?? '',
          ...(alt === undefined ? {} : { alternativo: alt }),
        },
      );
  }
}

async function rangosReservados(d: DepsPuertosWeb): Promise<{ desde: number; hasta: number }[]> {
  try {
    const leer = d.plataforma.rangosReservados;
    return leer ? await leer.call(d.plataforma, 'tcp') : [];
  } catch {
    return [];
  }
}

/** ¿El PID es del propio servicio (su maestro o un hijo suyo)? */
async function esPropio(d: DepsPuertosWeb, pid: number): Promise<boolean> {
  const propios = d.pidsPropios().filter((p) => Number.isInteger(p) && p > 0);
  if (propios.includes(pid)) return true;
  if (propios.length === 0 || !d.plataforma.descendientes) return false;
  try {
    const hijos = await d.plataforma.descendientes(propios);
    return [...hijos.values()].some((l) => l.includes(pid));
  } catch {
    return false;
  }
}

/** Primer alternativo que cumpla todo lo demás (8080 / 8443 / …); null si ninguno sirve. */
async function proponerPuerto(
  d: DepsPuertosWeb,
  cfg: Config,
  campo: CampoPuertoWeb,
  otroCampo?: number,
): Promise<number | null> {
  const asignados = asignacionesPuertos(cfg, campo);
  const minimo = d.plataforma.puertoMinimoSinPrivilegios?.() ?? 1;
  const rangos = await rangosReservados(d);
  for (const p of ALTERNATIVOS_WEB[campo]) {
    if (p < minimo || p === otroCampo || asignados.has(p) || rangoAsignado(cfg, p, campo)) continue;
    if (rangos.some((r) => p >= r.desde && p <= r.hasta)) continue;
    const uso = await d.plataforma.quienUsaPuerto(p).catch(() => null);
    if (uso && !(await esPropio(d, uso.pid))) continue;
    return p;
  }
  return null;
}
