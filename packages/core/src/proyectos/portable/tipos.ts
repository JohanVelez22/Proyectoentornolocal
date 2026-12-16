import type { VolcadosBase } from '../../perfiles/tipos';
import type { MarcadorOrigen, ResumenMarcaOrigen, ZonaOrigen } from '../../plataforma/marcaOrigen';
import type { Sitio } from '../../tipos';
import type { RequisitoProyecto } from '../requisitos';
import type { LimitesProyecto, ManifiestoProyecto } from './manifiesto';

/** Base relacionada con un proyecto (la de su `.env` o `wp-config.php`), sin ninguna clave. */
export interface BaseDeProyecto {
  motor: 'mysql' | 'mariadb' | 'postgresql';
  /** Versión del servidor que la sirve, si es uno de WolfCore Dev. */
  version: string | null;
  nombre: string;
  /** Instancia encendida de WolfCore Dev donde existe (se puede volcar); null si no. */
  instancia: string | null;
  tamanoBytes: number | null;
}

export type FaseExportarProyecto = 'archivos' | 'base' | 'empaquetar';

export interface DepsExportarProyecto {
  /** Carpeta temporal de la app (ahí se arma el paquete antes de moverlo al destino). */
  tmp(): string;
  sitio(id: string): Promise<Sitio | undefined>;
  detectar(carpeta: string): Promise<{
    framework?: string | null;
    node: string | null;
    tieneComposer: boolean;
    tienePackageJson: boolean;
  }>;
  /** Versión completa y extensiones activas de esa rama de PHP. */
  php(rama: string): Promise<{ version: string | null; extensiones: string[] }>;
  base(sitio: Sitio): Promise<BaseDeProyecto | null>;
  /** Remoto y rama del repositorio de la carpeta; null si no es un repositorio. */
  git(carpeta: string): Promise<{ remoto: string | null; rama: string | null } | null>;
  volcarBase(instancia: string, base: string, carpeta: string): Promise<VolcadosBase>;
  versionApp(): string;
  sistema: string;
  progreso?: (p: { fase: FaseExportarProyecto }) => void;
  reloj?: () => Date;
  limites?: LimitesProyecto;
}

export interface PedidoVistaExportar {
  sitioId: string;
  base: boolean;
  archivos: boolean;
  env: boolean;
}

export interface VistaExportarProyecto {
  proyecto: ManifiestoProyecto['proyecto'];
  base: {
    motor: BaseDeProyecto['motor'];
    version: string | null;
    nombre: string;
    /** Hay un servidor de WolfCore Dev encendido con esa base: se puede volcar. */
    disponible: boolean;
    tamanoBytes: number | null;
  } | null;
  git: ManifiestoProyecto['git'];
  archivos: {
    total: number;
    bytes: number;
    /** Lo que se deja fuera: dependencias, secretos, cachés, registros, enlaces. */
    excluidos: number;
    /** La carpeta `.git` viaja (no hay remoto del que volver a clonar). */
    repositorio: boolean;
    /**
     * Plantillas del `.env` (`.env.example` y similares) que viajan entre los archivos tal cual,
     * sin cifrar: la ventana avisa para que se revisen. Rutas relativas, unas pocas como mucho.
     */
    plantillasEnv: string[];
  };
  env: { existe: boolean; ejemplo: 'archivo' | 'claves' | 'ninguno' };
  /** Tamaño aproximado (sin comprimir) con las casillas pedidas. */
  bytesEstimados: number;
}

export interface OpcionesExportarProyecto extends PedidoVistaExportar {
  /** Archivo `.wolfcore` de destino (de un diálogo de guardar). */
  destino: string;
  /** Contraseña: obligatoria con `env`; si se da, también cifra el volcado de la base. */
  clave: string | null;
}

export const AVISOS_EXPORTAR_PROYECTO = [
  'base_no_incluida',
  'base_fallo',
  'env_no_incluido',
] as const;
export type AvisoExportarProyecto = (typeof AVISOS_EXPORTAR_PROYECTO)[number];

