import { z } from 'zod';
import { ErrorWolf } from '../../errores';
import { DOMINIO_VALIDO } from '../../hosts/bloque';
import { VALORES_RAPIDOS } from '../../php/ini';
import { validarPhpIni } from '../../php/poolSitio';
import { validarXdebug } from '../../php/xdebug';
import { problemaDominio, sufijoDe } from '../../sitios/sufijos';
import {
  MODOS_XDEBUG,
  SERVIDORES_WEB,
  TIPOS_SITIO,
  type TipoSitio,
  type XdebugSitio,
} from '../../tipos';
import { CLAVE_ENV_VALIDA } from '../env/escribir';

/**
 * Proyecto portátil: un ZIP `.wolfcore` con `manifiesto.json` y, si el usuario los incluye, los
 * archivos del proyecto (`archivos/…`), el volcado de su base (`base/…`) y su `.env` cifrado
 * (`env/env.cifrado`) o una plantilla sin valores (`env/ejemplo.env`). Sirve para llevar UN
 * proyecto a otro equipo.
 *
 * El archivo es **no confiable** al importar: el manifiesto pasa por un esquema estricto, ninguna
 * entrada puede salir de su carpeta (zip-slip) y nada de lo que trae se ejecuta. Nunca lleva claves
 * de la app, tokens, contraseñas de los servicios ni el almacén cifrado: solo lo que está en la
 * carpeta del proyecto y los ajustes del sitio de esta lista.
 */

export const VERSION_PROYECTO_PORTABLE = 1;
export const EXTENSION_PROYECTO = '.wolfcore';
export const FORMATO_PROYECTO = 'wolfcore-proyecto';

/** Topes al leer y al armar un `.wolfcore` (las pruebas los bajan). */
export const LIMITES_PROYECTO = {
  /** Entradas del ZIP (cualquiera, también las que se ignoran). */
  maxEntradas: 60_000,
  /** Bytes descomprimidos en total. */
  maxBytes: 8 * 1024 * 1024 * 1024,
  /** Bytes descomprimidos de un archivo del proyecto. */
  maxBytesArchivo: 2 * 1024 * 1024 * 1024,
  /** Bytes de cada volcado de la base. */
  maxBytesBase: 4 * 1024 * 1024 * 1024,
  maxBytesManifiesto: 512 * 1024,
  /** `.env` (cifrado: JSON con base64) o su plantilla. */
  maxBytesEnv: 3 * 1024 * 1024,
};
export type LimitesProyecto = typeof LIMITES_PROYECTO;

/** Proporción máxima descomprimido/comprimido de una entrada de más de 1 MiB (bomba de zip). */
export const MAX_PROPORCION_PROYECTO = 200;

const RAMA = /^[0-9]{1,2}\.[0-9]{1,2}$/;
const VERSION = /^[0-9a-z][0-9a-z.+_-]{0,39}$/i;
const EXTENSION_PHP = /^[a-z0-9_]{1,40}$/i;
const ETIQUETA = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
export const NOMBRE_BASE_PORTABLE = /^[A-Za-z0-9_$-]{1,64}$/;
const DOCROOT = /^(?:[A-Za-z0-9_-]{1,40}(?:\/[A-Za-z0-9_-]{1,40}){0,3})?$/;
// eslint-disable-next-line no-control-regex
const SIN_CONTROL = /^[^\x00-\x1f\x7f]*$/;

