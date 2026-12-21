/**
 * Copias de seguridad (G3d): tipos compartidos. La configuración NUNCA lleva secretos: las claves
 * de S3 y la contraseña de cifrado (solo si el usuario marca «recordar») viven en el almacén de
 * secretos del proceso principal, cifradas con el mecanismo del sistema.
 */

import type { FaltanteRespaldo } from './faltantes';

/** Servicios de nube con una carpeta sincronizada en el equipo (más «otra carpeta»). */
export const SERVICIOS_CARPETA = ['onedrive', 'google-drive', 'dropbox', 'otra'] as const;
export type ServicioCarpeta = (typeof SERVICIOS_CARPETA)[number];

export interface DestinoCarpeta {
  tipo: 'carpeta';
  servicio: ServicioCarpeta;
  ruta: string;
}

/** Almacenamiento compatible con S3. Las claves NO están aquí (almacén de secretos). */
export interface DestinoS3 {
  tipo: 's3';
  /** `https://…` (o `http://127.0.0.1…`/`localhost` para pruebas locales). Sin ruta ni credenciales. */
  endpoint: string;
  region: string;
  bucket: string;
  /** Prefijo de las claves (`copias/equipo-1/`); '' = la raíz del bucket. */
  prefijo: string;
  /** true: `endpoint/bucket/clave`; false: `bucket.endpoint/clave`. */
  estiloRuta: boolean;
}

/** Nubes a las que se sube directamente con la cuenta de la persona (rclone). */
export const SERVICIOS_NUBE_DIRECTA = [
  'google-drive',
  'onedrive',
  'dropbox',
  'mega',
  'pcloud',
  'box',
] as const;
export type ServicioNubeDirecta = (typeof SERVICIOS_NUBE_DIRECTA)[number];

/** Una nube con la cuenta de la persona. La sesión NO está aquí (almacén de secretos). */
export interface DestinoNube {
  tipo: 'nube';
  servicio: ServicioNubeDirecta;
  /** Carpeta de la nube donde van las copias (se crea si no existe). */
  carpeta: string;
}

export type DestinoCopias = DestinoCarpeta | DestinoS3 | DestinoNube;

export const FRECUENCIAS_COPIA = ['manual', 'diaria', 'semanal'] as const;
export type FrecuenciaCopia = (typeof FRECUENCIAS_COPIA)[number];

export const LIMITES_CONSERVAR = { minimo: 1, maximo: 100, porDefecto: 7 } as const;

export interface IncluirCopias {
  proyectos: boolean;
  /** La carpeta `.git` de cada proyecto (opcional; node_modules y vendor nunca). */
  git: boolean;
  /** Volcados de las bases de las instancias de WolfCore Dev encendidas. */
  bases: boolean;
  /** Configuración de WolfCore Dev sin secretos (un `.wolfperfil` sin bases ni CA). */
  config: boolean;
}

export interface ConfigCopias {
  destino: DestinoCopias | null;
  incluir: IncluirCopias;
  frecuencia: FrecuenciaCopia;
  /** `HH:MM`, hora local. */
  hora: string;
  /** Día de la semana de la copia semanal (0 = domingo). */
  dia: number;
  conservar: number;
  /** Las copias se cifran con una contraseña (AES-256-GCM con clave de scrypt). */
  cifrar: boolean;
}

/** Qué cubre una copia: todo lo elegido, un proyecto o una base. */
export const ALCANCES_COPIA = ['completa', 'proyecto', 'base'] as const;
export type AlcanceCopia = (typeof ALCANCES_COPIA)[number];

export type OrigenCopia = 'manual' | 'programada' | 'proyecto' | 'respaldar';

export interface ResultadoUltimaCopia {
  /** ISO. */
  fecha: string;
  ok: boolean;
  origen: OrigenCopia;
  alcance: AlcanceCopia;
  /** Nombre del archivo subido (si salió bien). */
  nombre: string | null;
  bytes: number | null;
  /** Código del catálogo de errores si falló. */
  codigo: string | null;
  /**
   * Lo que se pidió y no entró, con su motivo. Con alguno, la copia se hizo pero está incompleta:
   * no cuenta como correcta.
   */
  faltantes: FaltanteRespaldo[];
}

/** Lo que ve la interfaz: sin rutas de trabajo, sin claves y sin la contraseña. */
export interface EstadoCopias {
  config: ConfigCopias;
  /** Claves de S3 guardadas (solo sí/no). */
  s3: { claveGuardada: boolean; secretaGuardada: boolean };
  /** Cuenta de la nube conectada (solo qué servicio, nunca la sesión). */
  nube: { servicio: ServicioNubeDirecta | null };
  /** Hay una contraseña recordada (cifrada en el almacén). */
  contrasenaRecordada: boolean;
  /** ¿Se pueden guardar secretos en este equipo? */
  secretosDisponibles: boolean;
  enCurso: boolean;
  ultima: ResultadoUltimaCopia | null;
  /** Última copia que salió bien (ISO), para «última hace 2 h». */
  ultimaCorrecta: string | null;
  /** Próxima copia programada (ISO) o null si es manual o falta el destino. */
  proxima: string | null;
}

