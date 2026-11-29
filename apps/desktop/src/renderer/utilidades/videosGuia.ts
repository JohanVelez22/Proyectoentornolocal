/**
 * Vídeos de la guía (F6, idea 30): clips cortos y LOCALES, empaquetados con la app. Sin streaming,
 * sin red y sin telemetría: el `<video>` apunta a un archivo del propio paquete (`media-src 'self'`).
 *
 * Los vídeos viven en `docs/manual/videos/` y SOLO en formato WebM. Para que el instalador no
 * crezca, cada archivo pesa como mucho 2 MiB y todos juntos 8 MiB (lo comprueba una prueba). En la
 * guía se invocan con una línea propia `[[video:nombre.webm]]` (ver `partesGuia`).
 */
export const FORMATO_VIDEO = 'webm';
export const TOPE_VIDEO_BYTES = 2 * 1024 * 1024;
export const TOPE_TOTAL_VIDEOS_BYTES = 8 * 1024 * 1024;

/** Minúsculas, cifras y guiones, empezando por letra o cifra; nada de rutas ni direcciones. */
const NOMBRE = /^[a-z0-9][a-z0-9-]{0,63}\.webm$/;

export function nombreVideoValido(nombre: unknown): nombre is string {
  return typeof nombre === 'string' && NOMBRE.test(nombre);
}

/** Problemas de un conjunto de archivos de vídeo (vacío si todo está bien). */
export function revisarVideos(archivos: readonly { nombre: string; bytes: number }[]): string[] {
  const problemas: string[] = [];
  let total = 0;
  for (const a of archivos) {
    if (!nombreVideoValido(a.nombre)) {
      problemas.push(`${a.nombre}: invalid name or format (only .${FORMATO_VIDEO})`);
      continue;
    }
    total += a.bytes;
    if (a.bytes > TOPE_VIDEO_BYTES) {
      problemas.push(`${a.nombre}: over ${TOPE_VIDEO_BYTES / 1024 / 1024} MiB`);
    }
  }
  if (total > TOPE_TOTAL_VIDEOS_BYTES) {
    problemas.push(`total over ${TOPE_TOTAL_VIDEOS_BYTES / 1024 / 1024} MiB`);
  }
  return problemas;
}

/** Vite copia cada vídeo al paquete y da su URL local (no se inlinea: pesan más que el umbral). */
const MODULOS = import.meta.glob('../../../../../docs/manual/videos/*.webm', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const POR_NOMBRE = new Map<string, string>(
  Object.entries(MODULOS).map(([ruta, url]) => [ruta.slice(ruta.lastIndexOf('/') + 1), url]),
);

/** Nombres de los vídeos incluidos en esta versión. */
export const VIDEOS_DISPONIBLES: readonly string[] = [...POR_NOMBRE.keys()].sort();

/** URL local de un vídeo incluido, o null (nombre inválido, ausente o no local). */
export function urlVideoGuia(nombre: string): string | null {
  if (!nombreVideoValido(nombre)) return null;
  const url = POR_NOMBRE.get(nombre);
  if (!url || /^[a-z][a-z0-9+.-]*:\/\/(?!localhost)/i.test(url)) return null;
  return url;
}
