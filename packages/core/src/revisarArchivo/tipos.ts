/**
 * «Revisar archivo»: tipos compartidos con la ventana. La herramienta NO es un antivirus propio:
 * junta la huella SHA-256, el antivirus del equipo, VirusTotal (por huella) y unas señales
 * sencillas, y explica el resultado. Nunca ejecuta ni abre el archivo revisado.
 */

/** Tope del archivo: el de VirusTotal para subir (650 MB). */
export const MAX_BYTES_REVISAR = 650 * 1024 * 1024;
/** Hasta aquí se sube en una sola petición; más grande, con una dirección de subida aparte. */
export const MAX_BYTES_SUBIDA_DIRECTA = 32 * 1024 * 1024;

/** Lo que es el archivo de verdad, por sus primeros bytes (no por la extensión). */
export const TIPOS_REALES = [
  'pe',
  'elf',
  'macho',
  'zip',
  'office',
  'ole',
  'pdf',
  'script',
  'lnk',
  'rar',
  '7z',
  'gzip',
  'imagen',
  'texto',
  'desconocido',
] as const;
export type TipoReal = (typeof TIPOS_REALES)[number];

/** Señales propias (heurística): pistas para mirar con cuidado, nunca un veredicto. */
export const CODIGOS_SENAL = [
  'dobleExtension',
  'caracterRtl',
  'ejecutableDisfrazado',
  'scriptDescargado',
  'ejecutableDescargado',
  'macrosOffice',
  'pdfActivo',
  'extensionRiesgo',
] as const;
export type CodigoSenal = (typeof CODIGOS_SENAL)[number];
export type NivelSenal = 'alta' | 'media' | 'info';

export interface SenalRevision {
  codigo: CodigoSenal;
  nivel: NivelSenal;
  /** Dato que la explica: la extensión engañosa, el sitio de descarga… */
  dato?: string;
}

/** Tipos de amenaza que se explican con palabras sencillas (diccionario en 16 idiomas). */
export const CATEGORIAS_AMENAZA = [
  'ransomware',
  'trojan',
  'backdoor',
  'spyware',
  'worm',
  'virus',
  'miner',
  'downloader',
  'exploit',
  'hacktool',
  'adware',
  'pua',
  'phishing',
  'test',
  'packed',
  'other',
] as const;
export type CategoriaAmenaza = (typeof CATEGORIAS_AMENAZA)[number];

export interface OrigenDescarga {
  zona: 3 | 4;
  /** Solo el nombre del servidor de descarga; nunca la dirección completa. */
  sitio: string | null;
}

export interface ArchivoRevisado {
  /** Identificador de esta revisión; las acciones (antivirus, papelera…) van por este id. */
  id: string;
  nombre: string;
  /**
   * Ruta completa del archivo, para mostrársela a la persona (sabe qué archivo revisa y dónde
   * está). Solo se enseña: ninguna acción la usa, van todas por `id`. Las capturas usan rutas de
   * ejemplo, nunca una carpeta real.
   */
  ruta: string;
  /** Extensión en minúsculas, sin punto ('' si no tiene). */
  extension: string;
  tamano: number;
  sha256: string;
  tipo: TipoReal;
  senales: SenalRevision[];
  origen: OrigenDescarga | null;
}

export type ResultadoPrepararRevision =
  | { ok: true; archivo: ArchivoRevisado }
  | { ok: false; motivo: 'noEsArchivo' | 'vacio' | 'grande' | 'ilegible' | 'cancelado' };

export type MotorLocal = 'defender' | 'clamav';

export type ResultadoAntivirusLocal =
  | { estado: 'limpio'; motor: MotorLocal }
  | { estado: 'amenaza'; motor: MotorLocal; amenazas: string[]; categorias: CategoriaAmenaza[] }
  | {
      estado: 'noDisponible';
      motor: MotorLocal;
      motivo: 'noInstalado' | 'desactivado';
      /** Órdenes para instalarlo (solo se muestran). */
      instalar: string[];
    }
  | { estado: 'error'; motor: MotorLocal; codigo: number }
  | { estado: 'cambiado' }
  | { estado: 'caducado' }
  | { estado: 'cancelado' };

export interface EstadisticasVirusTotal {
  malicioso: number;
  sospechoso: number;
  inofensivo: number;
  sinDetectar: number;
  /** Motores que dieron una respuesta (los cuatro de arriba más los que no lo admiten). */
  total: number;
}

export interface DeteccionMotor {
  motor: string;
  categoria: 'malicious' | 'suspicious';
  resultado: string | null;
}

export interface FirmaVirusTotal {
  verificado: string | null;
  firmante: string | null;
  producto: string | null;
  editor: string | null;
}

export interface DatosVirusTotal {
  estadisticas: EstadisticasVirusTotal;
  detecciones: DeteccionMotor[];
  etiqueta: string | null;
  categorias: { categoria: CategoriaAmenaza; votos: number }[];
  familias: string[];
  nombre: string | null;
  tipo: string | null;
  /** Milisegundos desde 1970 (VirusTotal da segundos). */
  primeraVez: number | null;
  ultimoAnalisis: number | null;
  reputacion: number | null;
  firma: FirmaVirusTotal | null;
}

export type MotivoFalloVirusTotal =
  | 'sinClave'
  | 'claveInvalida'
  | 'cuota'
  | 'sinRed'
  | 'plazo'
  | 'respuestaRara'
  | 'cancelado'
  | 'caducado';

export type ResultadoVirusTotal =
  | { ok: true; conocido: true; datos: DatosVirusTotal }
  | { ok: true; conocido: false }
  | { ok: false; motivo: MotivoFalloVirusTotal };

export type ResultadoSubida =
  | { ok: true; analisis: string }
  | {
      ok: false;
      motivo:
        MotivoFalloVirusTotal | 'sinConfirmar' | 'cancelado' | 'grande' | 'cambiado' | 'ilegible';
    };

export type ResultadoAnalisis =
  | { ok: true; estado: 'enCola' | 'analizando' | 'terminado' }
  | { ok: false; motivo: MotivoFalloVirusTotal | 'argumento' };

export type ResultadoPapelera =
  { ok: true } | { ok: false; motivo: 'sinConfirmar' | 'caducado' | 'cambiado' | 'sinPapelera' };

export type VeredictoArchivo = 'limpio' | 'sospechoso' | 'malicioso' | 'desconocido';

export type CodigoMotivo =
  | 'antivirusAmenaza'
  | 'antivirusLimpio'
  | 'vtMuchos'
  | 'vtPocos'
  | 'vtSospechoso'
  | 'vtLimpio'
  | 'vtDesconocido'
  | 'senalAlta'
  | 'posibleFalsoPositivo'
  | 'firmado'
  | 'sinComprobar';

export interface MotivoVeredictoArchivo {
  codigo: CodigoMotivo;
  motor?: MotorLocal;
  nombre?: string;
  n?: number;
  total?: number;
}

export interface VeredictoCombinado {
  veredicto: VeredictoArchivo;
  motivos: MotivoVeredictoArchivo[];
  categorias: CategoriaAmenaza[];
}

export interface EstadoRevisarArchivo {
  motor: MotorLocal;
  /** ¿Hay antivirus del equipo que usar? */
  antivirus: boolean;
  instalar: string[];
}
