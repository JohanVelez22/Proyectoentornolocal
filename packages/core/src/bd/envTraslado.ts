import { createHash } from 'node:crypto';
import { lstat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { leerBytesProyecto, reemplazarEnvConCopia } from '../ia/envIa';
import { rutaDentroDe } from '../plataforma/sistema';
import { leerVariablesEnv } from '../proyectos/detectar';
import { LIMITE_ENV_BYTES, leerEnvAcotado, servidorDeVariables } from './baseProyecto';
import { MASCARA_CLAVE } from './env';
import { HOST_LOCAL_BD, leerBaseDeclarada } from './relacionProyectos';

/**
 * Tras un cambio de versión de un motor (instancia nueva con los datos de otra), apuntar el `.env`
 * de un proyecto a la instancia nueva. Solo cambia lo que hace falta para conectar: el puerto, el
 * puerto dentro de `DATABASE_URL` y, donde `localhost` significa «por el socket» (MySQL y MariaDB
 * fuera de Windows), el host. Todo lo demás queda byte a byte como estaba: comentarios, orden,
 * comillas, saltos de línea, BOM y codificación.
 *
 * La lectura y la escritura usan lo mismo que el bloque de IA (`ia/envIa.ts`): no sigue enlaces,
 * copia previa con fecha fuera del proyecto y escritura atómica.
 */

/** Una línea del `.env` que cambia. Los valores van listos para mostrar: una clave nunca sale. */
export interface CambioEnv {
  /** Número de línea, desde 1. */
  linea: number;
  variable: string;
  antes: string;
  despues: string;
}

/**
 * Por qué no se puede cambiar solo (la interfaz explica qué hacer a mano):
 * - `no_confiado`: el proyecto no está marcado como de confianza;
 * - `wp_config`: su base sale de `wp-config.php`, no de un `.env`;
 * - `sin_env`: no tiene `.env`;
 * - `env_local`: el servidor lo declara `.env.local`, que manda sobre `.env`;
 * - `no_normal`: el `.env` es un enlace o está fuera de la carpeta del proyecto;
 * - `no_legible`: demasiado grande o en una codificación que no se puede editar sin riesgo;
 * - `sin_puerto`: no declara el puerto (usa el del motor por omisión);
 * - `valor_distinto`: el puerto que declara no es el de la instancia anterior.
 */
export type MotivoEnvManual =
  | 'no_confiado'
  | 'wp_config'
  | 'sin_env'
  | 'env_local'
  | 'no_normal'
  | 'no_legible'
  | 'sin_puerto'
  | 'valor_distinto';

export const MOTIVOS_ENV_MANUAL = [
  'no_confiado',
  'wp_config',
  'sin_env',
  'env_local',
  'no_normal',
  'no_legible',
  'sin_puerto',
  'valor_distinto',
] as const satisfies readonly MotivoEnvManual[];

export interface OpcionesCalculoEnv {
  familia: 'mysql' | 'postgresql';
  puertoOrigen: number;
  puertoDestino: number;
  /**
   * `localhost` no llega por TCP (MySQL y MariaDB lo toman como el socket fuera de Windows): con
   * esto, además del puerto se cambia el host a 127.0.0.1.
   */
  hostTcp: boolean;
}

export type CalculoEnv =
  { motivo: MotivoEnvManual } | { motivo: null; nuevo: Buffer; cambios: CambioEnv[] };

const BOM_LATIN1 = 'ï»¿';
const VARIABLES_PUERTO = ['database.default.port', 'DB_PORT'];
const VARIABLES_HOST = ['database.default.hostname', 'DB_HOST'];
const VARIABLES_SERVIDOR = [...VARIABLES_PUERTO, ...VARIABLES_HOST, 'DATABASE_URL'];
const LINEA = /^([ \t]*(?:export[ \t]+)?)([A-Za-z_][A-Za-z0-9_.]*)([ \t]*=[ \t]*)(.*)$/;

const familiaDeEsquema = (esquema: string): 'mysql' | 'postgresql' | null => {
  const e = esquema.toLowerCase().split('+')[0]!;
  if (/^(mysql|mysqli|mariadb)$/.test(e)) return 'mysql';
  if (/^(pgsql|postgres|postgresql|postgre)$/.test(e)) return 'postgresql';
  return null;
};

/** Valor simple (`3306`, `"3306"`, `3306 # nota`): lo de antes, el valor y lo de después. */
function partesDeValor(crudo: string): { antes: string; valor: string; despues: string } | null {
  const q = crudo[0];
  if (q === '"' || q === "'") {
    const fin = crudo.indexOf(q, 1);
    if (fin < 0) return null;
    return { antes: q, valor: crudo.slice(1, fin), despues: crudo.slice(fin) };
  }
  const m = /^(.*?)((?:\s+#.*)?\s*)$/.exec(crudo);
  return m ? { antes: '', valor: m[1]!, despues: m[2]! } : null;
}

/** Una URL de conexión para mostrar: la clave tapada y sin los parámetros (pueden llevar otra). */
function urlParaMostrar(esquema: string, usuario: string, servidor: string, resto: string): string {
  const corte = usuario.indexOf(':');
  const visible = corte < 0 ? usuario : `${usuario.slice(0, corte)}:${MASCARA_CLAVE}@`;
  const consulta = resto.search(/[?#]/);
  return `${esquema}://${visible}${servidor}${consulta < 0 ? resto : `${resto.slice(0, consulta)}?…`}`;
}

/**
 * Lo que cambiaría en el texto de un `.env`. Es una función pura sobre los bytes: se leen como
 * latin1 (un byte, un carácter), así lo que no se toca vuelve a salir idéntico sea cual sea la
 * codificación del archivo. Solo se cambia un valor que hoy es de verdad el de la instancia
 * anterior; si después del cambio el `.env` no apunta a la nueva, no se propone nada.
 */
export function calcularEnvTraslado(bytes: Buffer, o: OpcionesCalculoEnv): CalculoEnv {
  // UTF-16 (o binario): no se edita a ciegas.
  if (bytes.length > LIMITE_ENV_BYTES || bytes.includes(0)) return { motivo: 'no_legible' };
  const texto = bytes.toString('latin1');
  const partes = texto.split(/(\r\n|\n|\r)/);
  const antes = servidorDeVariables(leerVariablesEnv(sinBom(texto)));
  if (antes.host !== null && !HOST_LOCAL_BD.test(antes.host)) return { motivo: 'valor_distinto' };
  if (antes.puerto === null) return { motivo: 'sin_puerto' };
  if (antes.puerto !== o.puertoOrigen) return { motivo: 'valor_distinto' };

  const nuevo = String(o.puertoDestino);
  const aTcp = o.hostTcp && o.familia === 'mysql';
  const cambios: CambioEnv[] = [];
  for (let i = 0; i < partes.length; i += 2) {
    const linea = partes[i]!;
    const bom = i === 0 && linea.startsWith(BOM_LATIN1) ? BOM_LATIN1 : '';
    const m = LINEA.exec(linea.slice(bom.length));
    if (!m) continue;
    const [, sangria, variable, igual, crudo] = m as unknown as [
      string,
      string,
      string,
      string,
      string,
    ];
    const cabeza = bom + sangria + variable + igual;
    const numero = i / 2 + 1;
    if (variable === 'DATABASE_URL') {
      const r = cambiarUrl(crudo, o, aTcp);
      if (!r) continue;
      partes[i] = cabeza + r.crudo;
      cambios.push({ linea: numero, variable, antes: r.antes, despues: r.despues });
      continue;
    }
    const esPuerto = VARIABLES_PUERTO.includes(variable);
    if (!esPuerto && !(aTcp && VARIABLES_HOST.includes(variable))) continue;
    const p = partesDeValor(crudo);
    if (!p) continue;
    const valor = p.valor.trim();
    let reemplazo: string | null = null;
    if (esPuerto && /^\d{1,5}$/.test(valor) && Number(valor) === o.puertoOrigen) reemplazo = nuevo;
    else if (!esPuerto && valor.toLowerCase() === 'localhost') reemplazo = '127.0.0.1';
    if (reemplazo === null) continue;
    partes[i] = cabeza + p.antes + p.valor.replace(valor, reemplazo) + p.despues;
    cambios.push({ linea: numero, variable, antes: valor, despues: reemplazo });
  }
  // Un cambio de host sin cambio de puerto no es lo que se pidió.
  if (!cambios.some((c) => c.variable === 'DATABASE_URL' || VARIABLES_PUERTO.includes(c.variable)))
    return { motivo: 'valor_distinto' };
  const salida = partes.join('');
  // Con el mismo lector que usa la aplicación: tiene que quedar apuntando a la instancia nueva.
  if (servidorDeVariables(leerVariablesEnv(sinBom(salida))).puerto !== o.puertoDestino)
    return { motivo: 'valor_distinto' };
  return { motivo: null, nuevo: Buffer.from(salida, 'latin1'), cambios };
}

const sinBom = (t: string): string => (t.startsWith(BOM_LATIN1) ? t.slice(BOM_LATIN1.length) : t);

function cambiarUrl(
  crudo: string,
  o: OpcionesCalculoEnv,
  aTcp: boolean,
): { crudo: string; antes: string; despues: string } | null {
  const q = crudo[0] === '"' || crudo[0] === "'" ? crudo[0] : '';
  const m = /^([A-Za-z][A-Za-z0-9+.-]*):\/\/([^/?#\s"']*)([^\s"']*)(.*)$/.exec(
    crudo.slice(q.length),
  );
  if (!m) return null;
  const [, esquema, autoridad, resto, cola] = m as unknown as [
    string,
    string,
    string,
    string,
    string,
  ];
  if (familiaDeEsquema(esquema) !== o.familia) return null;
  const arroba = autoridad.lastIndexOf('@');
  const usuario = autoridad.slice(0, arroba + 1);
  const s = /^(\[[^\]]+\]|[^:]*):(\d{1,5})$/.exec(autoridad.slice(arroba + 1));
  if (!s || !HOST_LOCAL_BD.test(s[1]!) || Number(s[2]) !== o.puertoOrigen) return null;
  const host = aTcp && s[1]!.toLowerCase() === 'localhost' ? '127.0.0.1' : s[1]!;
  const servidor = `${host}:${o.puertoDestino}`;
  return {
    crudo: `${q}${esquema}://${usuario}${servidor}${resto}${cola}`,
    antes: urlParaMostrar(esquema, usuario, `${s[1]!}:${s[2]!}`, resto),
    despues: urlParaMostrar(esquema, usuario, servidor, resto),
  };
}

/** El proyecto y las dos instancias, ya resueltos por el núcleo (nunca por la interfaz). */
export interface DatosEnvTraslado {
  sitio: { id: string; nombre: string; carpeta: string; confiado?: boolean };
  origen: { id: string; servicio: string; puerto: number };
  destino: { id: string; servicio: string; puerto: number };
  hostTcp: boolean;
}

/** Lo que se le muestra al usuario antes de escribir. No lleva ningún valor secreto. */
export interface PlanEnvTraslado {
  sitioId: string;
  proyecto: string;
  /** Ruta del archivo que se cambiaría. */
  archivo: string;
  /** Base que declara el proyecto (null si no declara ninguna). */
  base: string | null;
  origen: string;
  puertoOrigen: number;
  destino: string;
  puertoDestino: number;
  /** null = se puede cambiar solo. */
  motivo: MotivoEnvManual | null;
  cambios: CambioEnv[];
  /** Hay que devolverla al confirmar: si el `.env` cambió mientras tanto, no se escribe. */
  huella: string | null;
  /** Laravel tiene la configuración en caché: el cambio no se nota hasta `config:clear`. */
  cacheLaravel: boolean;
}

export interface ResultadoEnvTraslado {
  archivo: string;
  cambios: CambioEnv[];
  /** Se guardó una copia del `.env` anterior fuera del proyecto. */
  respaldo: boolean;
  cacheLaravel: boolean;
}

const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');

async function existe(ruta: string): Promise<boolean> {
  return lstat(ruta).then(
    (i) => i.isFile(),
    () => false,
  );
}

const familiaDe = (servicio: string): 'mysql' | 'postgresql' =>
  servicio === 'postgresql' ? 'postgresql' : 'mysql';

interface Lectura {
  plan: PlanEnvTraslado;
  nuevo: Buffer | null;
}

async function leer(d: DatosEnvTraslado): Promise<Lectura> {
  const carpeta = d.sitio.carpeta;
  const archivo = path.join(carpeta, '.env');
  const declarada = await leerBaseDeclarada(carpeta).catch(() => null);
  const plan: PlanEnvTraslado = {
    sitioId: d.sitio.id,
    proyecto: d.sitio.nombre,
    archivo,
    base: declarada?.nombre ?? null,
    origen: d.origen.id,
    puertoOrigen: d.origen.puerto,
    destino: d.destino.id,
    puertoDestino: d.destino.puerto,
    motivo: null,
    cambios: [],
    huella: null,
    cacheLaravel: await existe(path.join(carpeta, 'bootstrap', 'cache', 'config.php')),
  };
  const manual = (motivo: MotivoEnvManual): Lectura => ({ plan: { ...plan, motivo }, nuevo: null });
  if (d.sitio.confiado !== true) return manual('no_confiado');
  if (declarada?.origen === 'wp-config.php') return manual('wp_config');
  // `.env.local` manda sobre `.env`: si el servidor sale de ahí, cambiar `.env` no serviría.
  const local = await leerEnvAcotado(path.join(carpeta, '.env.local'));
  if (local !== null) {
    const vars = leerVariablesEnv(local);
    if (VARIABLES_SERVIDOR.some((v) => vars.has(v))) return manual('env_local');
  }
  let bytes: Buffer | null;
  try {
    bytes = await leerBytesProyecto(archivo);
    // Una carpeta enlazada también llevaría la escritura a otro sitio.
    if (bytes !== null && !rutaDentroDe(await realpath(carpeta), await realpath(archivo))) {
      return manual('no_normal');
    }
  } catch {
    return manual('no_normal');
  }
  if (bytes === null) return manual('sin_env');
  const c = calcularEnvTraslado(bytes, {
    familia: familiaDe(d.destino.servicio),
    puertoOrigen: d.origen.puerto,
    puertoDestino: d.destino.puerto,
    hostTcp: d.hostTcp,
  });
  if (c.motivo !== null) return manual(c.motivo);
  const huella = createHash('sha256')
    .update(JSON.stringify([sha(bytes), sha(c.nuevo), d.origen.id, d.destino.id]))
    .digest('hex');
  return { plan: { ...plan, cambios: c.cambios, huella }, nuevo: c.nuevo };
}

/** Qué archivo y qué líneas cambiarían. No escribe nada. */
export async function planEnvTraslado(d: DatosEnvTraslado): Promise<PlanEnvTraslado> {
  return (await leer(d)).plan;
}

/**
 * Escribe el cambio que mostró `planEnvTraslado`. Exige `confirmado === true` y la huella de ese
 * plan: se vuelve a calcular todo sobre una lectura propia y, si no coincide, no se toca nada.
 */
export async function aplicarEnvTraslado(
  d: DatosEnvTraslado,
  o: { confirmado: true; huella: string; carpetaRespaldos: string },
): Promise<ResultadoEnvTraslado> {
  if (o?.confirmado !== true) {
    throw new ErrorWolf('bd.env_sin_confirmar', 'Confirme el cambio del .env antes de escribirlo.');
  }
  const { plan, nuevo } = await leer(d);
  if (plan.motivo === 'no_confiado') {
    throw new ErrorWolf(
      'bd.env_no_confiado',
      `El proyecto ${d.sitio.nombre} no está marcado como de confianza: no se modifica su .env.`,
    );
  }
  if (plan.motivo === 'no_normal') {
    throw new ErrorWolf(
      'bd.env_enlace',
      'El .env de este proyecto es un enlace o está fuera de su carpeta: no se modificó.',
    );
  }
  if (plan.motivo !== null || nuevo === null) {
    throw new ErrorWolf(
      'bd.env_no_aplicable',
      'El .env de este proyecto no se puede cambiar automáticamente: cambie el puerto a mano.',
    );
  }
  if (typeof o.huella !== 'string' || o.huella !== plan.huella) {
    throw new ErrorWolf(
      'bd.env_cambio',
      'El .env cambió desde que se mostró la vista previa: vuelva a revisarla.',
    );
  }
  const respaldo = await reemplazarEnvConCopia(plan.archivo, nuevo, {
    carpetaRespaldos: o.carpetaRespaldos,
    sitioId: d.sitio.id,
    habia: true,
  });
  return {
    archivo: plan.archivo,
    cambios: plan.cambios,
    respaldo: respaldo !== null,
    cacheLaravel: plan.cacheLaravel,
  };
}

export interface DepsEnvTraslado {
  sitios: () => Promise<DatosEnvTraslado['sitio'][]>;
  /** Instancias de los servicios de datos, con su puerto actual. */
  instancias: () => Promise<{ id: string; servicio: string; puerto: number }[]>;
  /** Nombres de las bases de una instancia encendida. */
  bases: (instancia: string) => Promise<string[]>;
  /** Carpeta de las copias del `.env` (fuera de los proyectos). */
  carpetaRespaldos: () => string;
  hostTcp: boolean;
}

const FAMILIA_SQL: Record<string, 'mysql' | 'postgresql' | undefined> = {
  mysql: 'mysql',
  mariadb: 'mysql',
  postgresql: 'postgresql',
};

/**
 * La acción «apuntar el proyecto a la instancia nueva» de punta a punta. La interfaz solo dice
 * qué proyecto y qué dos instancias: la carpeta, los puertos y si la base se copió salen de aquí.
 */
export class EnvTraslado {
  constructor(private readonly d: DepsEnvTraslado) {}

  private async datos(sitioId: string, origen: string, destino: string): Promise<DatosEnvTraslado> {
    const sitio = (await this.d.sitios()).find((s) => s.id === sitioId);
    if (!sitio) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${sitioId}`);
    const lista = await this.d.instancias();
    const o = lista.find((i) => i.id === origen);
    const n = lista.find((i) => i.id === destino);
    const familia = o ? FAMILIA_SQL[o.servicio] : undefined;
    if (!o || !n || !familia || familia !== FAMILIA_SQL[n.servicio] || o.puerto === n.puerto) {
      throw new ErrorWolf(
        'bd.env_instancias',
        'Las instancias indicadas no son dos instancias distintas del mismo motor.',
      );
    }
    // Solo si la base del proyecto está de verdad en la instancia nueva.
    const declarada = await leerBaseDeclarada(sitio.carpeta).catch(() => null);
    const base = declarada?.nombre ?? '';
    if (!base || !(await this.d.bases(n.id)).includes(base)) {
      throw new ErrorWolf(
        'bd.env_base_no_copiada',
        `La base ${base || 'del proyecto'} no está en ${n.id}: no se cambia el .env.`,
        { base: base || '—', destino: n.id },
      );
    }
    return { sitio, origen: o, destino: n, hostTcp: this.d.hostTcp };
  }

  /** Vista previa: qué archivo y qué líneas cambian. No escribe nada. */
  async plan(sitioId: string, origen: string, destino: string): Promise<PlanEnvTraslado> {
    return planEnvTraslado(await this.datos(sitioId, origen, destino));
  }

  /** Escribe lo que mostró `plan` (exige `confirmado` y su huella). */
  async aplicar(
    sitioId: string,
    origen: string,
    destino: string,
    o: { confirmado: true; huella: string },
  ): Promise<ResultadoEnvTraslado> {
    if (o?.confirmado !== true) {
      throw new ErrorWolf(
        'bd.env_sin_confirmar',
        'Confirme el cambio del .env antes de escribirlo.',
      );
    }
    return aplicarEnvTraslado(await this.datos(sitioId, origen, destino), {
      confirmado: true,
      huella: o.huella,
      carpetaRespaldos: this.d.carpetaRespaldos(),
    });
  }
}
