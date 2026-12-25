import { z } from 'zod';
import { ARREGLOS_REVISION, NIVELES_REVISION } from './constantes';

export * from './constantes';

/**
 * «Revisar mi proyecto»: recorre el sitio local como un visitante y cuenta qué falla. Los tipos son
 * códigos estables; los textos (qué es y qué hacer) los pone la interfaz en el idioma de la persona.
 */
export type NivelRevision = (typeof NIVELES_REVISION)[number];

/** Tope de capturas de evidencia de una revisión (portada + páginas con problemas). */
export const MAX_CAPTURAS_REVISION = 10;

/** Cada problema que se sabe reconocer, con su nivel. El orden es el de la lista de resultados. */
export const NIVEL_HALLAZGO = {
  no_abre: 'grave',
  error_servidor: 'grave',
  error_visible: 'grave',
  archivo_expuesto: 'grave',
  enlace_roto: 'grave',
  pagina_vacia: 'grave',
  recurso_falta: 'aviso',
  imagen_rota: 'aviso',
  error_js: 'aviso',
  lenta: 'aviso',
  movil_desborda: 'aviso',
  movil_sin_ajuste: 'aviso',
  contenido_mixto: 'aviso',
  certificado: 'aviso',
  externo_roto: 'aviso',
  pesada: 'sugerencia',
  sin_titulo: 'sugerencia',
  imagen_sin_texto: 'sugerencia',
  sin_nombre: 'sugerencia',
  sin_idioma: 'sugerencia',
} as const satisfies Record<string, NivelRevision>;
export type TipoHallazgo = keyof typeof NIVEL_HALLAZGO;
export const TIPOS_HALLAZGO = Object.keys(NIVEL_HALLAZGO) as TipoHallazgo[];

const CasoSchema = z.object({
  /** Ruta de la página donde se vio (`/contacto`). */
  pagina: z.string().max(2000),
  /** Qué exactamente: el enlace, el archivo o el mensaje (sin secretos). */
  detalle: z.string().max(600).optional(),
});
export type CasoHallazgo = z.infer<typeof CasoSchema>;

const HallazgoSchema = z.object({
  tipo: z.enum(TIPOS_HALLAZGO as [TipoHallazgo, ...TipoHallazgo[]]),
  nivel: z.enum(NIVELES_REVISION),
  /** Cuántos casos hubo en total (`casos` trae los primeros). */
  total: z.number().int().min(1),
  casos: z.array(CasoSchema).max(50),
});
export type HallazgoRevision = z.infer<typeof HallazgoSchema>;

const PaginaSchema = z.object({
  ruta: z.string().max(2000),
  titulo: z.string().max(200),
  codigo: z.number().int().nullable(),
  ms: z.number().min(0).nullable(),
  problemas: z.number().int().min(0),
});
export type PaginaRevisada = z.infer<typeof PaginaSchema>;

export const ResultadoRevisionSchema = z.object({
  inicio: z.string().max(40),
  duracionMs: z.number().int().min(0),
  /** `no_abre`: ni la portada contestó, así que no había nada que recorrer. */
  estado: z.enum(['lista', 'cancelada', 'no_abre']),
  url: z.string().max(2000),
  conSesion: z.boolean(),
  externos: z.boolean(),
  paginas: z.array(PaginaSchema).max(200),
  /** Enlaces encontrados que no se visitaron por el tope de páginas. */
  pendientes: z.number().int().min(0),
  /** Enlaces que no se tocaron porque podrían borrar, cerrar la sesión o enviar algo. */
  omitidos: z.array(z.string().max(2000)).max(50),
  totalOmitidos: z.number().int().min(0),
  /** Páginas que piden iniciar sesión. */
  pidenSesion: z.number().int().min(0),
  hallazgos: z.array(HallazgoSchema).max(TIPOS_HALLAZGO.length),
  /** Problemas de la revisión anterior que ya no están (null: no hay con qué comparar). */
  resueltos: z.number().int().min(0).nullable(),
  /** Capturas de evidencia (portada y páginas con problemas), opcionales. */
  capturas: z
    .array(
      z.object({
        /** La ruta local de la que es (`/contacto`). */
        titulo: z.string().max(2000),
        /** Nombre del PNG dentro de la carpeta de la revisión (nunca una ruta completa). */
        archivo: z.string().max(200),
      }),
    )
    .max(MAX_CAPTURAS_REVISION)
    .default([]),
});
export type ResultadoRevision = z.infer<typeof ResultadoRevisionSchema>;
export type CapturaRevision = ResultadoRevision['capturas'][number];

