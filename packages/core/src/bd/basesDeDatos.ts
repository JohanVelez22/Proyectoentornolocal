import { existsSync, readdirSync } from 'node:fs';
import { ErrorWolf } from '../errores';
import path from 'node:path';
import type { Ejecutor } from '../plataforma/tipos';
import type { Rutas } from '../rutas';
import { compararVersiones } from '../servicios/nginx';
import { NOMBRE_SERVICIO } from '../servicios/definicion';
import { esIdInstancia, parsearInstancia } from '../servicios/instancias';
import type {
  ClaveCredencial,
  Credenciales,
  EstadoInstancia,
  EstadoServicio,
  IdInstancia,
  TipoSitio,
} from '../tipos';
import type { ConsultaSql } from './auditoriaClaves/tablas';
import {
  ClienteMysql,
  validarNombreBd,
  type FabricaConexion,
  type ResultadoCrearBase,
} from './clienteMysql';
import {
  ClientePostgres,
  validarNombrePg,
  type FabricaConexionPg,
  type ResultadoCrearBasePg,
} from './clientePostgres';
import { bloqueEnv, type DatosConexion, type MotorBd } from './env';
import { USUARIO_LECTOR, generarClaveBd } from './usuarioProyecto';
import type { InventarioTraslado, NombresTraslado, ResultadoCompletar } from './traslado';
import {
  leerEsquemaMysql,
  leerEsquemaPostgres,
  PLAZO_ESQUEMA_MS,
  type EsquemaBase,
} from './esquema';
import { nombreEjecutable } from '../plataforma/sistema';
import {
  construirConsultaFilas,
  escaparIdMysql,
  normalizarPagina,
  MAX_FILAS_CONSULTA,
  type FilasExplorador,
  type MotorExplorador,
  type OpcionesFilas,
  type ResultadoConsultaExplorador,
  type ResultadoEscrituraExplorador,
} from './explorador';
import {
  claseEscrituraExplorador,
  dividirSentencias,
  esConsultaLecturaMysql,
  esConsultaLecturaPg,
} from './sqlPermitido';
import {
  activarVectorEnBases,
  activarVectorEnPlantilla,
  estadoPlantilla,
  estadoVectorBases,
  quitarVectorDePlantilla,
  type EstadoVectorBases,
  type PuertoVector,
  type ResultadoBaseVector,
} from './pgvectorBases';

export {
  bloqueEnv,
  MASCARA_CLAVE,
  vistaConexion,
  type DatosConexion,
  type DatosConexionVista,
  type MotorBd,
} from './env';

export interface BaseListada {
  nombre: string;
  tamanoBytes: number;
}

export interface OpcionesCrearBase {
  usuario?: string;
  clave?: string;
  /**
   * Si el usuario ya existe, cambiar su clave a `clave`. Solo tras una confirmación explícita:
   * sin esto, un usuario existente conserva su clave y una distinta da `bd.usuario_clave_distinta`.
   */
  cambiarClave?: boolean;
  /** La base debe ser nueva: si ya existe falla con `proyectos.base_existe`. */
  nueva?: boolean;
  /** Justo después de crear la base (no si ya existía); ver `OpcionesCrearBaseMotor`. */
  alCrearBase?: () => void;
  /** PostgreSQL: cerrar a PUBLIC una base que ya existía porque la creó este proyecto. */
  aislar?: boolean;
}

export type ResultadoCrear = ResultadoCrearBase | ResultadoCrearBasePg;

/** Un motor (su instancia predeterminada) o una instancia concreta (`mysql@8.0`). */
export type ObjetivoBd = MotorBd | IdInstancia;

const MOTORES: readonly string[] = ['mysql', 'mariadb', 'postgresql', 'mongodb'];

/** Motor de un objetivo; una instancia de un servicio que no es base de datos se rechaza. */
export function motorDe(objetivo: ObjetivoBd): MotorBd {
  const m = esIdInstancia(objetivo) ? parsearInstancia(objetivo).servicio : objetivo;
  if (!MOTORES.includes(m)) {
    throw new ErrorWolf('instancias.id_invalido', 'El identificador de la instancia no es válido.');
  }
  return m as MotorBd;
}

export interface DepsBasesDeDatos {
  servicios: {
    estados(): Promise<EstadoServicio[]>;
    /** Instancias de un servicio (con las implícitas); sin esto, solo motores. */
    instancias?(servicio: MotorBd): Promise<EstadoInstancia[]>;
  };
  credenciales: { leer(id: ClaveCredencial): Promise<Credenciales | null> };
  /**
   * Almacén cifrado para la clave del usuario de SOLO LECTURA del explorador (QA 1.0.1). Lo cablea
   * el proceso principal a `AlmacenSecretos`. Sin esto, el modo lectura no puede usar el usuario de
   * solo lectura y se rechaza (nunca cae al administrador).
   */
  secretosLector?: {
    leer(clave: string): Promise<string | null>;
    guardar(clave: string, valor: string): Promise<void>;
  };
  rutas: Rutas;
  exec: Ejecutor;
  fabricas?: { mysql?: FabricaConexion; postgres?: FabricaConexionPg };
  /**
   * Confirma una escritura del explorador de datos. La pone el proceso principal con un diálogo
   * NATIVO (no un booleano de la ventana): recibe cuántas filas tocaría la sentencia y decide si
   * se aplica. Sin esto, una escritura del explorador nunca se confirma (se deshace).
   */
  confirmarEscritura?(info: {
    base: string;
    motor: MotorBd;
    sql: string;
    filas: number;
  }): Promise<boolean>;
}

/** Nombres de base válidos en MongoDB. */
export const NOMBRE_BD_MONGO = /^[A-Za-z0-9_-]{1,63}$/;
const NOMBRE_MONGO = NOMBRE_BD_MONGO;
const SISTEMA_MONGO = ['admin', 'local', 'config'];
const USUARIO: Record<MotorBd, string> = {
  mysql: 'root',
  mariadb: 'root',
  postgresql: 'postgres',
  mongodb: '',
};

function validarMongo(nombre: string): void {
  if (!NOMBRE_MONGO.test(nombre)) {
    throw new Error(
      `El nombre "${nombre}" no es válido: use solo letras, números, guion y guion bajo (hasta 63 caracteres).`,
    );
  }
}

function noSistemaMongo(nombre: string, verbo: 'borrar' | 'crear'): void {
  if (SISTEMA_MONGO.includes(nombre.toLowerCase())) {
    throw new Error(`No se puede ${verbo} la base del sistema ${nombre}.`);
  }
}

/** mongosh más reciente instalado (es un paquete aparte), o null. */
function buscarMongosh(rutas: Rutas): string | null {
  const carpeta = path.dirname(rutas.bin('mongosh', '0'));
  if (!existsSync(carpeta)) return null;
  for (const v of readdirSync(carpeta).sort(compararVersiones).reverse()) {
    const ruta = path.join(rutas.bin('mongosh', v), 'bin', nombreEjecutable('mongosh'));
    if (existsSync(ruta)) return ruta;
  }
  return null;
}

/** Listar, crear y borrar bases de los cuatro motores y armar sus datos de conexión. */
/** Valores válidos de `log_output` (FILE, TABLE, NONE, separados por comas). */
const SALIDA_LOG_VALIDA = /^(?:FILE|TABLE|NONE)(?:,(?:FILE|TABLE|NONE))*$/i;

