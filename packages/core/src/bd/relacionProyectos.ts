import path from 'node:path';
import { leerBaseDelProyecto, leerEnvAcotado, type MotorAdminer } from './baseProyecto';

/**
 * Relación entre los proyectos y sus bases de datos («¿cuál es de cuál?»), para la pantalla
 * Proyectos (sección «Base de datos» de cada proyecto) y la de Bases de datos (etiqueta con el
 * proyecto que usa cada base). Solo LEE la configuración del proyecto (`.env`, `.env.local` o
 * `wp-config.php`) y nunca su clave: ni se guarda ni sale de aquí.
 */

/** Base que declara un proyecto, sin la clave. */
export interface BaseDeclarada {
  motor: MotorAdminer;
  nombre: string;
  /** Servidor declarado (null = el local por defecto). */
  host: string | null;
  puerto: number | null;
  /** Archivo del que salió: `.env` (o `.env.local`) o `wp-config.php`. */
  origen: '.env' | 'wp-config.php';
}

/**
 * Estado de la base de un proyecto:
 * - `sin_base`: el proyecto no declara ninguna base SQL;
 * - `externa`: apunta a otro equipo (host que no es este);
 * - `sin_servidor`: no hay un servidor de WolfCore Dev de ese motor (o en ese puerto);
 * - `apagado`: el servidor existe pero está apagado (no se puede saber si la base existe);
 * - `existe` / `no_existe`: comprobado en el servidor encendido.
 */
export type EstadoBaseProyecto =
  'sin_base' | 'externa' | 'sin_servidor' | 'apagado' | 'existe' | 'no_existe';

export interface RelacionBaseProyecto {
  sitioId: string;
  base: BaseDeclarada | null;
  /** Instancia de WolfCore Dev que la sirve (por motor y puerto); null si no hay. */
  instancia: { id: string; servicio: string; puerto: number; predeterminada: boolean } | null;
  estado: EstadoBaseProyecto;
  /** Tamaño en el servidor, solo si existe. */
  tamanoBytes: number | null;
}

/** Instancia SQL de WolfCore Dev, lo justo para relacionarla. */
export interface InstanciaSql {
  id: string;
  servicio: string;
  puerto: number;
  encendida: boolean;
  predeterminada: boolean;
}

export interface DepsRelacionBases {
  /** Base que declara la carpeta del proyecto (por defecto: `.env`/`.env.local` o wp-config.php). */
  leerBase?: (carpeta: string) => Promise<BaseDeclarada | null>;
  instancias: () => Promise<InstanciaSql[]>;
  /** Bases de una instancia encendida (nombre y tamaño). */
  listar: (instancia: string) => Promise<{ nombre: string; tamanoBytes: number }[]>;
}

/** Hosts que son este equipo. */
export const HOST_LOCAL_BD = /^(127\.0\.0\.1|localhost|\[?::1\]?|0\.0\.0\.0)$/i;