export interface ResultadoExportarProyecto {
  archivo: string;
  bytes: number;
  incluye: ManifiestoProyecto['incluye'];
  archivos: number;
  avisos: { codigo: AvisoExportarProyecto; detalle?: string }[];
}

/* ───────────── Importar ───────────── */

/** De dónde salen los archivos del proyecto en este equipo. */
export const ORIGENES_ARCHIVOS = ['paquete', 'clonar', 'carpeta'] as const;
export type OrigenArchivos = (typeof ORIGENES_ARCHIVOS)[number];

export interface VistaImportarProyecto {
  manifiesto: ManifiestoProyecto;
  /** Entradas del archivo que no son de un proyecto portátil: se ignoran sin leerlas. */
  ignoradas: number;
  /** Bytes (descomprimidos) de lo que trae. */
  bytes: number;
  /** Dominio propuesto para este equipo (el del manifiesto, o `nombre-2.ext` si está ocupado). */
  dominio: string;
  dominioOcupado: boolean;
  /** Nombre de carpeta propuesto dentro de la que elija el usuario. */
  carpeta: string;
  /** Orígenes de archivos posibles con este paquete. */
  origenes: OrigenArchivos[];
  /** Hace falta la contraseña para usar el `.env` o la base. */
  pideClave: boolean;
}

export const FASES_IMPORTAR_PROYECTO = [
  'validar',
  'archivos',
  'env',
  'sitio',
  'base',
  'dependencias',
] as const;
export type FaseImportarProyecto = (typeof FASES_IMPORTAR_PROYECTO)[number];

export interface OpcionesImportarProyecto {
  origen: OrigenArchivos;
  /**
   * `paquete` y `clonar`: carpeta (de un diálogo) dentro de la cual se crea `nombreCarpeta`.
   * `carpeta`: la carpeta del proyecto ya existente (de un diálogo).
   */
  carpeta: string;
  nombreCarpeta?: string;
  dominio: string;
  /** El usuario confirmó una extensión pública (`.com`, `.dev`…) en el asistente. */
  dominioPublico?: boolean;
  restaurarBase: boolean;
  /** Nombre de la base en este equipo (por omisión, el del manifiesto). */
  nombreBase?: string;
  /** Usar el `.env` cifrado del paquete (si no, la plantilla). */
  usarEnv: boolean;
  clave: string | null;
  instalarComposer: boolean;
  instalarNpm: boolean;
  confirmado: true;
}

export const PASOS_IMPORTAR_PROYECTO = [
  'archivos',
  'env',
  'sitio',
  'base',
  'composer',
  'npm',
] as const;
export type PasoImportarProyecto = (typeof PASOS_IMPORTAR_PROYECTO)[number];

/** Por qué un paso no quedó listo (la interfaz lo traduce). */
export const MOTIVOS_IMPORTAR_PROYECTO = [
  'no_pedido',
  'no_viene',
  'sin_servidor',
  'base_existe',
  'sin_sitio',
  'sin_env',
  'ya_habia_env',
  'sin_composer_json',
  'sin_package_json',
  'error',
] as const;
export type MotivoImportarProyecto = (typeof MOTIVOS_IMPORTAR_PROYECTO)[number];

export interface PasoResultado {
  paso: PasoImportarProyecto;
  estado: 'listo' | 'omitido' | 'fallo';
  motivo?: MotivoImportarProyecto;
  /** Texto del error (ya sin secretos), solo con `fallo`. */
  detalle?: string;
}

/** Lo que queda por hacer a mano (la interfaz lo traduce). */
export const PENDIENTES_IMPORTAR_PROYECTO = [
  'confiar',
  'subdominios',
  'extensiones_php',
  'php_ini',
  'xdebug',
  'apache',
  'env_revisar',
  'wp_config',
  'dependencias',
  'sin_scripts',
  'usuario_bd',
  'repositorio_sin_remoto',
] as const;
export type PendienteImportarProyecto = (typeof PENDIENTES_IMPORTAR_PROYECTO)[number];