export class BasesDeDatos {
  constructor(private readonly d: DepsBasesDeDatos) {}

  /** Confirmación de escritura del explorador puesta por el proceso principal (diálogo nativo). */
  private confirmarEscr?: DepsBasesDeDatos['confirmarEscritura'];

  /** El proceso principal inyecta aquí el diálogo nativo que confirma una escritura del explorador. */
  fijarConfirmarEscritura(fn: NonNullable<DepsBasesDeDatos['confirmarEscritura']>): void {
    this.confirmarEscr = fn;
  }

  /** Almacén cifrado para la clave del usuario de solo lectura, puesto por el proceso principal. */
  private secretosLectorIny?: DepsBasesDeDatos['secretosLector'];

  /** El proceso principal inyecta aquí su `AlmacenSecretos` para la clave del usuario de lectura. */
  fijarSecretosLector(fn: NonNullable<DepsBasesDeDatos['secretosLector']>): void {
    this.secretosLectorIny = fn;
  }

  /**
   * Puerto y credencial de un objetivo encendido. Un motor = su predeterminada; una instancia,
   * la suya (con la forma de una sola instancia, la credencial del servicio).
   */
  private async estado(objetivo: ObjetivoBd): Promise<{
    motor: MotorBd;
    puerto: number;
    instancia?: IdInstancia;
    credencial: ClaveCredencial;
  }> {
    const motor = motorDe(objetivo);
    const nombre = esIdInstancia(objetivo) ? objetivo : NOMBRE_SERVICIO[motor];
    const apagado = (): ErrorWolf =>
      new ErrorWolf('bd.encender_servicio', `Encienda ${nombre} para administrar sus bases`, {
        nombre,
      });
    const e = (await this.d.servicios.estados()).find((x) => x.id === motor);
    if (!esIdInstancia(objetivo)) {
      if (!e || e.estado !== 'encendido' || e.puertos[0] === undefined) throw apagado();
      const pred = e.instancias?.find((i) => i.predeterminada);
      return pred
        ? { motor, puerto: e.puertos[0], instancia: pred.id, credencial: pred.id }
        : { motor, puerto: e.puertos[0], credencial: motor };
    }
    const lista = (await this.d.servicios.instancias?.(motor)) ?? [];
    const i = lista.find((x) => x.id === objetivo);
    if (!i) {
      throw new ErrorWolf('instancias.no_existe', `No existe la instancia ${objetivo}.`, {
        id: objetivo,
      });
    }
    if (i.estado !== 'encendido') throw apagado();
    // Sin instancias configuradas (la única, implícita), la credencial es la del servicio.
    const implicita = e !== undefined && e.instancias === undefined;
    return {
      motor,
      puerto: i.puerto,
      ...(implicita ? {} : { instancia: i.id }),
      credencial: implicita ? motor : i.id,
    };
  }

  /** Datos para conectar a un motor o instancia encendidos (la clave sale de credenciales.json). */
  async conexion(objetivo: ObjetivoBd): Promise<DatosConexion> {
    const { motor, puerto, instancia, credencial } = await this.estado(objetivo);
    const extra = instancia ? { instancia } : {};
    if (motor === 'mongodb') {
      return { host: '127.0.0.1', puerto, usuario: '', clave: null, ...extra };
    }
    const cred = await this.d.credenciales.leer(credencial);
    if (!cred) {
      throw new ErrorWolf(
        'bd.sin_credenciales',
        `No hay credenciales guardadas de ${NOMBRE_SERVICIO[motor]}.`,
        { nombre: NOMBRE_SERVICIO[motor] },
      );
    }
    return { host: '127.0.0.1', puerto, usuario: USUARIO[motor], clave: cred.clave, ...extra };
  }

  /** Instancias (motor+credencial+base) con el usuario de solo lectura ya aprovisionado este proceso. */
  private readonly lectorListo = new Set<string>();

  /**
   * Datos de conexión del explorador en modo LECTURA: nunca el administrador, sino el usuario
   * dedicado de solo lectura (`wolfcore_lector`). Lo aprovisiona (crea o repara, idempotente) en la
   * instancia que gestiona WolfCore usando la cuenta admin, guarda su clave en el almacén cifrado
   * (la genera si falta) y devuelve los datos para conectar con ese usuario. Sin almacén de secretos
   * se rechaza: jamás se cae al administrador (QA 1.0.1).
   */
  private async conexionLectura(objetivo: ObjetivoBd, base: string): Promise<DatosConexion> {
    const secretos = this.secretosLectorIny ?? this.d.secretosLector;
    if (!secretos) {
      throw new ErrorWolf(
        'bd.lector_no_disponible',
        'No se puede abrir el modo lectura con el usuario de solo lectura.',
      );
    }
    const motor = motorDe(objetivo);
    const admin = await this.conexion(objetivo);
    const idInstancia = admin.instancia ?? motor;
    const claveSecreto = `lector:${idInstancia}`;
    let clave = await secretos.leer(claveSecreto).catch(() => null);
    if (!clave) {
      clave = generarClaveBd();
      await secretos.guardar(claveSecreto, clave);
    }
    const cacheKey = `${motor}:${idInstancia}:${base}`;
    if (!this.lectorListo.has(cacheKey)) {
      await this.provisionarLector(motor, base, admin, clave);
      this.lectorListo.add(cacheKey);
    }
    const extra = admin.instancia ? { instancia: admin.instancia } : {};
    return { host: '127.0.0.1', puerto: admin.puerto, usuario: USUARIO_LECTOR, clave, ...extra };
  }

  /** Crea o repara (idempotente) el usuario de solo lectura en la instancia, con la cuenta admin. */
  private async provisionarLector(
    motor: MotorBd,
    base: string,
    admin: DatosConexion,
    clave: string,
  ): Promise<void> {
    if (motor === 'postgresql') {
      const c = new ClientePostgres(this.d.fabricas?.postgres);
      try {
        await c.conectar({
          host: admin.host,
          puerto: admin.puerto,
          usuario: admin.usuario,
          clave: admin.clave ?? '',
          base,
        });
        await c.asegurarRolLector(USUARIO_LECTOR, clave, base);
      } finally {
        await c.cerrar();
      }
    } else {
      const c = new ClienteMysql(this.d.fabricas?.mysql);
      try {
        await c.conectar({
          host: admin.host,
          puerto: admin.puerto,
          usuario: admin.usuario,
          clave: admin.clave ?? '',
        });
        await c.asegurarUsuarioLector(USUARIO_LECTOR, clave);
      } finally {
        await c.cerrar();
      }
    }
  }

  async bloqueEnv(
    objetivo: ObjetivoBd,
    base: string,
    tipoProyecto: TipoSitio | 'generico',
    envActual?: string,
    enmascarar = false,
  ): Promise<string> {
    const x = await this.conexion(objetivo);
    return bloqueEnv(motorDe(objetivo), base, tipoProyecto, x, envActual, enmascarar);
  }

  private async conMysql<T>(objetivo: ObjetivoBd, fn: (c: ClienteMysql) => Promise<T>): Promise<T> {
    const x = await this.conexion(objetivo);
    const c = new ClienteMysql(this.d.fabricas?.mysql);
    await c.conectar({ host: x.host, puerto: x.puerto, usuario: x.usuario, clave: x.clave ?? '' });
    try {
      return await fn(c);
    } finally {
      await c.cerrar();
    }
  }