/** Valor de `define('CLAVE', 'valor')` en un wp-config.php (comillas simples o dobles). */
export function valorWpConfig(texto: string, clave: string): string | null {
  const re = new RegExp(
    String.raw`define\s*\(\s*(['"])${clave}\1\s*,\s*(['"])((?:\\.|(?!\2).)*)\2\s*\)`,
  );
  const m = re.exec(texto);
  return m ? m[3]!.replace(/\\(['"\\])/g, '$1') : null;
}

const NOMBRE_VALIDO = /^[^\s/\\?#&'"`]{1,128}$/;

/**
 * Base de un wp-config.php: DB_NAME y DB_HOST (`localhost`, `127.0.0.1:3307`). WordPress solo usa
 * MySQL/MariaDB. DB_PASSWORD no se lee aquí.
 */
export function baseDeWpConfig(texto: string): BaseDeclarada | null {
  const nombre = valorWpConfig(texto, 'DB_NAME');
  if (!nombre || !NOMBRE_VALIDO.test(nombre)) return null;
  const hostCompleto = (valorWpConfig(texto, 'DB_HOST') ?? 'localhost').trim();
  // `host:puerto` o `host:/ruta/al/socket` (el socket no da puerto).
  const m = /^(\[[^\]]+\]|[^:]+)(?::(\d{1,5}))?(?::.*)?$/.exec(hostCompleto);
  const host = m?.[1] ?? hostCompleto;
  const puerto = m?.[2] ? Number.parseInt(m[2], 10) : null;
  return { motor: 'mysql', nombre, host: host || null, puerto, origen: 'wp-config.php' };
}

/** Base que declara la carpeta: `.env` (con `.env.local` encima) o, si no, `wp-config.php`. */
export async function leerBaseDeclarada(carpeta: string): Promise<BaseDeclarada | null> {
  const env = await leerBaseDelProyecto(carpeta).catch(() => null);
  if (env) {
    return {
      motor: env.motor,
      nombre: env.base,
      host: env.host,
      puerto: env.puerto,
      origen: '.env',
    };
  }
  const wp = await leerEnvAcotado(path.join(carpeta, 'wp-config.php'));
  return wp === null ? null : baseDeWpConfig(wp);
}

/** Familia de servidores que sirve un motor (un proyecto «mysql» funciona con MariaDB). */
const familia = (motor: MotorAdminer): string[] =>
  motor === 'postgresql' ? ['postgresql'] : [motor, motor === 'mysql' ? 'mariadb' : 'mysql'];

/**
 * Instancia que sirve la base: la del puerto declarado (de la familia del motor); sin puerto, la
 * predeterminada del mismo motor (o, si no hay, de la familia).
 */
export function instanciaDeBase(b: BaseDeclarada, lista: InstanciaSql[]): InstanciaSql | null {
  const fam = familia(b.motor);
  const candidatas = lista.filter((i) => fam.includes(i.servicio));
  if (b.puerto !== null) {
    return (
      candidatas.find((i) => i.puerto === b.puerto && i.servicio === b.motor) ??
      candidatas.find((i) => i.puerto === b.puerto) ??
      null
    );
  }
  return (
    candidatas.find((i) => i.servicio === b.motor && i.predeterminada) ??
    candidatas.find((i) => i.predeterminada) ??
    candidatas[0] ??
    null
  );
}

/** Relación de cada sitio con su base. Lista cada instancia encendida una sola vez. */
export async function relacionarBases(
  sitios: { id: string; carpeta: string }[],
  d: DepsRelacionBases,
): Promise<RelacionBaseProyecto[]> {
  const leer = d.leerBase ?? leerBaseDeclarada;
  const instancias = await d.instancias().catch(() => []);
  const listas = new Map<string, Promise<{ nombre: string; tamanoBytes: number }[] | null>>();
  const basesDe = (id: string) => {
    let p = listas.get(id);
    if (!p) {
      p = d.listar(id).catch(() => null);
      listas.set(id, p);
    }
    return p;
  };
  const res: RelacionBaseProyecto[] = [];
  for (const s of sitios) {
    const base = await leer(s.carpeta).catch(() => null);
    const fila: RelacionBaseProyecto = {
      sitioId: s.id,
      base,
      instancia: null,
      estado: 'sin_base',
      tamanoBytes: null,
    };
    res.push(fila);
    if (!base) continue;
    if (base.host && !HOST_LOCAL_BD.test(base.host)) {
      fila.estado = 'externa';
      continue;
    }
    const inst = instanciaDeBase(base, instancias);
    if (!inst) {
      fila.estado = 'sin_servidor';
      continue;
    }
    fila.instancia = {
      id: inst.id,
      servicio: inst.servicio,
      puerto: inst.puerto,
      predeterminada: inst.predeterminada,
    };
    if (!inst.encendida) {
      fila.estado = 'apagado';
      continue;
    }
    const lista = await basesDe(inst.id);
    if (lista === null) {
      fila.estado = 'apagado';
      continue;
    }
    // PostgreSQL distingue mayúsculas; MySQL/MariaDB en Windows no.
    const igual = (a: string): boolean =>
      inst.servicio === 'postgresql'
        ? a === base.nombre
        : a.toLowerCase() === base.nombre.toLowerCase();
    const hallada = lista.find((x) => igual(x.nombre));
    fila.estado = hallada ? 'existe' : 'no_existe';
    fila.tamanoBytes = hallada ? hallada.tamanoBytes : null;
  }
  return res;
}
