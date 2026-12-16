import {
  mkdir,
  open,
  readdir,
  readFile,
  rename,
  rm,
  stat,
  truncate,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../../errores';
import type { Rutas } from '../../rutas';
import type { ObjetivoBd } from '../basesDeDatos';
import { motorDe } from '../basesDeDatos';
import type { UbicacionInstancia } from '../consultasLentas/consultasLentas';
import { normalizarSql } from '../consultasLentas/normalizar';
import {
  parsearGeneralMysql,
  parsearPostgresTodas,
  tipoSentencia,
  type TipoSentencia,
} from './parseo';

/**
 * Registro de TODAS las consultas de una instancia de WolfCore (G3b): `general_log` a archivo en
 * MySQL/MariaDB (con `SET GLOBAL`, sin reiniciar y sin tocar el my.ini: un reinicio lo deja
 * apagado) y `log_statement = 'all'` con su duración en PostgreSQL (con recarga). Es un cambio
 * GLOBAL del servidor: exige `confirmado === true` y nunca se hace en motores externos.
 *
 * Lleva el SQL con sus valores: siempre se apaga solo (30 min por defecto, también si se
 * encuentra encendido sin plazo), tiene tope de tamaño (MySQL rota a `.1`; PostgreSQL se apaga al
 * llegar al tope) y todo vive en la carpeta de registros de WolfCore (`logs/consultas/`, que el
 * visor de registros y el MCP no recorren; PostgreSQL escribe en el registro de su servicio, que ya
 * oculta las sentencias). Si el servidor tiene bases con datos reales, el SQL se ve sin valores.
 */

export const MINUTOS_REGISTRO_DEFECTO = 30;
export const MINUTOS_REGISTRO_MIN = 1;
export const MINUTOS_REGISTRO_MAX = 240;
/** Tope del archivo: MySQL rota a `.1` (quedan como mucho dos); PostgreSQL se apaga. */
export const MAX_BYTES_REGISTRO_SQL = 50 * 1024 * 1024;
/** Lo que se lee del final del archivo al abrir el visor. */
export const COLA_INICIAL_REGISTRO = 256 * 1024;
/** Lo que se lee como mucho en cada consulta del visor en vivo. */
export const MAX_LECTURA_REGISTRO = 2 * 1024 * 1024;
/** Entradas como mucho por lectura. */
export const MAX_ENTRADAS_REGISTRO = 500;
/** Cada cuánto se vigila el tamaño mientras está encendido. */
export const VIGILANCIA_REGISTRO_MS = 30_000;

export type FinRegistroSql = 'usuario' | 'plazo' | 'tope' | 'cierre' | 'arranque';

export interface EstadoRegistroSql {
  motor: 'mysql' | 'mariadb' | 'postgresql';
  /** Instancia propia de WolfCore (la única donde se puede encender). */
  gestionada: boolean;
  activo: boolean;
  /** Momento (ms) del apagado automático, o null. */
  apagaEn: number | null;
  /** Bytes del archivo del registro (null si no existe o no es gestionada). */
  tamano: number | null;
  tope: number;
  /** El motor da la duración de cada consulta (PostgreSQL sí; MySQL/MariaDB no). */
  conDuracion: boolean;
  /** En PostgreSQL el registro es el del servicio (borrarlo lo vacía entero). */
  compartido: boolean;
  /** Por qué se apagó la última vez (solo si se apagó solo). */
  fin: FinRegistroSql | null;
  /** El servidor tiene bases con datos reales: el SQL se muestra sin valores. */
  sinValores: boolean;
}

export interface ConsultaRegistrada {
  id: string;
  fecha: string | null;
  base: string | null;
  tipo: TipoSentencia;
  /** SQL tal cual o, si hay datos reales, sin valores (null si no se puede garantizar). */
  sql: string | null;
  duracionMs: number | null;
}

export interface LecturaRegistroSql {
  entradas: ConsultaRegistrada[];
  /** Pásese en la siguiente lectura para recibir solo lo nuevo. */
  cursor: number;
  /** El archivo se rotó, se borró o se saltó parte: el visor empieza de nuevo. */
  reiniciado: boolean;
  /** Había más de lo que se lee de una vez. */
  truncado: boolean;
}

export interface DepsRegistroSql {
  rutas: Rutas;
  bd: {
    registroEstado(o: ObjetivoBd): Promise<{ activo: boolean }>;
    /**
     * Al encender devuelve el `log_output` que había (MySQL/MariaDB); al apagar, `logOutput` lo
     * restaura (sin él se deja como está: la rotación apaga y enciende un instante).
     */
    registroAplicar(
      o: ObjetivoBd,
      a: { activo: boolean; archivo: string; logOutput?: string | null },
    ): Promise<{ logOutput: string | null } | void>;
    listar(o: ObjetivoBd): Promise<{ nombre: string }[]>;
  };
  ubicacion(o: ObjetivoBd): Promise<UbicacionInstancia>;
  esDatosReales(o: ObjetivoBd, base: string): Promise<boolean>;
  restringir: (ruta: string, o?: { carpeta?: boolean }) => Promise<boolean>;
  ahora?: () => number;
  /** Programa `fn` dentro de `ms` (por defecto, `setTimeout` sin retener el proceso). */
  programar?: (fn: () => void, ms: number) => () => void;
  /** Repite `fn` cada `ms` (por defecto, `setInterval` sin retener el proceso). */
  repetir?: (fn: () => void, ms: number) => () => void;
}

interface Vivo {
  objetivo: ObjetivoBd;
  apagaEn: number;
  cancelar: () => void;
  /** PostgreSQL: tamaño del registro del servicio al encender (el tope cuenta lo que crece). */
  inicio: number;
  /** `log_output` de MySQL/MariaDB antes de encender (se restaura al apagar). */
  logOutput: string | null;
}

/** Marca en disco de un registro encendido: dice qué apagar si la app no pudo hacerlo. */
interface MarcaRegistro {
  objetivo: string;
  logOutput: string | null;
}

const porDefectoProgramar = (fn: () => void, ms: number): (() => void) => {
  const t = setTimeout(fn, ms);
  t.unref?.();
  return () => clearTimeout(t);
};
const porDefectoRepetir = (fn: () => void, ms: number): (() => void) => {
  const t = setInterval(fn, ms);
  t.unref?.();
  return () => clearInterval(t);
};

async function tamanoDe(ruta: string): Promise<number | null> {
  try {
    return (await stat(ruta)).size;
  } catch {
    return null;
  }
}

/** Ruta del general log de MySQL/MariaDB de una instancia (`logs/consultas/`). */
export function rutaRegistroSql(rutas: Rutas, servicio: string, claveDatos: string): string {
  return rutas.logs('consultas', `${servicio}-${claveDatos}.log`);
}

export class RegistroSql {
  private readonly vivos = new Map<string, Vivo>();
  private readonly fines = new Map<string, FinRegistroSql>();
  private cancelarVigilancia: (() => void) | null = null;
  /** Instancias que se están encendiendo ahora mismo (el arranque no debe apagarlas). */
  private readonly encendiendo = new Set<string>();

  constructor(private readonly d: DepsRegistroSql) {}

  private ahora(): number {
    return this.d.ahora?.() ?? Date.now();
  }

  private soloSql(o: ObjetivoBd): 'mysql' | 'mariadb' | 'postgresql' {
    const m = motorDe(o);
    if (m === 'mongodb') {
      throw new ErrorWolf(
        'bd.registro_motor_no_soportado',
        'El registro de consultas es para MySQL, MariaDB y PostgreSQL.',
      );
    }
    return m;
  }

  private async ubicacion(o: ObjetivoBd): Promise<UbicacionInstancia | null> {
    try {
      return await this.d.ubicacion(o);
    } catch {
      return null;
    }
  }

  private archivo(motor: string, u: UbicacionInstancia): string {
    return motor === 'postgresql' ? u.log : rutaRegistroSql(this.d.rutas, u.servicio, u.claveDatos);
  }

  private clave(u: UbicacionInstancia): string {
    return `${u.servicio}:${u.claveDatos}`;
  }

  /** ¿Alguna base del servidor es de un sitio con datos reales? Ante la duda, sí. */
  private async conDatosReales(o: ObjetivoBd): Promise<boolean> {
    try {
      for (const b of await this.d.bd.listar(o)) {
        if (await this.d.esDatosReales(o, b.nombre).catch(() => true)) return true;
      }
      return false;
    } catch {
      return true;
    }
  }

  async estado(o: ObjetivoBd): Promise<EstadoRegistroSql> {
    const motor = this.soloSql(o);
    const base = {
      motor,
      tope: MAX_BYTES_REGISTRO_SQL,
      conDuracion: motor === 'postgresql',
      compartido: motor === 'postgresql',
    };
    const u = await this.ubicacion(o);
    if (!u) {
      return {
        ...base,
        gestionada: false,
        activo: false,
        apagaEn: null,
        tamano: null,
        fin: null,
        sinValores: false,
      };
    }
    let activo: boolean;
    try {
      activo = (await this.d.bd.registroEstado(o)).activo;
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf(
        'bd.registro_fallo',
        'No se pudo leer el estado del registro de consultas.',
      );
    }
    const k = this.clave(u);
    // Encendido sin un plazo vigente de esta sesión (una caída, otra sesión): se apaga.
    if (activo && !this.vivos.has(k)) {
      await this.apagar(o, 'arranque').catch(() => undefined);
      activo = (await this.d.bd.registroEstado(o).catch(() => ({ activo: true }))).activo;
    }
    if (!activo && this.vivos.has(k)) this.soltar(k);
    return {
      ...base,
      gestionada: true,
      activo,
      apagaEn: this.vivos.get(k)?.apagaEn ?? null,
      tamano: await tamanoDe(this.archivo(motor, u)),
      fin: activo ? null : (this.fines.get(k) ?? null),
      sinValores: await this.conDatosReales(o),
    };
  }

  private armar(
    k: string,
    o: ObjetivoBd,
    minutos: number,
    inicio: number,
    logOutput: string | null,
  ): void {
    this.soltar(k);
    const ms = minutos * 60_000;
    const cancelar = (this.d.programar ?? porDefectoProgramar)(() => {
      void this.apagar(o, 'plazo').catch(() => undefined);
    }, ms);
    this.vivos.set(k, { objetivo: o, apagaEn: this.ahora() + ms, cancelar, inicio, logOutput });
    this.cancelarVigilancia ??= (this.d.repetir ?? porDefectoRepetir)(
      () => void this.vigilar().catch(() => undefined),
      VIGILANCIA_REGISTRO_MS,
    );
  }

  private soltar(k: string): void {
    const v = this.vivos.get(k);
    v?.cancelar();
    this.vivos.delete(k);
    if (this.vivos.size === 0 && this.cancelarVigilancia) {
      this.cancelarVigilancia();
      this.cancelarVigilancia = null;
    }
  }

  /** Enciende o apaga (cambio global, con confirmación y solo en instancias propias). */
  async cambiar(
    o: ObjetivoBd,
    a: { activo: boolean; minutos?: number; confirmado: boolean },
  ): Promise<EstadoRegistroSql> {
    if (a.confirmado !== true) {
      throw new ErrorWolf(
        'bd.registro_confirmar',
        'Cambiar el registro de consultas afecta a todo el servidor: hay que confirmarlo.',
      );
    }
    const motor = this.soloSql(o);
    const minutos = a.minutos ?? MINUTOS_REGISTRO_DEFECTO;
    if (
      !Number.isInteger(minutos) ||
      minutos < MINUTOS_REGISTRO_MIN ||
      minutos > MINUTOS_REGISTRO_MAX
    ) {
      throw new ErrorWolf('bd.registro_minutos_invalidos', 'Minutos no válidos.', {
        min: MINUTOS_REGISTRO_MIN,
        max: MINUTOS_REGISTRO_MAX,
      });
    }
    const u = await this.ubicacion(o);
    if (!u) {
      throw new ErrorWolf(
        'bd.registro_no_gestionada',
        'Solo se puede encender en una instancia gestionada por WolfCore Dev.',
      );
    }
    const k = this.clave(u);
    if (!a.activo) {
      await this.apagar(o, 'usuario');
      return this.estado(o);
    }
    const archivo = this.archivo(motor, u);
    let logOutput: string | null = null;
    this.encendiendo.add(k);
    try {
      if (motor !== 'postgresql') {
        // Lleva SQL con sus valores: carpeta propia, solo del usuario.
        await mkdir(path.dirname(archivo), { recursive: true });
        await this.d.restringir(path.dirname(archivo), { carpeta: true }).catch(() => false);
      }
      // La marca va antes de encender: si la app cae a medias, el arranque sabe qué apagar.
      await this.escribirMarca(u, { objetivo: String(o), logOutput: null });
      const r = await this.d.bd.registroAplicar(o, { activo: true, archivo });
      logOutput = r?.logOutput ?? null;
      await this.escribirMarca(u, { objetivo: String(o), logOutput });
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf('bd.registro_fallo', 'No se pudo cambiar el registro de consultas.');
    } finally {
      this.encendiendo.delete(k);
    }
    if (motor !== 'postgresql') await this.d.restringir(archivo).catch(() => false);
    this.fines.delete(k);
    this.armar(k, o, minutos, (await tamanoDe(u.log)) ?? 0, logOutput);
    return this.estado(o);
  }

  /** Apaga (sin confirmación: apagar siempre es seguro). */
  private async apagar(o: ObjetivoBd, fin: FinRegistroSql): Promise<void> {
    const motor = this.soloSql(o);
    const u = await this.ubicacion(o);
    if (!u) return;
    const k = this.clave(u);
    const logOutput = this.vivos.get(k)?.logOutput ?? (await this.leerMarca(u))?.logOutput ?? null;
    this.soltar(k);
    try {
      // log_output se restaura siempre (FILE, el de MySQL por defecto, si no se sabe el de antes).
      await this.d.bd.registroAplicar(o, {
        activo: false,
        archivo: this.archivo(motor, u),
        logOutput: logOutput ?? 'FILE',
      });
    } catch (e) {
      if (fin === 'usuario') {
        if (e instanceof ErrorWolf) throw e;
        throw new ErrorWolf('bd.registro_fallo', 'No se pudo cambiar el registro de consultas.');
      }
      // Sin poder apagarlo, la marca se queda: el próximo encendido del servidor lo reintenta.
      this.fines.set(k, fin);
      return;
    }
    await this.borrarMarca(u);
    if (fin !== 'usuario') this.fines.set(k, fin);
  }

  private rutaMarca(u: UbicacionInstancia): string {
    return this.d.rutas.logs('consultas', 'encendidos', `${u.servicio}-${u.claveDatos}.json`);
  }

  private async escribirMarca(u: UbicacionInstancia, m: MarcaRegistro): Promise<void> {
    const ruta = this.rutaMarca(u);
    await mkdir(path.dirname(ruta), { recursive: true });
    await writeFile(ruta, JSON.stringify(m), 'utf8');
  }

  private async leerMarca(u: UbicacionInstancia): Promise<MarcaRegistro | null> {
    try {
      const x = JSON.parse(await readFile(this.rutaMarca(u), 'utf8')) as Partial<MarcaRegistro>;
      return typeof x.objetivo === 'string'
        ? { objetivo: x.objetivo, logOutput: typeof x.logOutput === 'string' ? x.logOutput : null }
        : null;
    } catch {
      return null;
    }
  }

  private async borrarMarca(u: UbicacionInstancia): Promise<void> {
    await rm(this.rutaMarca(u), { force: true }).catch(() => undefined);
  }

  /**
   * Un servidor gestionado acaba de encenderse (o se encontró encendido al abrir la app): si su
   * registro está encendido sin un plazo vigente de esta sesión (una caída, un cierre que no
   * terminó), se apaga y se restaura `log_output`. Nunca lanza.
   */
  async alEncenderServidor(o: ObjetivoBd): Promise<void> {
    try {
      this.soloSql(o);
      const u = await this.ubicacion(o);
      if (!u || this.vivos.has(this.clave(u)) || this.encendiendo.has(this.clave(u))) return;
      const marca = await this.leerMarca(u);
      const { activo } = await this.d.bd.registroEstado(o);
      if (activo) await this.apagar(o, 'arranque');
      else if (marca) await this.borrarMarca(u);
    } catch {
      // Servidor aún sin responder: la marca sigue y se reintenta en el próximo encendido.
    }
  }

  /** Al abrir la app: los registros que dejó encendidos una sesión anterior (por sus marcas). */
  async revisarAlIniciar(): Promise<void> {
    let nombres: string[];
    try {
      nombres = await readdir(this.d.rutas.logs('consultas', 'encendidos'));
    } catch {
      return;
    }
    for (const n of nombres.filter((x) => x.endsWith('.json'))) {
      try {
        const x = JSON.parse(
          await readFile(this.d.rutas.logs('consultas', 'encendidos', n), 'utf8'),
        ) as Partial<MarcaRegistro>;
        if (typeof x.objetivo === 'string') {
          await this.alEncenderServidor(x.objetivo as ObjetivoBd);
        }
      } catch {
        // Marca ilegible: se deja; el encendido del servidor lo revisará igual.
      }
    }
  }

  /** Tope de tamaño: MySQL rota a `.1`; PostgreSQL se apaga al crecer más del tope. */
  async vigilar(): Promise<void> {
    for (const [k, v] of [...this.vivos]) {
      const motor = this.soloSql(v.objetivo);
      const u = await this.ubicacion(v.objetivo);
      if (!u) {
        this.soltar(k);
        continue;
      }
      const archivo = this.archivo(motor, u);
      const tam = (await tamanoDe(archivo)) ?? 0;
      if (motor === 'postgresql') {
        if (tam - v.inicio > MAX_BYTES_REGISTRO_SQL) await this.apagar(v.objetivo, 'tope');
        continue;
      }
      if (tam <= MAX_BYTES_REGISTRO_SQL) continue;
      // Con el registro apagado un instante, el archivo no está abierto (Windows no deja renombrarlo).
      await this.d.bd
        .registroAplicar(v.objetivo, { activo: false, archivo })
        .catch(() => undefined);
      await rm(`${archivo}.1`, { force: true }).catch(() => undefined);
      await rename(archivo, `${archivo}.1`).catch(() => undefined);
      await this.d.bd
        .registroAplicar(v.objetivo, { activo: true, archivo })
        .catch(() => this.apagar(v.objetivo, 'tope'));
      await this.d.restringir(archivo).catch(() => false);
    }
  }

  /**
   * Lo registrado desde `cursor` (o la cola del archivo si es null). El visor la pide cada pocos
   * segundos mientras está abierto y no en pausa.
   */
  async leer(o: ObjetivoBd, cursor: number | null): Promise<LecturaRegistroSql> {
    const motor = this.soloSql(o);
    const u = await this.ubicacion(o);
    if (!u) return { entradas: [], cursor: 0, reiniciado: false, truncado: false };
    await this.vigilar().catch(() => undefined);
    const archivo = this.archivo(motor, u);
    let f;
    try {
      f = await open(archivo, 'r');
    } catch {
      return {
        entradas: [],
        cursor: 0,
        reiniciado: cursor !== null && cursor > 0,
        truncado: false,
      };
    }
    let texto: string;
    let desde: number;
    let reiniciado = false;
    let truncado = false;
    let fin: number;
    try {
      const { size } = await f.stat();
      if (cursor === null || cursor > size) {
        reiniciado = cursor !== null;
        desde = Math.max(0, size - COLA_INICIAL_REGISTRO);
      } else desde = cursor;
      fin = Math.min(size, desde + MAX_LECTURA_REGISTRO);
      truncado = fin < size;
      const b = Buffer.alloc(fin - desde);
      let leidos = 0;
      while (leidos < b.length) {
        const { bytesRead } = await f.read(b, leidos, b.length - leidos, desde + leidos);
        if (bytesRead === 0) break;
        leidos += bytesRead;
      }
      // Solo líneas completas: lo que sigue a la última se lee la próxima vez.
      const ultimo = b.subarray(0, leidos).lastIndexOf(0x0a);
      const util = ultimo < 0 ? 0 : ultimo + 1;
      fin = desde + util;
      texto = b.subarray(0, util).toString('utf8');
      // Al empezar por la mitad del archivo, la primera línea puede estar cortada.
      if (desde > 0 && (cursor === null || reiniciado)) {
        const nl = texto.indexOf('\n');
        const salto = nl < 0 ? texto.length : nl + 1;
        desde += Buffer.byteLength(texto.slice(0, salto), 'utf8');
        texto = texto.slice(salto);
      }
    } finally {
      await f.close();
    }
    const crudas =
      motor === 'postgresql'
        ? parsearPostgresTodas(texto, desde)
        : parsearGeneralMysql(texto, desde);
    const sinValores = await this.conDatosReales(o);
    const dialecto = motor === 'postgresql' ? 'postgresql' : 'mysql';
    const ultimas = crudas.slice(-MAX_ENTRADAS_REGISTRO);
    return {
      entradas: ultimas.map((c) => ({
        id: String(c.pos),
        fecha: c.fecha,
        base: c.base,
        tipo: tipoSentencia(c.sql),
        sql: sinValores ? normalizarSql(c.sql, dialecto, { estricto: true }) : c.sql,
        duracionMs: c.duracionMs,
      })),
      cursor: fin,
      reiniciado,
      truncado: truncado || crudas.length > ultimas.length,
    };
  }

  /**
   * Borra el archivo del registro (exige `confirmado === true`). En MySQL/MariaDB se borran el
   * archivo y su `.1` (si está encendido, se apaga un instante y se vuelve a encender); en
   * PostgreSQL las sentencias están en el registro del servicio, que se vacía entero.
   */
  async borrar(o: ObjetivoBd, confirmado: boolean): Promise<EstadoRegistroSql> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'bd.registro_confirmar',
        'Borrar el registro de consultas hay que confirmarlo.',
      );
    }
    const motor = this.soloSql(o);
    const u = await this.ubicacion(o);
    if (!u) {
      throw new ErrorWolf(
        'bd.registro_no_gestionada',
        'Solo se puede borrar en una instancia gestionada por WolfCore Dev.',
      );
    }
    const archivo = this.archivo(motor, u);
    try {
      if (motor === 'postgresql') {
        await truncate(archivo, 0).catch((e: NodeJS.ErrnoException) => {
          if (e.code !== 'ENOENT') throw e;
        });
      } else {
        const encendido = this.vivos.has(this.clave(u));
        if (encendido) await this.d.bd.registroAplicar(o, { activo: false, archivo });
        await rm(archivo, { force: true });
        await rm(`${archivo}.1`, { force: true });
        if (encendido) {
          await this.d.bd.registroAplicar(o, { activo: true, archivo });
          await this.d.restringir(archivo).catch(() => false);
        }
      }
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf('bd.registro_fallo', 'No se pudo borrar el registro de consultas.');
    }
    return this.estado(o);
  }

  /** Al cerrar la app: apaga todo lo que se encendió (con un plazo corto por servidor). */
  async apagarTodo(plazoMs = 5000): Promise<void> {
    await Promise.all(
      [...this.vivos.values()].map((v) =>
        Promise.race([
          this.apagar(v.objetivo, 'cierre').catch(() => undefined),
          new Promise<void>((ok) => {
            const t = setTimeout(ok, plazoMs);
            t.unref?.();
          }),
        ]),
      ),
    );
  }
}
