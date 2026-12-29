import { randomBytes } from 'node:crypto';
import { chmod, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  CORREO_PGADMIN,
  NOMBRE_PGADMIN,
  VERSION_PGADMIN,
  contenidoEnvPgAdmin,
  redPgAdmin,
  servidoresPgAdmin,
  ErrorWolf,
  type Contenedores,
  type MotorContenedores,
} from '@pel/core';
import type { AlmacenSecretos } from './secretos';

/**
 * Lado del proceso principal de pgAdmin EN CONTENEDOR (Linux y macOS, 1.0.1), para cuando no está el
 * pgAdmin del sistema pero sí hay Docker o Podman. La lógica del contenedor vive en el núcleo
 * (`Contenedores.arrancarPgAdmin`, etc.); aquí se orquesta la seguridad de las credenciales:
 * - la contraseña inicial se genera al azar y vive en el ALMACÉN DE SECRETOS cifrado, estable entre
 *   reinicios (así sigue valiendo con el volumen de pgAdmin);
 * - al arrancar se escribe un fichero `--env-file` con permisos 0600 y se BORRA en cuanto el motor
 *   lo ha leído (`run`), de modo que la contraseña no queda en claro ni en disco ni en `ps`;
 * - al dueño se le muestran la URL y las credenciales en la propia interfaz de WolfCore para entrar.
 */

const PUERTO_PREFERIDO_PGADMIN = 5050;

export interface EstadoPgAdminContenedorVista {
  /** Motor disponible (docker/podman), o null si no hay ninguno (sin motor no se ofrece contenedor). */
  motor: MotorContenedores | null;
  corriendo: boolean;
  /** URL local si está corriendo. */
  url: string | null;
  version: string;
  /**
   * Clave perdida (QA 1.0.1): no hay clave en el almacén pero el volumen de pgAdmin ya existe. Como
   * pgAdmin solo aplica `PGADMIN_DEFAULT_PASSWORD` al CREAR el volumen, una clave nueva no entraría;
   * la interfaz ofrece entonces «Restablecer pgAdmin» en vez de «Abrir».
   */
  clavePerdida: boolean;
}

export interface CredencialesPgAdmin {
  url: string;
  correo: string;
  clave: string;
}

export interface DepsPgAdminContenedor {
  contenedores: Pick<
    Contenedores,
    | 'motores'
    | 'estadoPgAdminContenedor'
    | 'arrancarPgAdmin'
    | 'detenerPgAdmin'
    | 'volumenes'
    | 'quitarPgAdmin'
  >;
  secretos: Pick<AlmacenSecretos, 'leer' | 'guardar'>;
  /** Ruta del fichero de entorno (la da `rutas.pgadminEnv()`). */
  rutaEnv: string;
  /** Sistema del equipo: decide cómo llega el contenedor a sus bases. */
  sistema?: NodeJS.Platform;
  /** PostgreSQL encendidos (sin claves) para dejarlos ya registrados en pgAdmin. */
  servidores?: () => Promise<{ version: string; puerto: number; usuario: string }[]>;
  /** Primer puerto libre de 127.0.0.1 desde el preferido. */
  puertoLibre: (preferido: number) => Promise<number>;
  /** Escribe el fichero de entorno con permisos restringidos (inyectable en pruebas). */
  escribirEnv?: (ruta: string, contenido: string) => Promise<void>;
  /** Borra el fichero de entorno tras leerlo el motor (inyectable). */
  borrarEnv?: (ruta: string) => Promise<void>;
  /** Genera la contraseña inicial (inyectable en pruebas). */
  generarClave?: () => string;
  /**
   * Confirmación del dueño ANTES de restablecer, con un diálogo nativo del proceso principal (no un
   * booleano de la ventana): avisa de que se borran las conexiones y ajustes guardados de pgAdmin y
   * de que las bases de datos NO se tocan. `false` cancela y no borra nada (QA 1.0.1).
   */
  confirmarRestablecer?: () => Promise<boolean>;
}

/** Escribe el fichero de entorno con 0600 (POSIX); en Windows el modo se ignora, pero pgAdmin en
 *  contenedor solo se ofrece en Linux/macOS. */
function escribirEnvSeguro(ruta: string, contenido: string): Promise<void> {
  return mkdir(path.dirname(ruta), { recursive: true })
    .then(() => writeFile(ruta, contenido, { mode: 0o600 }))
    .then(() => chmod(ruta, 0o600).catch(() => undefined));
}

/** 24 bytes en base64url (~32 caracteres, sin símbolos que compliquen un fichero `CLAVE=valor`). */
function claveAlAzar(): string {
  return randomBytes(24).toString('base64url');
}

export class PgAdminContenedor {
  constructor(private readonly d: DepsPgAdminContenedor) {}

  private async motorDisponible(): Promise<MotorContenedores | null> {
    const motores = await this.d.contenedores.motores().catch(() => []);
    const ok = motores.find((m) => m.responde && m.ruta);
    return ok ? ok.motor : null;
  }

  async estado(): Promise<EstadoPgAdminContenedorVista> {
    const motor = await this.motorDisponible();
    if (!motor) {
      return {
        motor: null,
        corriendo: false,
        url: null,
        version: VERSION_PGADMIN,
        clavePerdida: false,
      };
    }
    const e = await this.d.contenedores
      .estadoPgAdminContenedor(motor)
      .catch(() => ({ corriendo: false, puerto: null }));
    return {
      motor,
      corriendo: e.corriendo,
      url: e.corriendo && e.puerto ? `http://127.0.0.1:${e.puerto}` : null,
      version: VERSION_PGADMIN,
      clavePerdida: await this.clavePerdida(motor),
    };
  }