export interface OpcionesRevision {
  /** Tope de páginas (una de `PAGINAS_REVISION`). */
  maxPaginas: number;
  /** Comprobar también que los enlaces a otros sitios respondan. */
  externos: boolean;
  /** Abrir antes una ventana para que la persona inicie sesión en su proyecto. */
  conSesion: boolean;
  /** Guardar capturas de la portada y de las páginas con problemas, como evidencia. */
  capturas: boolean;
}

export interface ProgresoRevision {
  fase: 'sesion' | 'paginas' | 'enlaces';
  hechas: number;
  /** Páginas conocidas hasta ahora (nunca más que el tope). */
  total: number;
  /** Ruta que se está mirando. */
  actual: string;
}

export type ArregloRevision = (typeof ARREGLOS_REVISION)[number];

export interface ArregloPropuesto {
  arreglo: ArregloRevision;
  /** Los problemas que resuelve. */
  tipos: TipoHallazgo[];
  /** Lo que se ejecutará, tal cual. */
  comandos: string[];
  /** Antes se guarda una copia de la base. */
  copia: boolean;
}

export interface ResultadoArreglo {
  ok: boolean;
  /** Lo que se llegó a arreglar. */
  hechos: ArregloRevision[];
  /** Por qué se detuvo (texto del paso). */
  mensaje?: string;
  /** Copia de la base que se guardó antes de cambiarla. */
  copia?: string;
}

/** Proyecto con problemas graves en su última revisión (lo enseña Doctor). */
export interface ResumenRevision {
  sitioId: string;
  nombre: string;
  inicio: string;
  graves: number;
  avisos: number;
}

export interface EstadoRevision {
  enCurso: ProgresoRevision | null;
  ultimo: ResultadoRevision | null;
  /** Lo que se puede arreglar con un clic de la última revisión. */
  arreglos: ArregloPropuesto[];
}

export type EventoRevision =
  | { sitioId: string; tipo: 'progreso'; progreso: ProgresoRevision }
  | { sitioId: string; tipo: 'fin'; resultado: ResultadoRevision };

/* ───── Lo que entrega el navegador (lo pone la app; aquí solo se interpreta) ───── */

export interface RecursoFallido {
  url: string;
  tipo: string;
  codigo: number | null;
  fallo: string | null;
}

export interface DomPagina {
  titulo: string;
  idioma: string;
  viewport: boolean;
  /** Principio del texto que se ve. */
  texto: string;
  largoTexto: number;
  /** Imágenes, vídeos, lienzos, marcos y campos visibles. */
  medios: number;
  encabezado: string;
  enlaces: string[];
  imagenesRotas: string[];
  imagenesSinTexto: string[];
  /** Campos y botones que un lector de pantalla no sabría nombrar. */
  sinNombre: string[];
  /** Recursos pedidos por http:// desde una página https://. */
  inseguros: string[];
  pideClave: boolean;
  pesados: { url: string; bytes: number }[];
  bytes: number;
}

export interface VisitaPagina {
  urlFinal: string;
  codigo: number | null;
  /** Nombre del fallo de red (`ERR_CONNECTION_REFUSED`), o null si la página respondió. */
  fallo: string | null;
  /** La página mandó a otro sitio: no se siguió. */
  saleFuera: boolean;
  ms: number | null;
  certificadoInvalido: boolean;
  consola: string[];
  recursos: RecursoFallido[];
  /** Se cortó algún envío (POST…) de la página: la revisión solo lee. */
  enviosCortados: boolean;
  dom: DomPagina | null;
  /** Lo que se sale de la pantalla con el ancho de un celular. */
  desborde: { px: number; elementos: string[] } | null;
}

export interface ConsultaRevision {
  codigo: number | null;
  texto: string;
  fallo: string | null;
}

export interface NavegadorRevision {
  /** Ventana visible para iniciar sesión; termina cuando la persona la cierra o continúa. */
  pedirSesion(url: string, senal: AbortSignal): Promise<void>;
  visitar(url: string, senal: AbortSignal): Promise<VisitaPagina>;
  /** Petición de solo lectura; `leer` son los bytes del principio que interesan. */
  consultar(
    url: string,
    o: { metodo: 'HEAD' | 'GET'; leer?: number; senal: AbortSignal },
  ): Promise<ConsultaRevision>;
  cerrar(): Promise<void>;
}
