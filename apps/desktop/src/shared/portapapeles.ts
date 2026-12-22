/**
 * Portapapeles de WolfCore Dev: un historial propio de lo copiado (texto e imágenes), igual en
 * Windows, Linux y macOS, sin depender del historial del sistema. Lo comparten el proceso
 * principal, la herramienta de la ventana y la ventanita flotante que abre el atajo.
 */

/** Elementos que se guardan; al copiar uno más, se borra el más antiguo. */
export const MAX_PORTAPAPELES = 15;
/** Atajo global para abrir la ventanita (Ctrl+Alt+V; en macOS, Cmd+Option+V). */
export const ATAJO_PORTAPAPELES = 'CommandOrControl+Alt+V';
/** Texto más largo que se guarda (caracteres); lo que pase no se recorta: no se guarda. */
export const MAX_TEXTO_PORTAPAPELES = 200_000;
/** Imagen más pesada que se guarda (PNG, bytes). */
export const MAX_IMAGEN_PORTAPAPELES = 12 * 1024 * 1024;

export interface ElementoPortapapeles {
  id: string;
  tipo: 'texto' | 'imagen';
  /** El texto copiado ('' en una imagen). */
  texto: string;
  /** Miniatura PNG en `data:` (solo imágenes). */
  vista: string | null;
  ancho: number;
  alto: number;
  /** Cuándo se copió (ms). */
  fecha: number;
  /** Tamaño de lo guardado: caracteres del texto o bytes del PNG. */
  tamano: number;
}

export interface EstadoPortapapeles {
  activo: boolean;
  /** El atajo como se muestra en este sistema («Ctrl+Alt+V» o «⌘⌥V»). */
  atajo: string;
  /** false: otro programa ya usa el atajo; la herramienta sigue funcionando desde la ventana. */
  atajoLibre: boolean;
  /** false: el cifrado del sistema no está disponible y el historial no se guarda en disco. */
  persistente: boolean;
  elementos: ElementoPortapapeles[];
}

/** Canales propios de la ventanita flotante (solo los atiende para ella). */
export const CANALES_PORTAPAPELES = {
  estado: 'portapapeles:estado',
  usar: 'portapapeles:usar',
  borrar: 'portapapeles:borrar',
  mover: 'portapapeles:mover',
  cerrar: 'portapapeles:cerrar',
  cambio: 'portapapeles:cambio-flotante',
} as const;

export interface ApiVentanaPortapapeles {
  estado(): Promise<EstadoPortapapeles & { idioma: string }>;
  /** Copia el elemento y cierra la ventanita: se pega con Ctrl+V (⌘V). */
  usar(id: string): Promise<void>;
  borrar(id: string): Promise<void>;
  /** Cambia el orden: lleva el elemento a esa posición (0 = arriba). */
  mover(id: string, indice: number): Promise<void>;
  cerrar(): Promise<void>;
  alCambio(fn: () => void): () => void;
}
