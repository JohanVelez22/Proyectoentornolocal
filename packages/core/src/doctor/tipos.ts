import type { EntradaAviso } from '../avisos/avisos';
import type { CodigoError } from '../errores';
import type { GestorHosts } from '../hosts/hosts';
import type { PlataformaCompleta } from '../plataforma/tipos';
import type { ResultadoSalud } from '../discos/tipos';
import type { EstadoServicio } from '../tipos';

export const IDS_REVISION = [
  'puertos',
  'rangos-reservados',
  'ca',
  'certificados',
  'confianza',
  'hosts',
  'path',
  'vcredist',
  'enlazador-msvc',
  'antivirus',
  'firewall',
  'servicios',
  'proyectos',
  'discos',
  'virtualizacion',
] as const;
export type IdRevision = (typeof IDS_REVISION)[number];

export type GravedadHallazgo = 'info' | 'aviso' | 'error';

/** Datos de un hallazgo: texto corto y números (se traducen con el código en la interfaz). */
export type DatosHallazgo = Record<string, string | number>;

/**
 * Códigos de lo que el Doctor «vio». El núcleo no devuelve frases: la interfaz traduce el código
 * (`doctor.evidencias.<clave>` en cada idioma) y rellena `{datos}`. `texto` lleva un dato crudo
 * (final de un registro, mensaje de un error del sistema) que se muestra tal cual.
 */
export const CODIGOS_EVIDENCIA = [
  'texto',
  'puerto_dueno',
  'puerto_dueno_exe',
  'rango_reservado',
  'ca_vencida',
  'ca_por_vencer',
  'certificado_vencido',
  'certificado_por_vencer',
  'firefox_perfiles',
  'firefox_perfil',
  'firefox_perfil_abierto',
  'firefox_perfil_fuera',
  'hosts_ilegible',
  'hosts_codificacion',
  'hosts_bloques',
  'hosts_sin_cierre',
  'hosts_faltan',
  'hosts_solo_lectura',
  'path_repetidas',
  'path_delante',
  'antivirus_sin_leer',
  'antivirus_sin_exclusion',
  'enlazador_ausente',
  'vcredist_ausente',
  'firewall_no_comprobado',
  'firewall_reglas',
  'firewall_acotadas',
  'firewall_ajenas',
  'firewall_quitadas',
  'disco_modelo',
  'disco_estado',
  'disco_operacional',
  'disco_errores',
  'disco_prediccion',
  'disco_desgaste',
  'disco_temperatura',
  'disco_corregidos',
  'disco_repuesto',
  'disco_medio',
  'disco_nvme',
  'proceso_aislado',
  'copia_aislada',
] as const;
export type CodigoEvidencia = (typeof CODIGOS_EVIDENCIA)[number];

/** Lo que se vio, como código y datos (nunca una frase): la interfaz lo traduce. */
export interface Evidencia {
  codigo: CodigoEvidencia;
  datos: DatosHallazgo;
  /** Detalle línea por línea (reglas del cortafuegos, perfiles de Firefox…). */
  lineas?: Evidencia[];
}

/** Línea de datos crudos (nombre de regla, ruta…): se muestra tal cual en todos los idiomas. */
export const lineaTexto = (texto: string): Evidencia => ({ codigo: 'texto', datos: { texto } });

export interface Reparacion {
  /** Qué se hará: `cambiar-puerto`, `detener-w3svc`, `hosts-reescribir`… */
  id: string;
  /** Clave de texto de la interfaz que describe la reparación (`doctor.reparaciones.<…>`). */
  codigo: string;
  requiereAdmin: boolean;
  /** No hay nada que WolfCore Dev haga por su cuenta: solo se muestra `comandoManual`. */
  soloInforma: boolean;
  /** Comando para que el usuario lo corra él mismo en una consola de administrador. */
  comandoManual?: string;
}

/** Una línea que el usuario puede marcar o desmarcar antes de aplicar la reparación. */
export interface ElementoHallazgo {
  /** Lo que se envía de vuelta en la selección (nombre de la regla, id de la copia…). */
  clave: string;
  /** Texto completo de lo que se cambiará, con todos sus campos. */
  texto: string;
}

export interface Hallazgo {
  /** Estable entre revisiones: `<revisión>:<clave>`. */
  id: string;
  revision: IdRevision;
  gravedad: GravedadHallazgo;
  codigo: CodigoError;
  datos: DatosHallazgo;
  /** Lo que se vio (proceso, línea del archivo, final del log…), como código y datos. */
  evidencia: Evidencia;
  reparacion?: Reparacion;
  /**
   * Lo que la reparación cambiará, uno por uno: el diálogo los muestra con una casilla cada uno
   * (todos marcados) y `reparar` recibe solo los marcados.
   */
  elementos?: ElementoHallazgo[];
  /** Otra reparación posible (p. ej. con IIS: mover el puerto propio en vez de detenerlo). */
  alternativa?: Reparacion;
}