  /** ¿Existe ya el volumen de pgAdmin (su configuración está inicializada)? */
  private async volumenExiste(motor: MotorContenedores): Promise<boolean> {
    const vols = await this.d.contenedores.volumenes(motor).catch(() => []);
    return vols.some((v) => v.nombre === NOMBRE_PGADMIN);
  }

  /** Se perdió la clave si no está en el almacén pero el volumen ya existe (QA 1.0.1). */
  private async clavePerdida(motor: MotorContenedores): Promise<boolean> {
    const guardada = await this.d.secretos.leer('pgadmin:clave').catch(() => null);
    if (guardada) return false;
    return this.volumenExiste(motor);
  }

  /** Arranca pgAdmin (si no corría ya) y devuelve URL y credenciales para mostrárselas al dueño. */
  async abrir(): Promise<CredencialesPgAdmin> {
    const motor = await this.motorDisponible();
    if (!motor) {
      throw new ErrorWolf('bd.pgadmin_no_disponible', 'No hay Docker ni Podman para pgAdmin.');
    }
    // Si se perdió la clave y el volumen ya existe, una clave nueva no entraría (pgAdmin solo la
    // aplica al crear el volumen): no se muestra una clave que no sirve, se pide restablecer.
    if (await this.clavePerdida(motor)) {
      throw new ErrorWolf(
        'bd.pgadmin_clave_perdida',
        'Se perdió la contraseña de pgAdmin. Use «Restablecer pgAdmin» para volver a empezar.',
      );
    }
    const clave = await this.clave();
    const ya = await this.d.contenedores
      .estadoPgAdminContenedor(motor)
      .catch(() => ({ corriendo: false, puerto: null }));
    if (ya.corriendo && ya.puerto) {
      return { url: `http://127.0.0.1:${ya.puerto}`, correo: CORREO_PGADMIN, clave };
    }
    const puerto = await this.d.puertoLibre(PUERTO_PREFERIDO_PGADMIN);
    const escribir = this.d.escribirEnv ?? escribirEnvSeguro;
    const borrar = this.d.borrarEnv ?? ((r: string) => rm(r, { force: true }));
    await escribir(this.d.rutaEnv, contenidoEnvPgAdmin(CORREO_PGADMIN, clave));
    const { redDelEquipo, host } = redPgAdmin(this.d.sistema ?? process.platform, motor);
    const servidores = (await this.d.servidores?.().catch(() => [])) ?? [];
    // Se monta en el contenedor, así que se queda en disco; no lleva ninguna contraseña.
    const rutaServidores = path.join(path.dirname(this.d.rutaEnv), 'pgadmin-servidores.json');
    if (servidores.length) {
      const lista = servidores.map((x) => ({ ...x, motor: 'postgresql' as const }));
      await writeFile(rutaServidores, servidoresPgAdmin(lista, { host }), { mode: 0o644 });
    }
    try {
      await this.d.contenedores.arrancarPgAdmin(
        motor,
        {
          puerto,
          rutaEnv: this.d.rutaEnv,
          redDelEquipo,
          ...(servidores.length ? { rutaServidores } : {}),
        },
        true,
      );
    } finally {
      // El motor ya leyó el fichero en `run`: se borra pase lo que pase (no queda la clave en disco).
      await borrar(this.d.rutaEnv).catch(() => undefined);
    }
    return { url: `http://127.0.0.1:${puerto}`, correo: CORREO_PGADMIN, clave };
  }

  async detener(): Promise<void> {
    const motor = await this.motorDisponible();
    if (motor) await this.d.contenedores.detenerPgAdmin(motor);
  }

  /**
   * Restablece pgAdmin (QA 1.0.1): borra el contenedor y su volumen, olvida la clave y arranca de
   * cero con una clave nueva. SOLO cuando se perdió la clave del almacén y el volumen seguía (si no,
   * «Abrir» funciona y no hay por qué borrar las conexiones guardadas). La confirmación la da el
   * proceso principal con un diálogo nativo; si se cancela, no se borra nada y devuelve `null`.
   */
  async restablecer(): Promise<CredencialesPgAdmin | null> {
    const motor = await this.motorDisponible();
    if (!motor) {
      throw new ErrorWolf('bd.pgadmin_no_disponible', 'No hay Docker ni Podman para pgAdmin.');
    }
    // Barrera 1: solo si de verdad se perdió la clave. Evita que una llamada (incluso desde la
    // ventana) borre el volumen —y las conexiones guardadas— cuando no hace falta.
    if (!(await this.clavePerdida(motor))) {
      throw new ErrorWolf(
        'bd.pgadmin_restablecer_innecesario',
        'Solo se puede restablecer pgAdmin cuando se perdió la contraseña.',
      );
    }
    // Barrera 2: confirmación nativa del proceso principal (no un booleano de la ventana). A prueba
    // de fallos: sin confirmación inyectada, o si se cancela, NO se toca el volumen.
    if (!this.d.confirmarRestablecer || !(await this.d.confirmarRestablecer())) return null;
    // Borra contenedor + volumen (toda la configuración). `true` es de origen local, no de la ventana.
    await this.d.contenedores.quitarPgAdmin(motor, true);
    // Sin volumen y sin clave vieja: `abrir` genera una clave nueva y la guarda al crear el volumen.
    return this.abrir();
  }

  /** Contraseña inicial: la del almacén si existe (estable entre reinicios), o una nueva guardada. */
  private async clave(): Promise<string> {
    const guardada = await this.d.secretos.leer('pgadmin:clave').catch(() => null);
    if (guardada) return guardada;
    const nueva = (this.d.generarClave ?? claveAlAzar)();
    await this.d.secretos.guardar('pgadmin:clave', nueva);
    return nueva;
  }
}