  private async conPostgres<T>(
    fn: (c: ClientePostgres) => Promise<T>,
    objetivo: ObjetivoBd = 'postgresql',
  ): Promise<T> {
    const x = await this.conexion(objetivo);
    const c = new ClientePostgres(this.d.fabricas?.postgres);
    await c.conectar({ host: x.host, puerto: x.puerto, usuario: x.usuario, clave: x.clave ?? '' });
    try {
      return await fn(c);
    } finally {
      await c.cerrar();
    }
  }

  private async mongosh(js: string, objetivo: ObjetivoBd = 'mongodb'): Promise<unknown> {
    const x = await this.conexion(objetivo);
    const sh = buscarMongosh(this.d.rutas);
    if (!sh)
      throw new ErrorWolf(
        'bd.mongosh_faltante',
        'Falta mongosh: instálelo desde Servicios para administrar MongoDB.',
      );
    const r = await this.d.exec(
      sh,
      ['--quiet', '--host', x.host, '--port', String(x.puerto), '--eval', js],
      { timeoutMs: 30_000 },
    );
    if (r.codigo !== 0) throw new Error('MongoDB rechazó la operación.');
    const texto = r.stdout.trim();
    if (!texto) return null;
    try {
      return JSON.parse(texto.split(/\r?\n/).at(-1)!);
    } catch {
      throw new Error('MongoDB devolvió una respuesta que no se entiende.');
    }
  }

  async listar(objetivo: ObjetivoBd): Promise<BaseListada[]> {
    const motor = motorDe(objetivo);
    let bases: BaseListada[];
    if (motor === 'mongodb') {
      const r = await this.mongosh(
        "EJSON.stringify(db.getSiblingDB('admin').adminCommand({listDatabases:1}).databases" +
          '.map(d=>({nombre:d.name,tamanoBytes:d.sizeOnDisk})))',
        objetivo,
      );
      if (!Array.isArray(r)) throw new Error('MongoDB devolvió una respuesta que no se entiende.');
      bases = (r as BaseListada[])
        .filter((b) => b && typeof b.nombre === 'string' && b.nombre !== '')
        .filter((b) => !SISTEMA_MONGO.includes(b.nombre))
        .map((b) => ({ nombre: String(b.nombre), tamanoBytes: Number(b.tamanoBytes) || 0 }));
    } else if (motor === 'postgresql') {
      bases = await this.conPostgres((c) => c.listarBases(), objetivo);
    } else {
      bases = await this.conMysql(objetivo, (c) => c.listarBases());
    }
    return [...bases].sort((a, b) => a.nombre.localeCompare(b.nombre));
  }