export interface ResultadoReparacion {
  ok: boolean;
  /** Error, o `doctor.ya_resuelto` con `ok: true` si al reparar el problema ya no estaba. */
  codigo?: CodigoError;
  /** Salió bien, pero con algo que el usuario debe saber. */
  aviso?: CodigoError;
}

/** Hallazgo con su reparación ejecutable (solo dentro del Doctor; nunca sale por IPC). */
export interface HallazgoInterno extends Hallazgo {
  aplicar?: (seleccion?: string[]) => Promise<ResultadoReparacion>;
  aplicarAlternativa?: () => Promise<ResultadoReparacion>;
}

export interface VencimientoCertificado {
  /** `ca` para la autoridad; el id del sitio para los demás. */
  id: string;
  dias: number;
  /** Dominio principal del sitio (lo que se muestra). */
  nombre?: string;
}

export interface DepsDoctor {
  plataforma: PlataformaCompleta;
  /** Carpeta temporal del sistema (restos de pruebas propias en el cortafuegos); por defecto la de `os`. */
  carpetaTemporal?: string;
  /** Carpeta de datos de WolfCore Dev (entradas propias del PATH, exclusión del antivirus). */
  carpetaDatos: string;
  /** Copias con fecha de lo que se reescribe (hosts, PATH). */
  carpetaRespaldos: string;
  /** Estado de los servicios (versión null = no instalado). */
  servicios(): Promise<EstadoServicio[]>;
  puertoHttps(): Promise<number>;
  /** Puertos que WolfCore Dev ya asignó (servicios, sitios, FTP…): no sirven de alternativa. */
  puertosPropios(): Promise<number[]>;
  /** ¿Está libre ahora? (se puede escuchar en él). */
  probarPuerto(puerto: number): Promise<boolean>;
  /** ¿Se puede cambiar el puerto de este servicio desde WolfCore Dev? */
  puertoCambiable(servicio: string): boolean;
  cambiarPuerto(servicio: string, puerto: number): Promise<void>;
  /** Dominios que deben estar en el bloque de hosts. */
  dominios(): Promise<string[]>;
  hosts: Pick<GestorHosts, 'reparar'>;
  https: {
    vencimientos(): Promise<VencimientoCertificado[]>;
    regenerarCertificados(): Promise<ResultadoReparacion>;
    regenerarCA(): Promise<ResultadoReparacion>;
  };
  /** ¿Hay algún toolchain de Rust instalado? Sin él no se revisa el enlazador MSVC. */
  rustInstalado?(): Promise<boolean>;
  reintentarServicio(id: string): Promise<void>;
  /** Instala las Build Tools de Visual Studio con winget (admin). Sin ella, el enlazador solo informa. */
  instalarBuildTools?(): Promise<{ ok: boolean }>;
  /**
   * Proyectos con lo que les impide abrir (versiones que faltan, procesos en error) y su
   * reparación de un clic. Sin ella, no se revisan.
   */
  proyectos?: {
    listar(): Promise<
      { id: string; dominio: string; faltan: string[]; procesosEnError: string[] }[]
    >;
    /** Repara el proyecto: ok si al terminar ya abre; si no, el código del paso que falló. */
    reparar(id: string): Promise<ResultadoReparacion>;
  };
  /** Confianza de la CA fuera del almacén de Windows (Firefox). Sin ella, no se revisa. */
  confianza?: {
    caCreada(): boolean;
    firefox(): Promise<{ perfil: string; activo: boolean; abierto: boolean; fuera: boolean }[]>;
    /** El Doctor nunca pasa `incluirFuera`: esos perfiles piden una confirmación aparte. */
    firefoxActivar(activar: boolean): Promise<
      {
        perfil: string;
        ok: boolean;
        codigo?: 'firefox.abierto' | 'firefox.error' | 'firefox.fuera';
      }[]
    >;
  };
  avisos?: { publicar(a: EntradaAviso): unknown };
  /** Salud de los discos (D57): lectura sin administrador. Sin ella no se revisa. */
  discos?: { leer(): Promise<ResultadoSalud> };
  /** Archivo con el PATH original (por defecto, `etc/path-usuario.respaldo.txt`). */
  respaldoPath?: string;
  /** Variables para expandir `%VAR%` en el PATH (por defecto, las del proceso). */
  entorno?: Record<string, string | undefined>;
  ahora?: () => Date;
}

/** Lo que recibe cada revisión. */
export type Revision = (d: DepsDoctor) => Promise<HallazgoInterno[]>;