export interface ItemCopia {
  nombre: string;
  bytes: number;
  /** ISO de la fecha del nombre. */
  creada: string;
  alcance: AlcanceCopia;
  cifrada: boolean;
  /** Le faltó algo de lo que se pidió (lo dice su nombre). */
  incompleta: boolean;
  /** La hizo este equipo (las de otros se listan pero no se rotan). */
  propia: boolean;
}

/** Entrada del manifiesto: ruta dentro del archivo, bytes y SHA-256. */
export interface EntradaManifiesto {
  ruta: string;
  bytes: number;
  sha256: string;
}

export interface ProyectoManifiesto {
  id: string;
  nombre: string;
  /** Archivos y bytes del proyecto dentro de la copia. */
  archivos: number;
  bytes: number;
}

export interface BaseManifiesto {
  instancia: string;
  base: string;
  /** `sql`: esquema.sql + datos.sql (MySQL/MariaDB); `dump`: volcado.dump (PostgreSQL). */
  formato: 'sql' | 'dump';
}

export interface ManifiestoCopia {
  formato: 'wolfcore-copia';
  version: 1;
  /** Nombre del archivo de la copia: al restaurar debe coincidir con el del archivo abierto. */
  nombre: string;
  /** ISO. */
  fecha: string;
  /** Versión de WolfCore Dev que la hizo. */
  app: string;
  /** Id anónimo del equipo (8 hexadecimales). */
  equipo: string;
  alcance: AlcanceCopia;
  proyectos: ProyectoManifiesto[];
  bases: BaseManifiesto[];
  config: boolean;
  archivos: EntradaManifiesto[];
}

/** Resumen para la vista previa de una restauración. */
export interface VistaPreviaRestaurar {
  /** Identificador de la copia preparada (para restaurar o descartar). */
  id: string;
  nombre: string;
  fecha: string;
  alcance: AlcanceCopia;
  cifrada: boolean;
  proyectos: (ProyectoManifiesto & { existeSitio: boolean })[];
  bases: (BaseManifiesto & {
    /** La instancia es de WolfCore Dev y está encendida. */
    instanciaLista: boolean;
    /** Ya hay una base con ese nombre: se reemplazaría (tras su instantánea). */
    existe: boolean;
  })[];
  config: boolean;
  archivos: number;
  bytes: number;
}

export interface OpcionesRestaurarCopia {
  id: string;
  /** Carpeta elegida con el diálogo; cada proyecto va a una subcarpeta NUEVA dentro. */
  carpeta: string | null;
  proyectos: string[];
  bases: { instancia: string; base: string }[];
  config: boolean;
  /** Debe ser exactamente `true` (diálogo de confirmación de la ventana). */
  confirmado: unknown;
}

export interface ResultadoRestaurarCopia {
  proyectos: { id: string; carpeta: string }[];
  bases: { instancia: string; base: string }[];
  /** `.wolfperfil` de la configuración, para importarlo con su vista previa. */
  config: string | null;
}

export interface ResultadoCopia {
  nombre: string;
  bytes: number;
  /** Copias propias de ese alcance que quedan tras rotar. */
  copias: number;
  borradas: number;
  /** Lo que no entró (base con el servicio apagado, carpeta que no existe…). */
  omitidos: string[];
  /** Lo mismo, con el motivo de cada cosa que falta: lo que la ventana explica. */
  faltantes: FaltanteRespaldo[];
  /** Archivos «solo en la nube» (OneDrive a petición) que no se copiaron. */
  soloNube: number;
}

/** Ids cortos de los secretos de las copias en el almacén del proceso principal. */
export const IDS_SECRETO_COPIAS = ['s3-clave', 's3-secreta', 'contrasena', 'nube'] as const;
export type IdSecretoCopias = (typeof IDS_SECRETO_COPIAS)[number];

/** Acceso a los secretos (el proceso principal los guarda cifrados con safeStorage). */
export interface SecretosCopias {
  disponible(): boolean;
  leer(id: IdSecretoCopias): Promise<string | null>;
  guardar(id: IdSecretoCopias, valor: string): Promise<void>;
  borrar(id: IdSecretoCopias): Promise<void>;
  hay(id: IdSecretoCopias): boolean;
}

export const CONFIG_COPIAS_POR_DEFECTO: ConfigCopias = {
  destino: null,
  incluir: { proyectos: true, git: false, bases: true, config: true },
  frecuencia: 'manual',
  hora: '13:00',
  dia: 1,
  conservar: LIMITES_CONSERVAR.porDefecto,
  cifrar: false,
};
