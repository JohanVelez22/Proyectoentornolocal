import type { CodigoError } from '../../errores';
import { PROCESO_DESCONOCIDO, type RangoPuertos } from '../../plataforma/tipos';
import type {
  DepsDoctor,
  Evidencia,
  HallazgoInterno,
  Reparacion,
  ResultadoReparacion,
} from '../tipos';
import {
  enRango,
  fallo,
  pidsPropios,
  puertoAlternativo,
  puertosDeServicios,
  segunEscritura,
  sigueOcupado,
  YA_RESUELTO,
  type PuertoServicio,
} from './comun';

/** Servicio de Windows de IIS (World Wide Web Publishing). */
const SERVICIO_IIS = 'W3SVC';

type Ocupante = 'flyenv' | 'xampp' | 'skype' | 'iis' | 'http_sys' | 'mismo' | 'huerfano' | 'otro';

const PROGRAMA: Record<Ocupante, string> = {
  flyenv: 'FlyEnv',
  xampp: 'XAMPP',
  skype: 'Skype',
  iis: 'IIS',
  http_sys: 'http.sys',
  mismo: '',
  huerfano: '',
  otro: '',
};

const normalizar = (ruta: string): string =>
  ruta.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
/**
 * ¿El ejecutable es de la carpeta de datos de WolfCore Dev (su PHP, su MySQL…)? Entonces el
 * proceso es un resto propio que quedó suelto (un cierre brusco): se puede cerrar sin tocar nada
 * ajeno. Se compara sin distinguir mayúsculas: en Windows la misma ruta puede venir de las dos.
 */
/** Ruta completa del programa; `procesoVivo` solo trae su nombre, y con él no se sabe de quién es. */
async function rutaDe(d: DepsDoctor, pid: number): Promise<string> {
  const ruta = await d.plataforma.rutaProceso?.(pid).catch(() => null);
  return ruta || ((await d.plataforma.procesoVivo(pid)).ejecutable ?? '');
}

export function esEjecutablePropio(ejecutable: string, carpetaDatos: string): boolean {
  if (!ejecutable || !carpetaDatos) return false;
  const base = normalizar(carpetaDatos);
  return base !== '' && normalizar(ejecutable).startsWith(`${base}/`);
}

/**
 * Servicios que son un programa suelto (Ollama, Mailpit…): si el dueño del puerto es ese mismo
 * programa abierto fuera de WolfCore Dev, no es un conflicto con «otro programa».
 */
const DEMONIOS_SUELTOS: ReadonlySet<string> = new Set(['ollama', 'mailpit', 'meilisearch']);
const esElMismoPrograma = (nombre: string, servicio: string): boolean =>
  DEMONIOS_SUELTOS.has(servicio) && nombre.replace(/\.exe$/i, '').toLowerCase() === servicio;

/** Reconoce al dueño por el nombre del proceso o la ruta de su ejecutable. */
function reconocer(
  dueno: { pid: number; nombre: string },
  ejecutable: string,
  iis: boolean,
  servicio: string,
) {
  const texto = `${dueno.nombre} ${ejecutable}`;
  if (/flyenv|phpwebstudy/i.test(texto)) return 'flyenv';
  if (/xampp/i.test(texto)) return 'xampp';
  if (/skype/i.test(texto)) return 'skype';
  // El puerto de http.sys (driver del sistema) figura a nombre del proceso System (PID 4).
  if (dueno.pid === 4 || /^system$/i.test(dueno.nombre)) return iis ? 'iis' : 'http_sys';
  if (esElMismoPrograma(dueno.nombre, servicio)) return 'mismo';
  return 'otro';
}

