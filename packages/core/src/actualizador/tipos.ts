import type { CodigoError } from '../errores';

/** Lo que el actualizador de la app (F3) cuenta a la ventana. La lógica vive en `apps/desktop`. */
export type FaseActualizador =
  'inactivo' | 'sin_clave' | 'comprobando' | 'disponible' | 'descargando' | 'lista' | 'error';

export interface EstadoActualizador {
  fase: FaseActualizador;
  actual: string;
  nueva: string | null;
  notas: string | null;
  /** 0-100 mientras descarga. */
  progreso: number;
  /** Código del catálogo `actualizador.*` (nunca un texto con datos del motor). */
  error: CodigoError | null;
  omitida: string | null;
  buscarAlAbrir: boolean;
  ultimaComprobacion: string | null;
  /**
   * macOS sin certificado de Apple: el sistema no deja que una app sin firmar se cambie a sí misma.
   * Se avisa de la versión nueva y se abre su página para instalarla a mano.
   */
  manual?: boolean;
}

export interface ConfigActualizaciones {
  buscarAlAbrir: boolean;
  /** La única versión que no avisa sola (sí en «Buscar ahora»). */
  omitida: string | null;
  ultimaComprobacion: string | null;
  /** P4b: la última versión de la que ya se publicó el aviso (uno por versión). */
  avisada?: string | null;
}
