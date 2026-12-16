/**
 * Versiones EXACTAS de las dependencias que escriben las plantillas internas de Rust, Express y
 * Next.js. Se fijan aquí (sin `^`, `~` ni rangos) para que un proyecto nuevo sea reproducible y no
 * reciba sin querer una versión publicada después. Se revisan a mano al publicar una versión de la
 * app (comprobadas en crates.io y en el registro de npm el 2 de diciembre de 2026).
 */
export const VERSIONES_PLANTILLAS = {
  /** crates.io */
  axum: '0.8.9',
  tokio: '1.54.1',
  /** registro de npm */
  express: '5.3.0',
  next: '16.5.0',
  react: '19.3.1',
  reactDom: '19.3.1',
  /** Directiva `go` de go.mod: la mínima que pide el código (solo usa la biblioteca estándar). */
  go: '1.22.0',
} as const;

/** Una versión exacta: `1.2.3` (sin rangos ni prefijos). */
export const VERSION_EXACTA = /^\d+\.\d+\.\d+$/;

/** El nombre que se pone en los archivos: el del proyecto ya validado, sin nada más. */
export const tituloDe = (nombre: string): string => nombre.replace(/[^a-z0-9-]/g, '');