/** Hallazgo + reparación "cambiar el puerto propio" (o solo informa si no se puede). */
async function conCambioDePuerto(
  d: DepsDoctor,
  base: Omit<HallazgoInterno, 'reparacion' | 'aplicar'>,
  ps: PuertoServicio,
  o: {
    rangos: RangoPuertos[];
    evitar: number[];
    comandoManual?: string;
    /** ¿Ya no hace falta? (se consulta justo antes de actuar). */
    resuelto: () => Promise<boolean>;
  },
): Promise<HallazgoInterno> {
  const comando = o.comandoManual === undefined ? {} : { comandoManual: o.comandoManual };
  if (!d.puertoCambiable(ps.servicio)) {
    return {
      ...base,
      reparacion: {
        id: 'cambiar-puerto',
        codigo: 'doctor.reparaciones.puerto_manual',
        requiereAdmin: false,
        soloInforma: true,
        ...comando,
      },
    };
  }
  const alternativo = await puertoAlternativo(d, ps.puerto, o);
  const h: HallazgoInterno = {
    ...base,
    datos: { ...base.datos, ...(alternativo === null ? {} : { alternativo }) },
    reparacion: {
      id: 'cambiar-puerto',
      codigo: 'doctor.reparaciones.cambiar_puerto',
      requiereAdmin: false,
      soloInforma: alternativo === null,
      ...comando,
    },
  };
  if (alternativo === null) return h;
  h.aplicar = async (): Promise<ResultadoReparacion> => {
    try {
      if (await o.resuelto()) return YA_RESUELTO;
      // Si el elegido se ocupó mientras tanto, se busca otro.
      const p = (await d.probarPuerto(alternativo))
        ? alternativo
        : await puertoAlternativo(d, ps.puerto, o);
      if (p === null) return { ok: false, codigo: 'doctor.sin_puerto_libre' };
      await d.cambiarPuerto(ps.servicio, p);
      return { ok: true };
    } catch (e) {
      return fallo(e);
    }
  };
  return h;
}

