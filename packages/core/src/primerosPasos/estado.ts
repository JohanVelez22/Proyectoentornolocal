/**
 * Estado del asistente de primeros pasos en UNA llamada de solo lectura: qué hay instalado, si la
 * autoridad local es de confianza, quién ocupa los puertos web, qué se puede importar, la carpeta
 * de proyectos y cuántos sitios hay. Con esto el asistente marca lo que ya está hecho al
 * reabrirse (reabrir es seguro e idempotente) y decide si se abre solo en el primer arranque.
 *
 * Nada aquí escribe, arranca ni detiene: cada lectura que falla cae a un valor neutro.
 */
import type { CausaRespuesta } from './respuesta';
import type { VersionDisponible } from '../catalogo/catalogo';
import type { ProgramaAjeno } from '../importar/detectar';
import type { ServidorWeb } from '../tipos';
import {
  SERVICIOS_PRIMEROS_PASOS,
  versionPrimerosPasos,
  type ServicioPrimerosPasos,
} from './perfiles';

/** Pasos del asistente que dejan algo hecho en el equipo (el 0 y el 1 no instalan nada). */
export const PASOS_CON_CAMBIOS = ['servidor', 'stack', 'https', 'sitio'] as const;
export type PasoConCambios = (typeof PASOS_CON_CAMBIOS)[number];

export interface PuertoWeb {
  puerto: number;
  /** `nginx` (HTTP) o `https`. */
  uso: 'http' | 'https';
  /** Quién lo ocupa: null = libre o ya es de WolfCore Dev. */
  ocupadoPor: { pid: number; nombre: string } | null;
}

export interface EstadoPrimerosPasos {
  /** Versiones instaladas de cada servicio que el asistente puede instalar. */
  instalados: Record<ServicioPrimerosPasos, string[]>;
  /** Servidor web que ya hay (Nginx primero), o null. */
  servidorWeb: ServidorWeb | null;
  ca: { creada: boolean; instalada: boolean };
  puertos: PuertoWeb[];
  /** Programas de los que hay algo que importar y cuántos sitios nuevos traen. */
  importables: { programa: ProgramaAjeno; sitios: number }[];
  /** Carpeta de proyectos vigilada (null = ninguna). */
  carpetaVigilada: string | null;
  sitios: number;
  /** Lo que cada paso con cambios ya tiene hecho. */
  hechos: Record<PasoConCambios, boolean>;
  /** Hay algo de WolfCore Dev en uso (versiones o sitios): el asistente no se abre solo. */
  enUso: boolean;
}

export interface DepsEstadoPrimerosPasos {
  instalados(servicio: ServicioPrimerosPasos): Promise<string[]>;
  ca(): Promise<{ caCreada: boolean; caInstalada: boolean }>;
  /** Puertos HTTP y HTTPS configurados. */
  puertosWeb(): Promise<{ http: number; https: number }>;
  /** Dueños de esos puertos (solo lectura). */
  duenos(puertos: number[]): Promise<Map<number, { pid: number; nombre: string }>>;
  /** PIDs de los procesos propios (un puerto ocupado por uno de ellos cuenta como libre). */
  pidsPropios(): Promise<Set<number>>;
  importables(): Promise<{
    programas: ProgramaAjeno[];
    filas: { programa: ProgramaAjeno; yaVinculado: boolean }[];
  }>;
  carpetaVigilada(): Promise<string | null>;
  sitios(): Promise<number>;
}

const seguro = async <T>(f: () => Promise<T>, defecto: T): Promise<T> => {
  try {
    return await f();
  } catch {
    return defecto;
  }
};

