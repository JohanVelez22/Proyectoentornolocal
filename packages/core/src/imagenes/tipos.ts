import { z } from 'zod';

/**
 * «Crear imágenes»: tipos, límites y esquemas. Proveedores: Gemini (Nano Banana), OpenAI, un servidor
 * local de ComfyUI / Stable Diffusion WebUI en 127.0.0.1, y Ollama (solo si el modelo da imágenes).
 * Las imágenes se guardan en la carpeta del proyecto; el historial vive junto a ellas.
 */
export const TIPOS_IMAGEN = ['gemini', 'openai', 'local', 'comfyui', 'ollama'] as const;
export type TipoProveedorImagen = (typeof TIPOS_IMAGEN)[number];

/** Los que necesitan clave (los locales, no). */
export const IMAGEN_CON_CLAVE: ReadonlySet<TipoProveedorImagen> = new Set(['gemini', 'openai']);

/** URL base por defecto de cada proveedor cuando no se indica otra. */
export const IMAGEN_URL_BASE: Record<TipoProveedorImagen, string> = {
  gemini: 'https://generativelanguage.googleapis.com',
  openai: 'https://api.openai.com/v1',
  local: 'http://127.0.0.1:7860',
  comfyui: 'http://127.0.0.1:8188',
  ollama: 'http://127.0.0.1:11434',
};

/** Modelo por defecto sugerido por proveedor (se puede cambiar). */
export const IMAGEN_MODELO_POR_DEFECTO: Record<TipoProveedorImagen, string> = {
  gemini: 'gemini-2.5-flash-image',
  openai: 'gpt-image-1',
  local: '',
  comfyui: '',
  ollama: '',
};

export const TAMANOS_IMAGEN = ['cuadrada', 'vertical', 'horizontal'] as const;
export type TamanoImagen = (typeof TAMANOS_IMAGEN)[number];

export const ESTILOS_IMAGEN = [
  'ninguno',
  'foto',
  'ilustracion',
  'arte3d',
  'acuarela',
  'pixel',
  'minimalista',
] as const;
export type EstiloImagen = (typeof ESTILOS_IMAGEN)[number];

/** Pistas en inglés que se añaden al prompt según el estilo (los modelos las entienden mejor así). */
export const PISTA_ESTILO: Record<EstiloImagen, string> = {
  ninguno: '',
  foto: 'photorealistic, high detail, natural lighting',
  ilustracion: 'digital illustration, clean lines, vivid colors',
  arte3d: '3D render, soft shadows, octane render',
  acuarela: 'watercolor painting, soft edges, paper texture',
  pixel: 'pixel art, 8-bit, crisp pixels',
  minimalista: 'minimalist, flat design, lots of negative space',
};

/** Medida en píxeles de cada tamaño, por si el proveedor la necesita (ancho×alto). */
export const PIXELES_TAMANO: Record<TamanoImagen, { ancho: number; alto: number }> = {
  cuadrada: { ancho: 1024, alto: 1024 },
  vertical: { ancho: 1024, alto: 1536 },
  horizontal: { ancho: 1536, alto: 1024 },
};

export const MAX_PROMPT_IMAGEN = 4000;
/** Tope de la imagen base (la que se sube para editar), en base64. */
export const MAX_BASE_IMAGEN = 12 * 1024 * 1024;
/** Cuántas entradas se guardan en el historial de cada proyecto. */
export const MAX_HISTORIAL_IMAGEN = 100;
/** Tope de respuesta del proveedor (una imagen en base64). */
export const MAX_IMAGEN_RESPUESTA = 16 * 1024 * 1024;

export const ImagenBaseSchema = z.object({
  base64: z.string().min(1).max(MAX_BASE_IMAGEN),
  tipo: z.enum(['image/png', 'image/jpeg', 'image/webp']),
});
export type ImagenBase = z.infer<typeof ImagenBaseSchema>;

export const PeticionImagenSchema = z.object({
  sitioId: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/),
  proveedor: z.enum(TIPOS_IMAGEN),
  modelo: z.string().max(200).nullable().default(null),
  prompt: z.string().trim().min(1).max(MAX_PROMPT_IMAGEN),
  tamano: z.enum(TAMANOS_IMAGEN).default('cuadrada'),
  estilo: z.enum(ESTILOS_IMAGEN).default('ninguno'),
  base: ImagenBaseSchema.nullable().default(null),
});
export type PeticionImagen = z.infer<typeof PeticionImagenSchema>;

/** Una entrada del historial del proyecto (los metadatos; el PNG está en `archivo`). */
export const ImagenGeneradaSchema = z.object({
  archivo: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,150}\.png$/),
  prompt: z.string().max(MAX_PROMPT_IMAGEN),
  proveedor: z.enum(TIPOS_IMAGEN),
  modelo: z.string().max(200),
  tamano: z.enum(TAMANOS_IMAGEN),
  estilo: z.enum(ESTILOS_IMAGEN),
  editada: z.boolean().default(false),
  fecha: z.string(),
});
export type ImagenGenerada = z.infer<typeof ImagenGeneradaSchema>;

export const HistorialImagenesSchema = z.object({
  version: z.literal(1).default(1),
  imagenes: z.array(ImagenGeneradaSchema).max(MAX_HISTORIAL_IMAGEN).default([]),
});
export type HistorialImagenes = z.infer<typeof HistorialImagenesSchema>;

/** El prompt final que se manda al modelo: el texto de la persona más la pista del estilo. */
export function promptConEstilo(prompt: string, estilo: EstiloImagen): string {
  const pista = PISTA_ESTILO[estilo];
  return pista ? `${prompt.trim()}. ${pista}` : prompt.trim();
}