export interface ResultadoImportarProyecto {
  sitioId: string | null;
  dominio: string;
  carpeta: string | null;
  pasos: PasoResultado[];
  pendientes: { codigo: PendienteImportarProyecto; detalle?: string }[];
  /** Copia del `.env` anterior, si se modificó uno que ya existía. */
  copiaEnv: string | null;
  /** Resultado de aplicar el sitio (hosts, Nginx), tal como lo da el núcleo. */
  aplicar: unknown;
  /**
   * Solo si el `.wolfcore` venía marcado como llegado de internet: cuántos archivos del proyecto
   * conservan la marca y cuántos no (con un aviso) porque la carpeta de destino no la admite.
   */
  marcaOrigen?: ResumenMarcaOrigen;
}

export interface InstanciaLocal {
  id: string;
  servicio: string;
  puerto: number;
  encendida: boolean;
  predeterminada: boolean;
}

export interface DepsImportarProyecto {
  tmp(): string;
  /** Dominios (y alias y subdominios) que ya usa un sitio de este equipo. */
  dominiosEnUso(): Promise<string[]>;
  /** Carpetas de los sitios de este equipo. */
  carpetasEnUso(): Promise<string[]>;
  /** Ramas de PHP instaladas. */
  phpInstalados(): Promise<string[]>;
  apacheInstalado(): Promise<boolean>;
  /** Extensiones activas de esa rama de PHP en este equipo. */
  extensionesPhp(rama: string): Promise<string[]>;
  instancias(): Promise<InstanciaLocal[]>;
  prepararInstancia(instancia: string): Promise<void>;
  basesDe(instancia: string): Promise<string[]>;
  /** Restauración acotada de origen ajeno (usuario limitado a la base, SQL permitido). */
  restaurarBase(
    instancia: string,
    archivos: VolcadosBase,
    base: string,
    o: { existe: boolean },
  ): Promise<void>;
  /** Clona el remoto guardado (validado) en la carpeta nueva. */
  clonar(url: string, destino: string): Promise<void>;
  /** Crea el sitio y aplica la configuración (`Nucleo.guardarSitio`). */
  crearSitio(datos: Omit<Sitio, 'id'>): Promise<{ sitio: Sitio; aplicar: unknown }>;
  /**
   * Crea el usuario propio de la base y lo deja en el `.env` (con copia previa y escritura
   * atómica). Devuelve la copia del `.env` anterior. Lanza si no hay dónde guardar la clave.
   */
  usuarioBd(sitioId: string, instancia: string, base: string): Promise<{ copia: string | null }>;
  /** Cambia variables del `.env` del sitio con copia previa y escritura atómica. */
  ajustarEnv(sitioId: string, cambios: Record<string, string>): Promise<{ copia: string | null }>;
  /** `composer install` o `npm ci` SIN scripts ni plugins del proyecto. */
  instalarDependencias(sitio: Sitio, cual: 'composer' | 'npm'): Promise<void>;
  progreso?: (p: { fase: FaseImportarProyecto }) => void;
  limites?: LimitesProyecto;
  /** Solo pruebas: la zona de origen del archivo (por omisión, la de su `Zone.Identifier`). */
  zonaOrigen?: (archivo: string) => Promise<ZonaOrigen | null>;
  /** Solo pruebas: cómo se escribe la marca de origen en cada archivo. */
  marcarOrigen?: MarcadorOrigen;
  /** ¿Es una carpeta del sistema o del perfil? Por omisión `esRutaProtegida`; lo cambian las pruebas. */
  rutaProtegida?: (ruta: string) => boolean;
}

export interface DepsRequisitosImportar {
  plan: (servicios: string[]) => Promise<
    {
      servicio: string;
      estado: 'listo' | 'instalar' | 'sin_version';
      version: string | null;
      rama: string | null;
      bytes: number | null;
    }[]
  >;
  instalados: (servicio: string) => Promise<string[]>;
  /** Versión con huella oficial de esa rama de PHP que se instalaría; null si no hay. */
  phpDeRama: (rama: string) => Promise<{ version: string; bytes: number | null } | null>;
}

export type { RequisitoProyecto };