export async function estadoPrimerosPasos(
  d: DepsEstadoPrimerosPasos,
): Promise<EstadoPrimerosPasos> {
  const listas = await Promise.all(
    SERVICIOS_PRIMEROS_PASOS.map((s) => seguro(() => d.instalados(s), [] as string[])),
  );
  const instalados = Object.fromEntries(
    SERVICIOS_PRIMEROS_PASOS.map((s, i) => [s, listas[i] ?? []]),
  ) as Record<ServicioPrimerosPasos, string[]>;
  const [ca, puertosWeb, propios, importar, carpetaVigilada, sitios] = await Promise.all([
    seguro(d.ca, { caCreada: false, caInstalada: false }),
    seguro(d.puertosWeb, { http: 80, https: 443 }),
    seguro(d.pidsPropios, new Set<number>()),
    seguro(d.importables, { programas: [], filas: [] }),
    seguro(d.carpetaVigilada, null),
    seguro(d.sitios, 0),
  ]);
  const duenos = await seguro(
    () => d.duenos([puertosWeb.http, puertosWeb.https]),
    new Map<number, { pid: number; nombre: string }>(),
  );
  const ocupante = (p: number): { pid: number; nombre: string } | null => {
    const x = duenos.get(p);
    return x && !propios.has(x.pid) ? { pid: x.pid, nombre: x.nombre } : null;
  };
  const puertos: PuertoWeb[] = [
    { puerto: puertosWeb.http, uso: 'http', ocupadoPor: ocupante(puertosWeb.http) },
    { puerto: puertosWeb.https, uso: 'https', ocupadoPor: ocupante(puertosWeb.https) },
  ];
  const importables = importar.programas
    .map((programa) => ({
      programa,
      sitios: importar.filas.filter((f) => f.programa === programa && !f.yaVinculado).length,
    }))
    .filter((x) => x.sitios > 0);
  const servidorWeb: ServidorWeb | null =
    instalados.nginx.length > 0 ? 'nginx' : instalados.apache.length > 0 ? 'apache' : null;
  const hayLenguaje = ['php', 'node', 'python', 'go', 'rust'].some(
    (s) => instalados[s as ServicioPrimerosPasos].length > 0,
  );
  const enUso = sitios > 0 || Object.values(instalados).some((l) => l.length > 0);
  return {
    instalados,
    servidorWeb,
    ca: { creada: ca.caCreada, instalada: ca.caInstalada },
    puertos,
    importables,
    carpetaVigilada,
    sitios,
    hechos: {
      servidor: servidorWeb !== null,
      stack: hayLenguaje,
      https: ca.caInstalada,
      sitio: sitios > 0,
    },
    enUso,
  };
}

/** Un servicio en la lista «Listo / Se instalará» del asistente. */
export interface ElementoPlan {
  servicio: ServicioPrimerosPasos;
  /** `listo`: ya hay una versión; `instalar`: se instalará `version`; `sin_version`: el catálogo no tiene ninguna con huella oficial (no se ofrece). */
  estado: 'listo' | 'instalar' | 'sin_version';
  /** La instalada (listo) o la que se instalará. */
  version: string | null;
  rama: string | null;
  /** Tamaño oficial de la descarga, si la fuente lo publica. */
  bytes: number | null;
}

export interface DepsPlan {
  listar(servicio: ServicioPrimerosPasos): Promise<VersionDisponible[]>;
  instalados(servicio: ServicioPrimerosPasos): Promise<string[]>;
}

/**
 * Qué está listo y qué se instalaría (con su tamaño) para los servicios pedidos. Solo lee el
 * catálogo y lo instalado: no descarga nada. Un catálogo que no responde deja el servicio como
 * `sin_version` (no se ofrece) en vez de fallar todo.
 */
export async function planPrimerosPasos(
  servicios: readonly ServicioPrimerosPasos[],
  d: DepsPlan,
): Promise<ElementoPlan[]> {
  const unicos = [...new Set(servicios)];
  return Promise.all(
    unicos.map(async (servicio): Promise<ElementoPlan> => {
      const ya = await seguro(() => d.instalados(servicio), [] as string[]);
      if (ya.length > 0) {
        const ultima = [...ya].sort().at(-1) ?? null;
        return { servicio, estado: 'listo', version: ultima, rama: null, bytes: null };
      }
      const v = versionPrimerosPasos(servicio, await seguro(() => d.listar(servicio), []));
      if (!v) return { servicio, estado: 'sin_version', version: null, rama: null, bytes: null };
      return {
        servicio,
        estado: 'instalar',
        version: v.version,
        rama: v.rama ?? null,
        bytes: typeof v.bytes === 'number' ? v.bytes : null,
      };
    }),
  );
}

