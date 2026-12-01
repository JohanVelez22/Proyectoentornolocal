/**
 * ¿Esta URL es la página de la propia app? (G4, revisión M1). Antes valía cualquier `file://`: un
 * `.html` soltado en la ventana podía cargarse con el preload (y el micrófono). Ahora:
 *  - empaquetada: solo la página exacta (`renderer/index.html`), sin mirar `#` ni `?` (el enrutado
 *    va en el `#`);
 *  - en desarrollo: solo el origen del servidor de Vite.
 * Las rutas de Windows no distinguen mayúsculas: la comparación de la ruta tampoco.
 */
export function crearUrlPropia(o: {
  /** `pathToFileURL(…/renderer/index.html).href` */
  pagina: string;
  /** `ELECTRON_RENDERER_URL`, si la hay. */
  dev?: string | undefined;
}): (url: unknown) => boolean {
  const sinExtras = (url: string): URL | null => {
    try {
      const u = new URL(url);
      u.hash = '';
      u.search = '';
      return u;
    } catch {
      return null;
    }
  };
  if (o.dev) {
    const origen = sinExtras(o.dev)?.origin ?? null;
    return (url) => typeof url === 'string' && origen !== null && sinExtras(url)?.origin === origen;
  }
  const propia = sinExtras(o.pagina);
  const clave = (u: URL): string =>
    `${u.protocol}//${u.host}${decodeURIComponent(u.pathname).toLowerCase()}`;
  return (url) => {
    if (typeof url !== 'string' || !propia || propia.protocol !== 'file:') return false;
    const u = sinExtras(url);
    if (!u || u.protocol !== 'file:') return false;
    try {
      return clave(u) === clave(propia);
    } catch {
      return false;
    }
  };
}