/** Lo que el manifiesto dice del sitio: datos, nunca comandos ni reglas de servidor. */
const ProyectoSchema = z
  .object({
    nombre: z.string().min(1).max(120).regex(SIN_CONTROL),
    dominio: z
      .string()
      .max(253)
      .regex(DOMINIO_VALIDO)
      .refine((d) => problemaDominio(d, { publicoConfirmado: true }) === null),
    /** Extensión del dominio (`test`, `local`…), la misma con la que termina `dominio`. */
    extension: z.string().min(1).max(63).regex(ETIQUETA),
    tipo: z.enum(TIPOS_SITIO),
    /** Framework detectado (`symfony`, `php-public`…); solo informa. */
    framework: z
      .string()
      .max(40)
      .regex(/^[a-z0-9-]+$/)
      .nullable(),
    /** Rama de PHP del sitio (`8.3`) y su versión completa en el equipo de origen. */
    php: z.string().regex(RAMA).nullable(),
    phpVersion: z.string().regex(VERSION).nullable(),
    extensionesPhp: z.array(z.string().regex(EXTENSION_PHP)).max(200),
    /** Versión de Node fijada o pedida por el proyecto; solo informa. */
    node: z.string().max(40).regex(SIN_CONTROL).nullable(),
    servidorWeb: z.enum(SERVIDORES_WEB),
    /** Carpeta que se sirve, relativa a la del proyecto (`public`); vacío = la raíz. Solo informa. */
    docroot: z.string().max(170).regex(DOCROOT),
    https: z.boolean(),
    redirigirHttps: z.boolean(),
    subdominios: z
      .object({ comodin: z.boolean(), lista: z.array(z.string().regex(ETIQUETA)).max(50) })
      .strict()
      .nullable(),
    xdebug: z
      .object({
        activo: z.boolean(),
        modo: z.array(z.enum(MODOS_XDEBUG)).min(1).max(MODOS_XDEBUG.length),
        puerto: z.number().int().min(1024).max(65535),
        inicio: z.enum(['trigger', 'yes']),
      })
      .strict()
      .nullable(),
    /** Ajustes de php.ini propios del sitio (al importar solo valen los ajustes rápidos). */
    phpIni: z
      .record(z.string().max(80), z.string().max(200))
      .refine((r) => Object.keys(r).length <= 60),
    /** Variable del .env con la URL del sitio (`APP_URL`). */
    urlBaseVar: z.string().regex(CLAVE_ENV_VALIDA).nullable(),
    puertoProxy: z.number().int().min(1).max(65535).nullable(),
    tieneComposer: z.boolean(),
    tienePackageJson: z.boolean(),
  })
  .strict();

const BaseSchema = z
  .object({
    motor: z.enum(['mysql', 'mariadb', 'postgresql']),
    /** Versión del servidor de origen (`8.4`, `17`…), si se sabe. */
    version: z.string().regex(VERSION).nullable(),
    nombre: z.string().regex(NOMBRE_BASE_PORTABLE),
  })
  .strict();

const HEX64 = /^[0-9a-f]{64}$/;

/** Entradas fijas (además de `archivos/…`) que un `.wolfcore` puede llevar. */
export const ENTRADAS_FIJAS = [
  'base/volcado.dump',
  'base/volcado.dump.cifrado',
  'base/esquema.sql',
  'base/esquema.sql.cifrado',
  'base/datos.sql',
  'base/datos.sql.cifrado',
  'env/env.cifrado',
  'env/ejemplo.env',
] as const;
export type EntradaFija = (typeof ENTRADAS_FIJAS)[number];

export const esEntradaFija = (n: string): n is EntradaFija =>
  (ENTRADAS_FIJAS as readonly string[]).includes(n);

export const PREFIJO_ARCHIVOS = 'archivos/';

export const ManifiestoProyectoSchema = z
  .object({
    formato: z.literal(FORMATO_PROYECTO),
    version: z.literal(VERSION_PROYECTO_PORTABLE),
    creado: z.string().max(40).regex(SIN_CONTROL),
    /** Versión de WolfCore Dev y sistema que lo exportó; solo informa. */
    origen: z
      .object({
        app: z.string().max(40).regex(SIN_CONTROL),
        sistema: z.string().max(20).regex(SIN_CONTROL),
      })
      .strict(),
    proyecto: ProyectoSchema,
    base: BaseSchema.nullable(),
    /** Remoto (sin credenciales) y rama, si el proyecto es un clon de Git. */
    git: z
      .object({
        remoto: z.string().min(1).max(500).regex(SIN_CONTROL),
        rama: z
          .string()
          .min(1)
          .max(200)
          .regex(/^[A-Za-z0-9._/-]+$/)
          .nullable(),
      })
      .strict()
      .nullable(),
    incluye: z
      .object({
        archivos: z.boolean(),
        /** La carpeta `.git` viaja con los archivos (solo si no hay remoto). */
        repositorio: z.boolean(),
        base: z.boolean(),
        /** El volcado va cifrado con la contraseña. */
        baseCifrada: z.boolean(),
        /** `cifrado`: el `.env` real, cifrado; `ejemplo`: plantilla sin valores; `ninguno`. */
        env: z.enum(['cifrado', 'ejemplo', 'ninguno']),
      })
      .strict(),
    /** Cuántos archivos del proyecto viajan y cuánto pesan (los topes se aplican igual al leer). */
    archivos: z
      .object({
        total: z.number().int().min(0).max(LIMITES_PROYECTO.maxEntradas),
        bytes: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
      })
      .strict(),
    /** SHA-256 de lo que no son archivos del proyecto (`base/…`, `env/…`). */
    huellas: z.record(z.string().max(60), z.string().regex(HEX64)),
  })
  .strict();
export type ManifiestoProyecto = z.infer<typeof ManifiestoProyectoSchema>;

