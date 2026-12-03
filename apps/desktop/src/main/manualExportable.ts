/**
 * Manual de usuario para exportar (P4): los capítulos de `docs/manual/` se empaquetan con la app
 * por importación estática (como `manualLobo.ts`), sin lectura de archivos en ejecución. Las
 * imágenes del manual, si las hubiera (`docs/manual/**` en PNG, JPEG o GIF), se incrustan como
 * `data:` en el propio paquete: nunca se leen del disco ni de internet.
 */
import type { CapituloExportable } from './ayudaDocumento';

const capitulos = import.meta.glob('../../../../docs/manual/[0-9][0-9]-*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const imagenes = import.meta.glob('../../../../docs/manual/**/*.{png,jpg,jpeg,gif}', {
  query: '?inline',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function capitulosDelManual(): CapituloExportable[] {
  return Object.entries(capitulos).map(([ruta, texto]) => ({
    id: (ruta.split('/').pop() ?? ruta).replace(/\.md$/, ''),
    texto,
  }));
}

/** Imagen del manual por su ruta relativa (`imagenes/x.png`), como `data:`; null si no existe. */
export function imagenDelManual(ruta: string): string | null {
  const limpia = ruta.replace(/^\.\//, '');
  if (!limpia || limpia.includes('..')) return null;
  const clave = Object.keys(imagenes).find((k) => k.endsWith(`/${limpia}`));
  return clave ? (imagenes[clave] ?? null) : null;
}