/** Lo que impide abrir el primer sitio, con lo justo para ofrecer el arreglo. */
export type BloqueoSitio =
  | { tipo: 'servicio_apagado'; servicio: string }
  /** El proyecto pide una versión que no está instalada (`servicio`: php, python, node…). */
  | { tipo: 'falta_version'; servicio: string; pide: string }
  | { tipo: 'puerto'; puerto: number; programa: string }
  | { tipo: 'ca' }
  | { tipo: 'no_responde'; puerto: number }
  /** Contesta, pero con un error: qué lo causa y el código que ve el navegador (0: no contestó). */
  | { tipo: 'respuesta'; causa: CausaRespuesta; estado: number };

export interface ComprobacionSitio {
  /** Dirección que se abre en el navegador (https si el sitio lo usa y la CA es de confianza). */
  url: string;
  bloqueos: BloqueoSitio[];
}

export interface DepsComprobarSitio {
  sitio: { dominio: string; https: boolean; php: string | null };
  /** Ids de los servicios propios encendidos. */
  encendidos(): Promise<Set<string>>;
  caInstalada(): Promise<boolean>;
  puertosWeb(): Promise<{ http: number; https: number }>;
  /** Programas ajenos que ocupan esos puertos (ya sin los propios). */
  ocupantes(puertos: number[]): Promise<Map<number, string>>;
  /** ¿Responde algo en ese puerto de 127.0.0.1? (conexión TCP, solo lectura). */
  responde(puerto: number): Promise<boolean>;
  /** Versiones que pide el proyecto y no están instaladas (su PHP, Python, Node…). */
  faltantes?(): Promise<{ servicio: string; pide: string }[]>;
  /** Qué tiene de malo la página de inicio (null: abre bien). Sin él solo se mira el puerto. */
  portada?(puerto: number): Promise<{ causa: CausaRespuesta; estado: number } | null>;
}

/** La dirección de la portada: el puerto solo se dice cuando no es el de siempre. */
export function urlPortada(dominio: string, conHttps: boolean, puerto: number): string {
  const sufijo = puerto === (conHttps ? 443 : 80) ? '' : `:${puerto}`;
  return `${conHttps ? 'https' : 'http'}://${dominio}${sufijo}/`;
}

/**
 * Comprobación final del asistente: qué falta para que el primer sitio abra. Solo lee (y abre una
 * petición a 127.0.0.1); los arreglos los ofrece la ventana, cada uno con su confirmación.
 */
export async function comprobarSitio(d: DepsComprobarSitio): Promise<ComprobacionSitio> {
  const [encendidos, ca, puertos, faltantes] = await Promise.all([
    seguro(d.encendidos, new Set<string>()),
    seguro(d.caInstalada, false),
    seguro(d.puertosWeb, { http: 80, https: 443 }),
    d.faltantes ? seguro(d.faltantes, []) : Promise.resolve([]),
  ]);
  const conHttps = d.sitio.https && ca;
  const puerto = conHttps ? puertos.https : puertos.http;
  const bloqueos: BloqueoSitio[] = [];
  const ocupantes = await seguro(
    () => d.ocupantes([puertos.http, ...(d.sitio.https ? [puertos.https] : [])]),
    new Map<number, string>(),
  );
  for (const [p, programa] of ocupantes) bloqueos.push({ tipo: 'puerto', puerto: p, programa });
  if (!encendidos.has('nginx')) bloqueos.push({ tipo: 'servicio_apagado', servicio: 'nginx' });
  for (const f of faltantes) bloqueos.push({ tipo: 'falta_version', ...f });
  const faltaPhp = faltantes.some((f) => f.servicio === 'php');
  if (d.sitio.php && !faltaPhp && !encendidos.has(`php-${d.sitio.php}`)) {
    bloqueos.push({ tipo: 'servicio_apagado', servicio: `php-${d.sitio.php}` });
  }
  if (d.sitio.https && !ca) bloqueos.push({ tipo: 'ca' });
  // La autoridad sin instalar no impide leer la página: un error del proyecto se dice igual.
  if (!bloqueos.some((b) => b.tipo !== 'ca')) {
    const real = d.sitio.https ? puertos.https : puertos.http;
    if (!(await seguro(() => d.responde(real), false))) {
      bloqueos.push({ tipo: 'no_responde', puerto: real });
    } else {
      const mala = d.portada ? await seguro(() => d.portada!(real), null) : null;
      if (mala) bloqueos.push({ tipo: 'respuesta', ...mala });
    }
  }
  return { url: urlPortada(d.sitio.dominio, conHttps, puerto), bloqueos };
}