  async crear(
    objetivo: ObjetivoBd,
    nombre: string,
    opts: OpcionesCrearBase = {},
  ): Promise<ResultadoCrear> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') {
      await this.estado(objetivo);
      validarMongo(nombre);
      noSistemaMongo(nombre, 'crear');
      if (opts.nueva && (await this.listar(objetivo)).some((x) => x.nombre === nombre)) {
        throw new ErrorWolf('proyectos.base_existe', `La base ${nombre} ya existe.`, { nombre });
      }
      // En MongoDB una base existe solo si tiene una colección.
      await this.mongosh(
        `EJSON.stringify(db.getSiblingDB('${nombre}').createCollection('_pel_init'))`,
        objetivo,
      );
      return { usuarioActualizado: false };
    }
    if (motor === 'postgresql') {
      return this.conPostgres((c) => c.crearBase(nombre, opts), objetivo);
    }
    return this.conMysql(objetivo, (c) => c.crearBase(nombre, opts));
  }

  /** true si la base existe y tiene alguna tabla (false si no existe). */
  async tieneTablas(objetivo: ObjetivoBd, nombre: string): Promise<boolean> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') throw new Error('MongoDB no se revisa por tablas.');
    if (motor === 'postgresql') {
      return this.conPostgres(async (c) => {
        // Conectar a una base que no existe fallaría: se mira antes la lista.
        const hay = await c.listarBases();
        return hay.some((b) => b.nombre === nombre) && c.tieneTablas(nombre);
      }, objetivo);
    }
    return this.conMysql(objetivo, (c) => c.tieneTablas(nombre));
  }

  /** Tablas y bytes de una base que existe (solo lectura; para las instantáneas). */
  async estadoBase(
    objetivo: ObjetivoBd,
    nombre: string,
  ): Promise<{ tablas: number; bytes: number }> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') throw new Error('MongoDB no se revisa por tablas.');
    const base = (await this.listar(objetivo)).find((b) => b.nombre === nombre);
    if (!base) return { tablas: 0, bytes: 0 };
    const bytes = base.tamanoBytes;
    const tablas =
      motor === 'postgresql'
        ? await this.conPostgres((c) => c.contarTablas(nombre), objetivo)
        : await this.conMysql(objetivo, (c) => c.contarTablas(nombre));
    return { tablas, bytes };
  }

  /**
   * Usuario (MySQL, MariaDB) o rol (PostgreSQL) temporal, limitado a `base`, para ejecutar SQL de
   * confianza dudosa. `retirar` lo borra (en PostgreSQL devuelve antes la base al administrador).
   */
  async usuarioTemporal(
    objetivo: ObjetivoBd,
    base: string,
    /**
     * `dueno`: para restaurar un respaldo ajeno. En PostgreSQL es el mismo rol temporal dueño de
     * la base; en MySQL y MariaDB, la cuenta por base que queda como DEFINER de lo que el respaldo
     * crea (se conserva bloqueada al retirar, no se borra).
     */
    privilegios: 'todos' | 'datos' | 'lectura' | 'escritura' | 'dueno' = 'todos',
  ): Promise<{ usuario: string; clave: string; retirar: () => Promise<void> }> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') throw new Error('MongoDB no usa usuarios temporales de SQL.');
    if (motor !== 'postgresql' && privilegios === 'dueno') {
      const r = await this.conMysql(objetivo, (c) => c.abrirDuenoObjetos(base));
      return {
        usuario: r.usuario,
        clave: r.clave,
        retirar: () => this.conMysql(objetivo, (c) => c.cerrarDuenoObjetos(base, r.rutinas)),
      };
    }
    if (motor === 'postgresql') {
      if (privilegios === 'lectura' || privilegios === 'escritura') {
        throw new Error('PostgreSQL no usa roles temporales de lectura: ver abrirConsulta.');
      }
      const r = await this.conPostgres((c) => c.crearRolTemporal(base), objetivo);
      return {
        ...r,
        retirar: () => this.conPostgres((c) => c.retirarRolTemporal(r.usuario, base), objetivo),
      };
    }
    const r = await this.conMysql(objetivo, (c) =>
      c.crearUsuarioTemporal(base, privilegios as Exclude<typeof privilegios, 'dueno'>),
    );
    return {
      ...r,
      retirar: () => this.conMysql(objetivo, (c) => c.borrarUsuarioTemporal(r.usuario)),
    };
  }

  /**
   * Conexión a UNA base para la auditoría de contraseñas (D20), con el menor poder viable:
   * - MySQL y MariaDB: un usuario temporal limitado a la base con solo SELECT (`lectura`) o
   *   SELECT y UPDATE (`escritura`); se borra al cerrar.
   * - PostgreSQL: un rol temporal `wolf_tmp_*` (LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT,
   *   que no es dueño de nada) con CONNECT en la base, USAGE en el esquema, SELECT en la tabla y,
   *   solo para restablecer, UPDATE de la columna del hash. El administrador solo lee el catálogo.
   * Los nombres de tabla y de columna los valida `TablasSql` contra el catálogo antes de usarlos.
   */
  async abrirConsulta(
    objetivo: ObjetivoBd,
    base: string,
    modo: 'lectura' | 'escritura',
    plazoMs: number,
  ): Promise<ConsultaSql> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') {
      throw new ErrorWolf(
        'auditoria.motor_no_soportado',
        'La auditoría de contraseñas es para MySQL, MariaDB y PostgreSQL.',
      );
    }
    const x = await this.conexion(objetivo);
    if (motor === 'postgresql') {
      validarNombrePg(base);
      const fab = this.d.fabricas?.postgres;
      /** Conexión a la base con el `search_path` del catálogo: ningún esquema ajeno tapa un operador. */
      const conectar = async (usuario: string, clave: string): Promise<ClientePostgres> => {
        const c = new ClientePostgres(fab);
        await c.conectar({ host: x.host, puerto: x.puerto, usuario, clave, base });
        try {
          await c.consultar('SET search_path = pg_catalog, pg_temp');
          await c.consultar(`SET statement_timeout = ${Math.max(1000, Math.floor(plazoMs))}`);
        } catch (e) {
          await c.cerrar();
          throw e;
        }
        return c;
      };
      // El administrador solo lee el catálogo (sesión en solo lectura) para validar la tabla;
      // luego `limitar` crea el rol temporal y todo lo demás va con él.
      const admin = await conectar(x.usuario, x.clave ?? '');
      let activo = admin;
      let rol: { usuario: string; clave: string } | null = null;
      let conRol: ClientePostgres | null = null;
      let destino: { esquema: string; tabla: string } | null = null;
      try {
        await admin.consultar('SET default_transaction_read_only = on');
      } catch (e) {
        await admin.cerrar();
        throw e;
      }
      return {
        motor,
        consultar: (s, p) => activo.consultar(s, p),
        async limitar(o) {
          const gestor = await conectar(x.usuario, x.clave ?? '');
          try {
            rol = await gestor.crearRolAuditoria({
              base,
              esquema: o.esquema,
              tabla: o.tabla,
              columnaHash: o.columnaHash,
              escritura: modo === 'escritura',
            });
          } finally {
            await gestor.cerrar();
          }
          destino = { esquema: o.esquema, tabla: o.tabla };
          conRol = await conectar(rol.usuario, rol.clave);
          if (modo === 'lectura') await conRol.consultar('SET default_transaction_read_only = on');
          activo = conRol;
        },
        async cerrar() {
          await (conRol as ClientePostgres | null)?.cerrar();
          await admin.cerrar();
          const r = rol as { usuario: string; clave: string } | null;
          const dest = destino as { esquema: string; tabla: string } | null;
          if (r && dest) {
            // REVOKE, DROP OWNED y DROP ROLE; si algo falla, `limpiarTemporales` lo recoge al vencer.
            const gestor = await conectar(x.usuario, x.clave ?? '').catch(() => null);
            if (gestor) {
              await gestor
                .retirarRolAuditoria({ usuario: r.usuario, base, ...dest })
                .catch(() => undefined);
              await gestor.cerrar();
            }
          }
        },
      };
    }
    validarNombreBd(base);
    const temporal = await this.usuarioTemporal(objetivo, base, modo);
    const c = new ClienteMysql(this.d.fabricas?.mysql, { limiteMs: plazoMs });
    try {
      await c.conectar({
        host: x.host,
        puerto: x.puerto,
        usuario: temporal.usuario,
        clave: temporal.clave,
      });
    } catch (e) {
      await temporal.retirar().catch(() => undefined);
      throw e;
    }
    if (modo === 'escritura') {
      // Nada de recortes ni conversiones silenciosas: si el hash no cabe, falla.
      await c
        .consultar(
          "SET SESSION sql_mode = CONCAT_WS(',', NULLIF(@@SESSION.sql_mode, ''), 'STRICT_ALL_TABLES')",
        )
        .catch(async (e) => {
          await c.cerrar();
          await temporal.retirar().catch(() => undefined);
          throw e;
        });
    }
    return {
      motor,
      consultar: (s, p) => c.consultar(s, p),
      cerrar: async () => {
        await c.cerrar();
        await temporal.retirar().catch(() => undefined);
      },
    };
  }

  /**
   * Después de restaurar un esquema en una base con usuario propio: en PostgreSQL pasa la base y
   * sus objetos a ese usuario (en MySQL y MariaDB sus permisos ya cubren toda la base).
   */
  async entregarBase(objetivo: ObjetivoBd, base: string, usuario: string): Promise<void> {
    if (motorDe(objetivo) !== 'postgresql') return;
    await this.conPostgres((c) => c.entregarBase(base, usuario), objetivo);
  }

  /**
   * Antes de trasladar `base` a otra instancia (cambio de versión): sus objetos y sus usuarios,
   * con la huella de la clave, nunca la clave. Solo para pasárselo a `completarTraslado`.
   */
  async inventarioTraslado(objetivo: ObjetivoBd, base: string): Promise<InventarioTraslado | null> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') return null;
    if (motor === 'postgresql') {
      return this.conPostgres((c) => c.inventarioTraslado(base), objetivo);
    }
    return this.conMysql(objetivo, (c) => c.inventarioTraslado(base, motor));
  }

  /**
   * Tras restaurar `base` en `objetivo`: compara con el inventario del origen, vuelve a crear lo
   * que el volcado no trajo y copia los usuarios de la base. Devuelve avisos para la persona.
   */
  async completarTraslado(
    objetivo: ObjetivoBd,
    base: string,
    inventario: InventarioTraslado,
    nombres: NombresTraslado,
    clavesProyecto?: () => Promise<readonly string[]>,
  ): Promise<ResultadoCompletar> {
    const motor = motorDe(objetivo);
    if (inventario.motor === 'postgresql') {
      if (motor !== 'postgresql') throw new Error('El inventario es de otro motor.');
      return this.conPostgres((c) => c.completarTraslado(base, inventario, nombres), objetivo);
    }
    if (motor !== 'mysql' && motor !== 'mariadb')
      throw new Error('El inventario es de otro motor.');
    return this.conMysql(objetivo, (c) =>
      c.completarTraslado(base, inventario, nombres, clavesProyecto),
    );
  }

  /** Deja la base vacía: vuelta atrás de una restauración de esquema fallida. */
  async reiniciarBase(objetivo: ObjetivoBd, base: string): Promise<void> {
    if (motorDe(objetivo) === 'mongodb') throw new Error('MongoDB no se reinicia por SQL.');
    if (motorDe(objetivo) === 'postgresql') {
      await this.conPostgres((c) => c.reiniciarBase(base), objetivo);
      return;
    }
    await this.conMysql(objetivo, (c) => c.reiniciarBase(base));
  }

  /** Revisa el catálogo de una base de PostgreSQL ya restaurada; devuelve lo que no debería estar. */
  async auditarEsquema(
    objetivo: ObjetivoBd,
    base: string,
    o: { permitidas: readonly string[]; importada: boolean },
  ): Promise<string[]> {
    return this.conPostgres((c) => c.auditarCatalogo(base, o), objetivo);
  }

  /**
   * Esquema (solo metadatos) de una base de MySQL, MariaDB o PostgreSQL. El nombre se valida contra
   * la lista real de bases del servidor; la sesión va en solo lectura y con un plazo total de 15 s.
   */
  async esquema(objetivo: ObjetivoBd, base: string): Promise<EsquemaBase> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') {
      throw new ErrorWolf(
        'bd.esquema_motor_no_soportado',
        'El visor de esquema es para MySQL, MariaDB y PostgreSQL.',
      );
    }
    if (typeof base !== 'string' || !(await this.listar(objetivo)).some((b) => b.nombre === base)) {
      throw new ErrorWolf('bd.esquema_base_no_existe', 'La base no existe en ese servidor.');
    }
    const x = await this.conexion(objetivo);
    const fallo = (): ErrorWolf =>
      new ErrorWolf('bd.esquema_lectura_fallo', 'No se pudo leer el esquema de la base.');
    if (motor === 'postgresql') {
      validarNombrePg(base);
      const c = new ClientePostgres(this.d.fabricas?.postgres);
      let fin: ReturnType<typeof setTimeout> | undefined;
      try {
        const plazo = new Promise<never>((_r, rechazar) => {
          fin = setTimeout(() => rechazar(fallo()), PLAZO_ESQUEMA_MS);
        });
        return await Promise.race([
          (async () => {
            await c.conectar({
              host: x.host,
              puerto: x.puerto,
              usuario: x.usuario,
              clave: x.clave ?? '',
              base,
            });
            await c.consultar('SET search_path = pg_catalog, pg_temp');
            await c.consultar('SET default_transaction_read_only = on');
            await c.consultar(`SET statement_timeout = ${PLAZO_ESQUEMA_MS}`);
            return leerEsquemaPostgres((q, p) => c.consultar(q, p), base);
          })(),
          plazo,
        ]);
      } catch (e) {
        throw e instanceof ErrorWolf ? e : fallo();
      } finally {
        if (fin) clearTimeout(fin);
        await c.cerrar();
      }
    }
    validarNombreBd(base);
    // El plazo aborta con el error del catálogo del visor (no con «importar.cancelado»).
    const control = new AbortController();
    const fin = setTimeout(() => control.abort(fallo()), PLAZO_ESQUEMA_MS);
    const c = new ClienteMysql(this.d.fabricas?.mysql, { senal: control.signal });
    try {
      await c.conectar({
        host: x.host,
        puerto: x.puerto,
        usuario: x.usuario,
        clave: x.clave ?? '',
      });
      await c.consultar('SET SESSION TRANSACTION READ ONLY');
      return await leerEsquemaMysql((q, p) => c.consultar(q, p), motor, base);
    } catch (e) {
      throw e instanceof ErrorWolf ? e : fallo();
    } finally {
      clearTimeout(fin);
      await c.cerrar();
    }
  }

  // ---------------------------------------------------------------------------------------------
  // Explorador de datos (ronda 1.0.1): ver y consultar los DATOS de una base.
  //
  // Toda lectura va dentro de una transacción de SOLO LECTURA de la propia base (PostgreSQL:
  // `BEGIN TRANSACTION READ ONLY`; MySQL/MariaDB: `START TRANSACTION READ ONLY`). Es el servidor,
  // no un filtro de palabras, quien rechaza cualquier escritura: un `DROP`, un `DELETE` o un CTE
  // que escriba fallan y la transacción se deshace, así que los datos quedan intactos. Las
  // credenciales nunca salen a la ventana. La confirmación de una escritura la pone el proceso
  // principal con un diálogo nativo (`confirmarEscritura`), nunca un booleano de la ventana.
  // ---------------------------------------------------------------------------------------------

  private motorExplorador(motor: MotorBd): MotorExplorador {
    if (motor === 'mongodb') {
      throw new ErrorWolf(
        'bd.explorador_motor_no_soportado',
        'El explorador de datos es para MySQL, MariaDB y PostgreSQL.',
      );
    }
    return motor;
  }

  private async comprobarBaseExplorador(objetivo: ObjetivoBd, base: string): Promise<void> {
    if (typeof base !== 'string' || !(await this.listar(objetivo)).some((b) => b.nombre === base)) {
      throw new ErrorWolf('bd.explorador_base_no_existe', 'La base no existe en ese servidor.');
    }
  }

  /** Conecta a `base` y corre `fn` dentro de una transacción de solo lectura (PostgreSQL). */
  private async pgSoloLectura<T>(
    objetivo: ObjetivoBd,
    base: string,
    fn: (c: ClientePostgres) => Promise<T>,
  ): Promise<T> {
    const x = await this.conexionLectura(objetivo, base);
    validarNombrePg(base);
    const c = new ClientePostgres(this.d.fabricas?.postgres);
    try {
      await c.conectar({
        host: x.host,
        puerto: x.puerto,
        usuario: x.usuario,
        clave: x.clave ?? '',
        base,
      });
      await c.consultar(`SET statement_timeout = ${PLAZO_ESQUEMA_MS}`);
      await c.consultar('BEGIN TRANSACTION READ ONLY');
      try {
        return await fn(c);
      } finally {
        await c.consultar('ROLLBACK').catch(() => undefined);
      }
    } finally {
      await c.cerrar();
    }
  }

  /** Conecta a `base` y corre `fn` dentro de una transacción de solo lectura (MySQL/MariaDB). */
  private async mysqlSoloLectura<T>(
    objetivo: ObjetivoBd,
    base: string,
    fn: (c: ClienteMysql) => Promise<T>,
  ): Promise<T> {
    const x = await this.conexionLectura(objetivo, base);
    validarNombreBd(base);
    const c = new ClienteMysql(this.d.fabricas?.mysql);
    try {
      await c.conectar({
        host: x.host,
        puerto: x.puerto,
        usuario: x.usuario,
        clave: x.clave ?? '',
      });
      await c.consultar(`USE ${escaparIdMysql(base)}`);
      await c.consultar('START TRANSACTION READ ONLY');
      try {
        return await fn(c);
      } finally {
        await c.consultar('ROLLBACK').catch(() => undefined);
      }
    } finally {
      await c.cerrar();
    }
  }

  /**
   * Una página de una tabla: fila por fila, con filtros y orden. Devuelve `hayMas` (pide una fila
   * de más que el tamaño) para saber si existe la página siguiente sin un COUNT costoso.
   */
  async exploradorFilas(
    objetivo: ObjetivoBd,
    base: string,
    opc: OpcionesFilas,
  ): Promise<FilasExplorador> {
    const motor = this.motorExplorador(motorDe(objetivo));
    await this.comprobarBaseExplorador(objetivo, base);
    if (!opc || typeof opc.tabla !== 'string' || opc.tabla === '') {
      throw new ErrorWolf('bd.explorador_tabla_no_valida', 'Falta la tabla a explorar.');
    }
    const { pagina, tamano } = normalizarPagina(opc.pagina, opc.tamano);
    const correr = async (
      c: ClienteMysql | ClientePostgres,
      columnasValidas: string[],
    ): Promise<FilasExplorador> => {
      if (!columnasValidas.length) {
        throw new ErrorWolf('bd.explorador_tabla_no_existe', 'La tabla no existe en esa base.');
      }
      let armada: { sql: string; params: unknown[] };
      try {
        armada = construirConsultaFilas(motor, columnasValidas, { ...opc, pagina, tamano });
      } catch (e) {
        throw new ErrorWolf(
          'bd.explorador_filtro_no_valido',
          e instanceof Error ? e.message : 'El filtro o el orden no son válidos.',
        );
      }
      const det = await c.consultarDetalle(armada.sql, armada.params);
      const hayMas = det.filas.length > tamano;
      return {
        columnas: det.columnas.length ? det.columnas : columnasValidas,
        filas: hayMas ? det.filas.slice(0, tamano) : det.filas,
        pagina,
        tamano,
        hayMas,
      };
    };
    const SQL_COLS_PG =
      'SELECT column_name AS nombre FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2 ORDER BY ordinal_position';
    const SQL_COLS_MYSQL =
      'SELECT column_name AS nombre FROM information_schema.columns WHERE table_schema = ? AND table_name = ? ORDER BY ordinal_position';
    if (motor === 'postgresql') {
      return this.pgSoloLectura(objetivo, base, async (c) => {
        const esq = opc.esquema && opc.esquema !== '' ? opc.esquema : 'public';
        const cols = await c.consultar(SQL_COLS_PG, [esq, opc.tabla]);
        return correr(
          c,
          cols.map((f) => String(f.nombre)),
        );
      });
    }
    return this.mysqlSoloLectura(objetivo, base, async (c) => {
      const cols = await c.consultar(SQL_COLS_MYSQL, [base, opc.tabla]);
      return correr(
        c,
        cols.map((f) => String(f.nombre)),
      );
    });
  }

  /**
   * Una consulta SQL libre en modo SOLO LECTURA. Cualquier escritura la rechaza el servidor (va en
   * una transacción de solo lectura). El resultado se recorta a `MAX_FILAS_CONSULTA` filas.
   */
  async exploradorConsulta(
    objetivo: ObjetivoBd,
    base: string,
    sql: string,
  ): Promise<ResultadoConsultaExplorador> {
    const motor = this.motorExplorador(motorDe(objetivo));
    await this.comprobarBaseExplorador(objetivo, base);
    if (typeof sql !== 'string' || sql.trim() === '') {
      throw new ErrorWolf('bd.explorador_sql_vacio', 'Escriba una consulta.');
    }
    // Una sola sentencia: así una transacción de solo lectura no se puede «abrir» con un
    // `COMMIT; …` ni `ROLLBACK; …` encadenado (fuga de solo lectura, 1.0.1).
    const dialecto = motor === 'postgresql' ? 'postgresql' : 'mysql';
    const sentencias = dividirSentencias(sql, dialecto).filter((s) => s.trim() !== '');
    if (sentencias.length > 1) {
      throw new ErrorWolf(
        'bd.explorador_una_sentencia',
        'Ejecute una sola sentencia por consulta.',
      );
    }
    // Lista del modo lectura: se rechaza ANTES de enviar todo lo que no sea una lectura declarada.
    // En MySQL/MariaDB el DDL hace un COMMIT implícito que cierra `START TRANSACTION READ ONLY`, así
    // que esa transacción no basta (DROP/TRUNCATE/CREATE/RENAME/GRANT…). En PostgreSQL el DDL sí es
    // transaccional, pero el explorador conecta como superusuario y hay funciones (pg_read_file,
    // pg_sleep, pg_terminate_backend, set_config, COPY … TO/FROM PROGRAM…) que leen ficheros,
    // cuelgan o tienen efectos fuera de la transacción READ ONLY. En ambos, READ ONLY queda de
    // segunda barrera (QA 1.0.1).
    const primera = sentencias[0];
    const esLectura =
      primera === undefined ||
      (dialecto === 'mysql' ? esConsultaLecturaMysql(primera) : esConsultaLecturaPg(primera));
    if (!esLectura) {
      throw new ErrorWolf(
        'bd.explorador_solo_lectura',
        'En modo lectura solo se permiten consultas (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE o VALUES). Use el modo escritura para cambiar datos.',
      );
    }
    const correr = async (
      c: ClienteMysql | ClientePostgres,
    ): Promise<ResultadoConsultaExplorador> => {
      // `extendido`: fuerza el protocolo extendido en PostgreSQL (una sola sentencia por envío).
      const det = await c.consultarDetalle(sql, [], true);
      const truncado = det.filas.length > MAX_FILAS_CONSULTA;
      return {
        columnas: det.columnas,
        filas: truncado ? det.filas.slice(0, MAX_FILAS_CONSULTA) : det.filas,
        truncado,
      };
    };
    if (motor === 'postgresql') return this.pgSoloLectura(objetivo, base, correr);
    return this.mysqlSoloLectura(objetivo, base, correr);
  }

  /**
   * Una escritura SQL (una sola sentencia). El proceso principal la confirma con un diálogo NATIVO
   * (`confirmarEscritura`), al que se le dice cuántas filas tocaría. En PostgreSQL y en las
   * sentencias DML de MySQL/MariaDB se ejecuta dentro de una transacción: si no se confirma, se
   * deshace. El DDL de MySQL/MariaDB (CREATE/DROP/ALTER/TRUNCATE/RENAME) no es transaccional, así
   * que ahí se confirma ANTES de ejecutar. Sin `confirmarEscritura`, nunca se aplica.
   */
  async exploradorEscritura(
    objetivo: ObjetivoBd,
    base: string,
    sql: string,
  ): Promise<ResultadoEscrituraExplorador> {
    const motor = this.motorExplorador(motorDe(objetivo));
    await this.comprobarBaseExplorador(objetivo, base);
    if (typeof sql !== 'string' || sql.trim() === '') {
      throw new ErrorWolf('bd.explorador_sql_vacio', 'Escriba una sentencia.');
    }
    const dialecto = motor === 'postgresql' ? 'postgresql' : 'mysql';
    const sentencias = dividirSentencias(sql, dialecto).filter((s) => s.trim() !== '');
    if (sentencias.length > 1) {
      throw new ErrorWolf(
        'bd.explorador_una_sentencia',
        'Ejecute una sola sentencia por escritura.',
      );
    }
    if (sentencias.length === 0) {
      throw new ErrorWolf('bd.explorador_sql_vacio', 'Escriba una sentencia.');
    }
    const confirmarFn = this.confirmarEscr ?? this.d.confirmarEscritura;
    const confirmar = async (filas: number): Promise<boolean> =>
      confirmarFn ? confirmarFn({ base, motor, sql, filas }) : Promise.resolve(false);
    // Clasificación sobre la sentencia SIN comentarios: solo el DML simple (y, en PostgreSQL, el
    // DDL transaccional) se «ejecuta y luego se confirma»; todo lo demás se confirma ANTES de tocar
    // nada, porque sus efectos no los deshace un ROLLBACK (QA 1.0.1).
    const claseEscr = claseEscrituraExplorador(sentencias[0]!, dialecto);
    // En MySQL/MariaDB el DDL auto-confirma, así que también se pregunta antes.
    const preguntarAntes = claseEscr === 'otra' || (dialecto === 'mysql' && claseEscr === 'ddl');

    if (motor === 'postgresql') {
      const x = await this.conexion(objetivo);
      validarNombrePg(base);
      const c = new ClientePostgres(this.d.fabricas?.postgres);
      let cerrado = false;
      try {
        await c.conectar({
          host: x.host,
          puerto: x.puerto,
          usuario: x.usuario,
          clave: x.clave ?? '',
          base,
        });
        await c.consultar(`SET statement_timeout = ${PLAZO_ESQUEMA_MS}`);
        if (preguntarAntes) {
          // No es DML ni DDL: puede tener efectos que un ROLLBACK no deshace (COPY TO PROGRAM,
          // nextval, dblink, pg_terminate_backend…). Se pregunta ANTES de ejecutar.
          const ok = await confirmar(0);
          if (!ok) return { aplicado: false, filasAfectadas: 0, columnas: [], filas: [] };
          // `extendido`: el propio servidor solo acepta una sentencia (defensa en profundidad).
          const det = await c.consultarDetalle(sql, [], true);
          return {
            aplicado: true,
            filasAfectadas: det.filasAfectadas,
            columnas: det.columnas,
            filas: det.filas.slice(0, MAX_FILAS_CONSULTA),
          };
        }
        await c.consultar('BEGIN');
        try {
          const det = await c.consultarDetalle(sql, [], true);
          const ok = await confirmar(det.filasAfectadas);
          await c.consultar(ok ? 'COMMIT' : 'ROLLBACK').catch(() => undefined);
          cerrado = true;
          return {
            aplicado: ok,
            filasAfectadas: det.filasAfectadas,
            columnas: det.columnas,
            filas: det.filas.slice(0, MAX_FILAS_CONSULTA),
          };
        } finally {
          if (!cerrado) await c.consultar('ROLLBACK').catch(() => undefined);
        }
      } finally {
        await c.cerrar();
      }
    }

    const x = await this.conexion(objetivo);
    validarNombreBd(base);
    const c = new ClienteMysql(this.d.fabricas?.mysql);
    try {
      await c.conectar({
        host: x.host,
        puerto: x.puerto,
        usuario: x.usuario,
        clave: x.clave ?? '',
      });
      await c.consultar(`USE ${escaparIdMysql(base)}`);
      if (preguntarAntes) {
        // El DDL auto-confirma y GRANT/SET GLOBAL/CALL/LOCK/LOAD DATA… tienen efectos fuera de la
        // transacción: no hay vuelta atrás, así que se pregunta ANTES de ejecutar.
        const ok = await confirmar(0);
        if (!ok) return { aplicado: false, filasAfectadas: 0, columnas: [], filas: [] };
        const det = await c.consultarDetalle(sql);
        return {
          aplicado: true,
          filasAfectadas: det.filasAfectadas,
          columnas: det.columnas,
          filas: det.filas.slice(0, MAX_FILAS_CONSULTA),
        };
      }
      await c.consultar('START TRANSACTION');
      let cerrado = false;
      try {
        const det = await c.consultarDetalle(sql);
        const ok = await confirmar(det.filasAfectadas);
        await c.consultar(ok ? 'COMMIT' : 'ROLLBACK').catch(() => undefined);
        cerrado = true;
        return {
          aplicado: ok,
          filasAfectadas: det.filasAfectadas,
          columnas: det.columnas,
          filas: det.filas.slice(0, MAX_FILAS_CONSULTA),
        };
      } finally {
        if (!cerrado) await c.consultar('ROLLBACK').catch(() => undefined);
      }
    } finally {
      await c.cerrar();
    }
  }

  /** Estado global de las consultas lentas del servidor (MySQL, MariaDB, PostgreSQL). */
  async lentasEstado(objetivo: ObjetivoBd): Promise<{ activo: boolean; segundos: number | null }> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') {
      throw new ErrorWolf(
        'bd.lentas_motor_no_soportado',
        'Las consultas lentas son para MySQL, MariaDB y PostgreSQL.',
      );
    }
    if (motor === 'postgresql') {
      const f = await this.conPostgres(
        (c) =>
          c.consultar(
            "SELECT setting FROM pg_catalog.pg_settings WHERE name = 'log_min_duration_statement'",
          ),
        objetivo,
      );
      const ms = Number(f[0]?.['setting'] ?? -1);
      return { activo: ms >= 0, segundos: ms >= 0 ? ms / 1000 : null };
    }
    const f = await this.conMysql(objetivo, (c) =>
      c.consultar('SELECT @@GLOBAL.slow_query_log AS activo, @@GLOBAL.long_query_time AS segundos'),
    );
    const a = f[0];
    return { activo: Number(a?.['activo']) === 1, segundos: a ? Number(a['segundos']) : null };
  }

  /**
   * Cambio GLOBAL del servidor: activa o desactiva el registro de consultas lentas. Quien llama ya
   * exigió la confirmación y comprobó que la instancia es de WolfCore. `archivo` (solo MySQL y
   * MariaDB) sale de la carpeta de registros de la instancia, nunca de texto del usuario.
   */
  async lentasAplicar(
    objetivo: ObjetivoBd,
    a: { activo: boolean; segundos: number; archivo: string },
  ): Promise<void> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') {
      throw new ErrorWolf(
        'bd.lentas_motor_no_soportado',
        'Las consultas lentas son para MySQL, MariaDB y PostgreSQL.',
      );
    }
    if (motor === 'postgresql') {
      const ms = Math.round(a.segundos * 1000);
      await this.conPostgres(async (c) => {
        // ALTER SYSTEM no admite parámetros: los valores son un entero ya validado y constantes.
        if (a.activo) {
          await c.consultar(`ALTER SYSTEM SET log_min_duration_statement = ${ms}`);
          await c.consultar("ALTER SYSTEM SET log_line_prefix = '%m [%p] db=%d '");
          // El filtro de los registros reconoce los textos en inglés de las líneas del log.
          await c.consultar("ALTER SYSTEM SET lc_messages = 'C'");
        } else {
          await c.consultar('ALTER SYSTEM RESET log_min_duration_statement');
          await c.consultar('ALTER SYSTEM RESET log_line_prefix');
          await c.consultar('ALTER SYSTEM RESET lc_messages');
        }
        await c.consultar('SELECT pg_catalog.pg_reload_conf()');
      }, objetivo);
      return;
    }
    await this.conMysql(objetivo, async (c) => {
      if (a.activo) {
        await c.consultar('SET GLOBAL slow_query_log_file = ?', [a.archivo.replaceAll('\\', '/')]);
        await c.consultar('SET GLOBAL long_query_time = ?', [a.segundos]);
        await c.consultar('SET GLOBAL slow_query_log = 1');
      } else {
        await c.consultar('SET GLOBAL slow_query_log = 0');
      }
    });
  }

  /**
   * Registro de TODAS las consultas (G3b): en MySQL/MariaDB, `general_log` a archivo; en
   * PostgreSQL, `log_statement = 'all'` con su duración. Cambio GLOBAL: quien llama ya exigió la
   * confirmación y comprobó que la instancia es de WolfCore.
   */
  async registroEstado(objetivo: ObjetivoBd): Promise<{ activo: boolean }> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') {
      throw new ErrorWolf(
        'bd.registro_motor_no_soportado',
        'El registro de consultas es para MySQL, MariaDB y PostgreSQL.',
      );
    }
    if (motor === 'postgresql') {
      const f = await this.conPostgres(
        (c) =>
          c.consultar("SELECT setting FROM pg_catalog.pg_settings WHERE name = 'log_statement'"),
        objetivo,
      );
      return { activo: String(f[0]?.['setting'] ?? 'none') === 'all' };
    }
    const f = await this.conMysql(objetivo, (c) =>
      c.consultar('SELECT @@GLOBAL.general_log AS activo'),
    );
    return { activo: Number(f[0]?.['activo']) === 1 };
  }

  /** `archivo` (solo MySQL/MariaDB) sale de la carpeta de registros, nunca de texto del usuario. */
  async registroAplicar(
    objetivo: ObjetivoBd,
    a: { activo: boolean; archivo: string; logOutput?: string | null },
  ): Promise<{ logOutput: string | null }> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') {
      throw new ErrorWolf(
        'bd.registro_motor_no_soportado',
        'El registro de consultas es para MySQL, MariaDB y PostgreSQL.',
      );
    }
    if (motor === 'postgresql') {
      await this.conPostgres(async (c) => {
        // ALTER SYSTEM no admite parámetros: todo son constantes.
        if (a.activo) {
          await c.consultar("ALTER SYSTEM SET log_statement = 'all'");
          await c.consultar('ALTER SYSTEM SET log_duration = on');
          await c.consultar("ALTER SYSTEM SET log_line_prefix = '%m [%p] db=%d '");
          await c.consultar("ALTER SYSTEM SET lc_messages = 'C'");
        } else {
          await c.consultar('ALTER SYSTEM RESET log_statement');
          await c.consultar('ALTER SYSTEM RESET log_duration');
          // El prefijo y el idioma los usa también Consultas lentas: solo se quitan si está apagada.
          const f = await c.consultar(
            "SELECT setting FROM pg_catalog.pg_settings WHERE name = 'log_min_duration_statement'",
          );
          if (Number(f[0]?.['setting'] ?? -1) < 0) {
            await c.consultar('ALTER SYSTEM RESET log_line_prefix');
            await c.consultar('ALTER SYSTEM RESET lc_messages');
          }
        }
        await c.consultar('SELECT pg_catalog.pg_reload_conf()');
      }, objetivo);
      return { logOutput: null };
    }
    return this.conMysql(objetivo, async (c) => {
      if (a.activo) {
        const f = await c.consultar('SELECT @@GLOBAL.log_output AS salida');
        const antes = String(f[0]?.['salida'] ?? 'FILE');
        await c.consultar('SET GLOBAL general_log = 0');
        await c.consultar('SET GLOBAL general_log_file = ?', [a.archivo.replaceAll('\\', '/')]);
        // Solo FILE mientras se registra (con TABLE, todo el SQL iría también a mysql.general_log);
        // el valor de antes se devuelve para restaurarlo al apagar.
        await c.consultar("SET GLOBAL log_output = 'FILE'");
        await c.consultar('SET GLOBAL general_log = 1');
        return { logOutput: SALIDA_LOG_VALIDA.test(antes) ? antes : 'FILE' };
      }
      await c.consultar('SET GLOBAL general_log = 0');
      if (a.logOutput !== undefined && a.logOutput !== null) {
        const v = SALIDA_LOG_VALIDA.test(a.logOutput) ? a.logOutput : 'FILE';
        await c.consultar('SET GLOBAL log_output = ?', [v]);
      }
      return { logOutput: null };
    });
  }

  /** Borra los usuarios y roles temporales vencidos de un servidor encendido. */
  async limpiarTemporales(objetivo: ObjetivoBd): Promise<number> {
    const motor = motorDe(objetivo);
    if (motor === 'mongodb') return 0;
    if (motor === 'postgresql') return this.conPostgres((c) => c.limpiarTemporales(), objetivo);
    return this.conMysql(objetivo, (c) => c.limpiarTemporales());
  }

  /** Crea una extensión de PostgreSQL en la base (como administrador). */
  async crearExtension(base: string, nombre: string, objetivo?: ObjetivoBd): Promise<void> {
    await this.conPostgres((c) => c.crearExtension(base, nombre), objetivo);
  }

  /** Activa pgvector en una base de PostgreSQL (la extensión es por base). */
  async activarVector(base: string, objetivo?: ObjetivoBd): Promise<void> {
    await this.conPostgres((c) => c.activarVector(base), objetivo);
  }

  /** Puerto de pgvector sobre una conexión de administrador (las sentencias viven en el cliente). */
  private async conPuertoVector<T>(
    objetivo: ObjetivoBd,
    esDatosReales: (base: string) => Promise<boolean>,
    fn: (p: PuertoVector) => Promise<T>,
  ): Promise<T> {
    if (motorDe(objetivo) !== 'postgresql') {
      throw new Error('pgvector solo existe en PostgreSQL.');
    }
    return this.conPostgres(
      (c) =>
        fn({
          listarBases: async () => (await c.listarBases()).map((b) => b.nombre),
          servidorTieneVector: () => c.tieneVector(),
          vectorActivo: (b) => c.vectorActivo(b),
          // El puerto es el único sitio que escribe en template1 (el cliente lo rechaza en lo demás).
          activar: (b) => (b === 'template1' ? c.activarVectorPlantilla() : c.activarVector(b)),
          quitar: (b) => (b === 'template1' ? c.quitarVectorPlantilla() : c.quitarVector(b)),
          esDatosReales,
        }),
      objetivo,
    );
  }

  /** Qué bases tienen pgvector, cuáles son de datos reales y si `template1` lo lleva. */
  async estadoVector(
    objetivo: ObjetivoBd,
    esDatosReales: (base: string) => Promise<boolean>,
  ): Promise<EstadoVectorBases> {
    return this.conPuertoVector(objetivo, esDatosReales, (p) => estadoVectorBases(p));
  }

  /** Solo template1: ¿lleva pgvector? null si no se pudo leer. */
  async plantillaVector(objetivo: ObjetivoBd): Promise<boolean | null> {
    return this.conPuertoVector(
      objetivo,
      async () => true,
      (p) => estadoPlantilla(p),
    );
  }

  /** pgvector en varias bases de la instancia, con un informe por base. */
  async activarVectorEnBases(
    objetivo: ObjetivoBd,
    o: {
      bases: readonly string[];
      confirmado: boolean;
      datosRealesConfirmadas?: readonly string[];
    },
    esDatosReales: (base: string) => Promise<boolean>,
  ): Promise<ResultadoBaseVector[]> {
    return this.conPuertoVector(objetivo, esDatosReales, (p) => activarVectorEnBases(p, o));
  }

  /** Crea (o quita) pgvector en `template1`: solo afecta a las bases que se creen después. */
  async vectorEnPlantilla(
    objetivo: ObjetivoBd,
    o: { activar: boolean; confirmado: boolean },
  ): Promise<ResultadoBaseVector> {
    return this.conPuertoVector(
      objetivo,
      async () => true,
      (p) =>
        o.activar
          ? activarVectorEnPlantilla(p, { confirmado: o.confirmado })
          : quitarVectorDePlantilla(p, { confirmado: o.confirmado }),
    );
  }

  async borrar(objetivo: ObjetivoBd, nombre: string, confirmacion: string): Promise<void> {
    const motor = motorDe(objetivo);
    await this.estado(objetivo);
    if (confirmacion !== nombre) {
      throw new ErrorWolf(
        'bd.confirmacion_borrado',
        `Para borrar la base ${nombre} escriba su nombre exacto.`,
        { nombre },
      );
    }
    if (motor === 'mongodb') {
      validarMongo(nombre);
      noSistemaMongo(nombre, 'borrar');
      await this.mongosh(`EJSON.stringify(db.getSiblingDB('${nombre}').dropDatabase())`, objetivo);
      return;
    }
    if (motor === 'postgresql') return this.conPostgres((c) => c.borrarBase(nombre), objetivo);
    return this.conMysql(objetivo, async (c) => {
      await c.borrarBase(nombre);
      // La cuenta bloqueada que figuraba como DEFINER de sus objetos (si la importó WolfCore Dev).
      await c.borrarDuenoObjetos(nombre);
    });
  }
}
