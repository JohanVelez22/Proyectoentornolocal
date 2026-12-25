import { z } from 'zod';
import {
  NIVELES_AUDITORIA,
  TIPOS_HALLAZGO_AUDITORIA,
  type TipoHallazgoAuditoria,
} from './constantes';
import { HallazgoPersonalizadoSchema, MAX_REGLAS } from './personalizadas';

export * from './constantes';

/** Dónde se vio un fallo y el detalle (ya sin secretos): un archivo:línea o una dirección local. */
const CasoAuditoriaSchema = z.object({
  /** `app/Http/Controllers/X.php:42` para los estáticos, `/buscar?q=…` para los dinámicos. */
  donde: z.string().max(2000),
  /** El trozo exacto (una línea de código recortada, una cabecera…), sin secretos. */
  detalle: z.string().max(600).optional(),
});
export type CasoAuditoria = z.infer<typeof CasoAuditoriaSchema>;

const HallazgoAuditoriaSchema = z.object({
  tipo: z.enum(TIPOS_HALLAZGO_AUDITORIA as [TipoHallazgoAuditoria, ...TipoHallazgoAuditoria[]]),
  nivel: z.enum(NIVELES_AUDITORIA),
  /** Cuántos casos hubo en total (`casos` trae los primeros). */
  total: z.number().int().min(1),
  casos: z.array(CasoAuditoriaSchema).max(50),
});
export type HallazgoAuditoria = z.infer<typeof HallazgoAuditoriaSchema>;

/** Una captura de evidencia (una página del sitio local). Se guarda en la carpeta de la auditoría. */
const CapturaAuditoriaSchema = z.object({
  /** Qué muestra: la ruta local (`/`) de la que es. */
  titulo: z.string().max(400),
  /** Nombre del archivo PNG dentro de la carpeta de la auditoría (nunca una ruta completa). */
  archivo: z.string().max(200),
});
export type CapturaAuditoria = z.infer<typeof CapturaAuditoriaSchema>;

export const ResultadoAuditoriaSeguridadSchema = z.object({
  inicio: z.string().max(40),
  duracionMs: z.number().int().min(0),
  estado: z.enum(['lista', 'cancelada', 'sin_proyecto', 'no_abre']),
  /** Dirección local que se sondeó (vacía si solo fue estática o el sitio no abrió). */
  url: z.string().max(2000),
  /** Se hicieron sondas al sitio local (además del análisis del código). */
  conSondas: z.boolean(),
  /** Cuántos archivos del proyecto se leyeron. */
  archivosMirados: z.number().int().min(0),
  hallazgos: z.array(HallazgoAuditoriaSchema).max(TIPOS_HALLAZGO_AUDITORIA.length),
  capturas: z.array(CapturaAuditoriaSchema).max(50),
  /** Avisos de las auditorías propias del proyecto (.wolfcore/auditorias/*.md). */
  personalizados: z.array(HallazgoPersonalizadoSchema).max(MAX_REGLAS).default([]),
});
export type ResultadoAuditoriaSeguridad = z.infer<typeof ResultadoAuditoriaSeguridadSchema>;

export interface OpcionesAuditoria {
  /** Además del código, pedir páginas al sitio local (GET de solo lectura). */
  sondas: boolean;
  /** Guardar una captura de la portada y de las páginas con hallazgos, como evidencia. */
  capturas: boolean;
}

export interface ProgresoAuditoriaSeguridad {
  fase: 'codigo' | 'sondas' | 'capturas';
  /** Pasos hechos y conocidos de la fase. */
  hechos: number;
  total: number;
  /** Lo que se está mirando ahora (un archivo o una ruta), ya sin secretos. */
  actual: string;
}

export interface EstadoAuditoriaSeguridad {
  enCurso: ProgresoAuditoriaSeguridad | null;
  ultimo: ResultadoAuditoriaSeguridad | null;
}

export type EventoAuditoriaSeguridad =
  | { sitioId: string; tipo: 'progreso'; progreso: ProgresoAuditoriaSeguridad }
  | { sitioId: string; tipo: 'fin'; resultado: ResultadoAuditoriaSeguridad };

/** Respuesta de una sonda: solo lectura. Las cabeceras llegan en minúsculas. */
export interface RespuestaSonda {
  codigo: number | null;
  cabeceras: Record<string, string>;
  /** El principio del cuerpo (texto), recortado. */
  cuerpo: string;
  /** Nombre del fallo de red (`ECONNREFUSED`) o null si respondió. */
  fallo: string | null;
}

export interface OpcionesSonda {
  /** Parámetros a añadir a la consulta (`?q=valor`). */
  consulta?: Record<string, string>;
  senal: AbortSignal;
}

/** Lo que el núcleo necesita de fuera; la app lo cablea con el sistema de archivos y la red local. */
export interface DepsAuditoria {
  /** Rutas de archivos del proyecto a analizar, relativas a su carpeta (ya sin carpetas ignoradas). */
  arbol: () => Promise<string[]>;
  /** Contenido de un archivo del proyecto (texto, recortado). null si no se puede leer o es binario. */
  leer: (rel: string) => Promise<string | null>;
  /**
   * Pide una ruta al sitio LOCAL con GET (solo lectura). La app garantiza que solo va a localhost.
   * Ausente: no se hacen sondas (solo análisis del código).
   */
  sonda?: (ruta: string, o: OpcionesSonda) => Promise<RespuestaSonda>;
  /** Guarda una captura PNG de una ruta del sitio local y devuelve el nombre del archivo. */
  captura?: (ruta: string, senal: AbortSignal) => Promise<string | null>;
  /** Dirección local del sitio, para enseñarla en el resultado (`http://miapp.test/`). */
  urlSitio?: string;
  /** El sitio local usa https (ajusta qué cabeceras se esperan). */
  esHttps?: boolean;
  /** Quita los secretos del proyecto de cualquier texto que vaya al resultado. */
  limpiar?: (texto: string) => string;
  /**
   * Auditorías propias del proyecto, cada una el contenido de un `.md` de
   * `<proyecto>/.wolfcore/auditorias/`. Se corren con las mismas sondas locales; ausente: no se cargan.
   */
  reglasPersonalizadas?: () => Promise<{ nombre: string; md: string }[]>;
  alAvance?: (p: ProgresoAuditoriaSeguridad) => void;
  senal: AbortSignal;
  ahora?: () => Date;
}