const danado = (): ErrorWolf =>
  new ErrorWolf('portable.danado', 'El archivo del proyecto está dañado o fue modificado.');

/** Volcados que corresponden al motor: PostgreSQL uno; MySQL y MariaDB, estructura y datos. */
export function entradasDeBase(m: ManifiestoProyecto): EntradaFija[] {
  if (!m.base || !m.incluye.base) return [];
  const fin = m.incluye.baseCifrada ? '.cifrado' : '';
  return m.base.motor === 'postgresql'
    ? [`base/volcado.dump${fin}` as EntradaFija]
    : [`base/esquema.sql${fin}` as EntradaFija, `base/datos.sql${fin}` as EntradaFija];
}

/** Entradas fijas que el manifiesto declara (cada una debe venir, con su huella). */
export function entradasDeclaradas(m: ManifiestoProyecto): EntradaFija[] {
  const env: EntradaFija[] =
    m.incluye.env === 'cifrado'
      ? ['env/env.cifrado']
      : m.incluye.env === 'ejemplo'
        ? ['env/ejemplo.env']
        : [];
  return [...entradasDeBase(m), ...env];
}

/**
 * Valida el manifiesto: versión futura → `portable.version_no_soportada`; cualquier otra cosa mal
 * formada (campos de más, tipos, nombres) o incoherente → `portable.danado`.
 */
export function leerManifiestoProyecto(bruto: unknown): ManifiestoProyecto {
  const o = bruto as { version?: unknown; formato?: unknown } | null;
  if (
    o?.formato === FORMATO_PROYECTO &&
    typeof o.version === 'number' &&
    o.version > VERSION_PROYECTO_PORTABLE
  ) {
    throw new ErrorWolf(
      'portable.version_no_soportada',
      'El archivo es de una versión más nueva de WolfCore Dev: actualice la app para importarlo.',
      { version: o.version },
    );
  }
  const r = ManifiestoProyectoSchema.safeParse(bruto);
  if (!r.success) throw danado();
  const m = r.data;
  if (sufijoDe(m.proyecto.dominio) !== m.proyecto.extension) throw danado();
  if (m.incluye.base && !m.base) throw danado();
  if (m.incluye.baseCifrada && !m.incluye.base) throw danado();
  if (m.incluye.repositorio && !m.incluye.archivos) throw danado();
  if (!m.incluye.archivos && m.archivos.total !== 0) throw danado();
  // Las huellas son exactamente las de las entradas que declara: ni de más ni de menos.
  const declaradas = entradasDeclaradas(m).sort();
  const conHuella = Object.keys(m.huellas).sort();
  if (declaradas.length !== conHuella.length || declaradas.some((e, i) => e !== conHuella[i])) {
    throw danado();
  }
  return m;
}

/* ───────────── Lo que se aplica del manifiesto al crear el sitio ───────────── */

/** Carpeta que sirve cada tipo de sitio, relativa a la del proyecto. Solo informa. */
export function docrootDeTipo(tipo: TipoSitio): string {
  return tipo === 'laravel' || tipo === 'codeigniter4' ? 'public' : '';
}

export interface AjustesImportados {
  phpIni: Record<string, string>;
  xdebug: XdebugSitio | null;
  /** Qué se quitó por venir de un archivo ajeno: `php_ini` o `xdebug`. */
  quitado: ('php_ini' | 'xdebug')[];
}

/**
 * php.ini y Xdebug de un manifiesto, por los mismos validadores que la interfaz. De un archivo
 * ajeno solo valen los ajustes rápidos de php.ini (con su validador de valores): nada que cargue
 * código, ejecute un comando o apunte a una ruta de otro equipo.
 */
export function ajustesImportados(m: ManifiestoProyecto): AjustesImportados {
  const quitado: AjustesImportados['quitado'] = [];
  let phpIni: Record<string, string> = {};
  const rapidos = Object.fromEntries(
    Object.entries(m.proyecto.phpIni).filter(([k]) => Object.hasOwn(VALORES_RAPIDOS, k)),
  );
  if (Object.keys(rapidos).length !== Object.keys(m.proyecto.phpIni).length) {
    quitado.push('php_ini');
  }
  try {
    phpIni = validarPhpIni(rapidos);
  } catch {
    if (!quitado.includes('php_ini')) quitado.push('php_ini');
  }
  let xdebug: XdebugSitio | null = null;
  if (m.proyecto.xdebug) {
    try {
      xdebug = validarXdebug({ ...m.proyecto.xdebug });
    } catch {
      quitado.push('xdebug');
    }
  }
  return { phpIni, xdebug, quitado };
}
