/**
 * Manual de usuario embebido para Lobo (F10): los capítulos de `docs/manual/` se empaquetan con la
 * app por importación estática (como las guías del renderer), así que no hay lectura de archivos
 * ni rutas en ejecución. Solo los capítulos numerados: ni el índice de notas ni los vídeos.
 */
import { trocearManual, type SeccionManual } from '@pel/core';

const capitulos = import.meta.glob('../../../../docs/manual/[0-9][0-9]-*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

let troceado: SeccionManual[] | null = null;

/** Secciones del manual (se trocea una vez). */
export function manualEmbebido(): SeccionManual[] {
  troceado ??= trocearManual(
    Object.entries(capitulos)
      .map(([ruta, texto]) => ({
        id: (ruta.split('/').pop() ?? ruta).replace(/\.md$/, ''),
        texto,
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
  );
  return troceado;
}