/** Puertos propios ocupados por otro programa (IIS/http.sys, FlyEnv, XAMPP, Skype…). */
export async function revisarPuertos(d: DepsDoctor): Promise<HallazgoInterno[]> {
  const propios = await puertosDeServicios(d);
  if (propios.length === 0) return [];
  const duenos = await d.plataforma.duenosDePuertos(propios.map((p) => p.puerto));
  if (duenos.size === 0) return [];
  const nuestros = await pidsPropios(d);
  const enMarcha = new Set(
    (await d.servicios()).filter((s) => s.estado === 'encendido').map((s) => s.id as string),
  );
  let rangos: RangoPuertos[] = [];
  try {
    rangos = await d.plataforma.rangosReservados('tcp');
  } catch {
    rangos = [];
  }
  const ocupados = [...duenos.keys(), ...propios.map((p) => p.puerto)];
  let iis: boolean | null = null;
  const res: HallazgoInterno[] = [];
  for (const ps of propios) {
    const dueno = duenos.get(ps.puerto);
    if (!dueno || nuestros.has(dueno.pid)) continue;
    // Tras recargar, Windows deja el puerto a nombre de un proceso que ya terminó: si el servicio
    // propio está en marcha, el puerto es suyo y no hay ningún programa ajeno.
    const deQuien = ps.servicio === 'https' ? 'nginx' : ps.servicio;
    if (dueno.nombre === PROCESO_DESCONOCIDO && enMarcha.has(deQuien)) continue;
    const ejecutable = await rutaDe(d, dueno.pid);
    if (iis === null && (dueno.pid === 4 || /^system$/i.test(dueno.nombre))) {
      const [w3] = await d.plataforma.serviciosSistema([SERVICIO_IIS]);
      iis = w3?.estado === 'corriendo';
    }
    const reconocido = reconocer(dueno, ejecutable, iis === true, ps.servicio);
    const quien: Ocupante =
      reconocido === 'otro' && esEjecutablePropio(ejecutable, d.carpetaDatos)
        ? 'huerfano'
        : reconocido;
    const base = {
      id: `puertos:${ps.puerto}`,
      revision: 'puertos' as const,
      // Un programa suelto ya abierto fuera de WolfCore Dev no es una avería: se informa.
      gravedad: quien === 'mismo' ? ('info' as const) : ('error' as const),
      codigo: `doctor.puerto_${quien === 'otro' ? 'ocupado' : quien}` as CodigoError,
      datos: {
        puerto: ps.puerto,
        servicio: ps.servicio,
        ...(quien === 'otro' || quien === 'huerfano'
          ? { proceso: dueno.nombre }
          : { programa: quien === 'mismo' ? dueno.nombre : PROGRAMA[quien] }),
      },
      evidencia: {
        codigo: (ejecutable ? 'puerto_dueno_exe' : 'puerto_dueno') as Evidencia['codigo'],
        datos: {
          puerto: ps.puerto,
          proceso: dueno.nombre,
          pid: dueno.pid,
          ...(ejecutable ? { ejecutable } : {}),
        },
      },
    };
    const resuelto = async (): Promise<boolean> => !(await sigueOcupado(d, ps.puerto));
    if (quien === 'iis') {
      // Detener IIS o, como alternativa, mover el puerto propio.
      const mover = await conCambioDePuerto(d, base, ps, { rangos, evitar: ocupados, resuelto });
      const reparacion: Reparacion = {
        id: 'detener-w3svc',
        codigo: 'doctor.reparaciones.detener_iis',
        requiereAdmin: true,
        soloInforma: false,
        comandoManual: d.plataforma.comandoManual({
          tipo: 'detener-servicio',
          nombre: SERVICIO_IIS,
        }),
      };
      res.push({
        ...base,
        datos: mover.datos,
        reparacion,
        ...(mover.aplicar && mover.reparacion
          ? { alternativa: mover.reparacion, aplicarAlternativa: mover.aplicar }
          : {}),
        aplicar: async () => {
          try {
            if (await resuelto()) return YA_RESUELTO;
            return segunEscritura(await d.plataforma.detenerServicioSistema(SERVICIO_IIS));
          } catch (e) {
            return fallo(e);
          }
        },
      });
      continue;
    }
    if (quien === 'huerfano') {
      // Un proceso propio suelto (de la carpeta de datos): se cierra y el servicio se vuelve a
      // encender. Justo antes se comprueba otra vez que el PID sigue siendo ese ejecutable.
      res.push({
        ...base,
        reparacion: {
          id: 'cerrar-huerfano',
          codigo: 'doctor.reparaciones.cerrar_huerfano',
          requiereAdmin: false,
          soloInforma: false,
        },
        aplicar: async () => {
          try {
            if (await resuelto()) return YA_RESUELTO;
            const vivo = await d.plataforma.procesoVivo(dueno.pid);
            if (!vivo.vivo || !esEjecutablePropio(await rutaDe(d, dueno.pid), d.carpetaDatos)) {
              return (await resuelto())
                ? YA_RESUELTO
                : { ok: false, codigo: 'doctor.reparacion_fallida' };
            }
            await d.plataforma.matarArbol(dueno.pid);
            if (ps.servicio !== 'https') await d.reintentarServicio(ps.servicio);
            return { ok: true };
          } catch (e) {
            return fallo(e);
          }
        },
      });
      continue;
    }
    // FlyEnv, XAMPP, Skype y los demás nunca se tocan: se mueve el puerto propio.
    res.push(await conCambioDePuerto(d, base, ps, { rangos, evitar: ocupados, resuelto }));
  }
  return res;
}

/** Puertos propios dentro de un rango reservado por Hyper-V, WSL o Docker. */
export async function revisarRangosReservados(d: DepsDoctor): Promise<HallazgoInterno[]> {
  const propios = await puertosDeServicios(d);
  if (propios.length === 0) return [];
  const rangos = await d.plataforma.rangosReservados('tcp');
  const res: HallazgoInterno[] = [];
  const comandoManual = d.plataforma.comandoManual({ tipo: 'liberar-rangos' });
  for (const ps of propios) {
    const r = enRango(ps.puerto, rangos);
    if (!r) continue;
    res.push(
      await conCambioDePuerto(
        d,
        {
          id: `rangos-reservados:${ps.puerto}`,
          revision: 'rangos-reservados',
          gravedad: 'error',
          codigo: 'doctor.puerto_reservado',
          datos: { puerto: ps.puerto, servicio: ps.servicio, desde: r.desde, hasta: r.hasta },
          evidencia: {
            codigo: 'rango_reservado',
            datos: { desde: r.desde, hasta: r.hasta, puerto: ps.puerto },
          },
        },
        ps,
        {
          rangos,
          evitar: propios.map((p) => p.puerto),
          comandoManual,
          resuelto: async () =>
            !enRango(ps.puerto, await d.plataforma.rangosReservados('tcp').catch(() => rangos)),
        },
      ),
    );
  }
  return res;
}
