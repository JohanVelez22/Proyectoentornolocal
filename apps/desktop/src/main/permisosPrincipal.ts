/**
 * Permisos de la ventana principal (G2d). Hasta ahora no tenía ninguna regla: Electron concede por
 * omisión lo que la página pida. La herramienta «Voz a texto» graba del micrófono, así que se
 * cierra lo que no hace falta:
 * - `media` solo si lo pedido es AUDIO (el micrófono); la cámara, o audio con vídeo, nunca;
 * - la captura de pantalla, la ubicación y MIDI, nunca (la captura de pantalla la hace el proceso
 *   principal con `desktopCapturer`, no la página);
 * - el resto (portapapeles, pantalla completa…) sigue como hasta ahora.
 * La grabadora y la captura tienen sus propias sesiones con sus propias reglas.
 */
const DENEGADOS: ReadonlySet<string> = new Set([
  'display-capture',
  'geolocation',
  'midi',
  'midiSysex',
]);

export function permisoPrincipal(permiso: string, mediaTypes?: readonly string[]): boolean {
  if (permiso === 'media') {
    return (
      mediaTypes !== undefined && mediaTypes.length > 0 && mediaTypes.every((t) => t === 'audio')
    );
  }
  return !DENEGADOS.has(permiso);
}

/** Lo que se usa de una sesión de Electron. */
export interface SesionPermisosPrincipal {
  setPermissionRequestHandler(
    fn: (
      webContents: unknown,
      permiso: string,
      devolver: (concedido: boolean) => void,
      detalles: unknown,
    ) => void,
  ): void;
  setPermissionCheckHandler(
    fn: (webContents: unknown, permiso: string, origen: string, detalles: unknown) => boolean,
  ): void;
}

/**
 * Instala las reglas en la sesión. Con `urlPropia` (G4, dictado en Zen-Pas y el Chat), el micrófono
 * solo se concede a una página de la propia app (su archivo o, en desarrollo, su servidor): una
 * página ajena cargada por error nunca lo obtiene.
 */
export function instalarPermisosPrincipal(
  sesion: SesionPermisosPrincipal,
  urlPropia?: (url: unknown) => boolean,
): void {
  const propia = (url: unknown): boolean =>
    urlPropia === undefined || (typeof url === 'string' && urlPropia(url));
  /** La URL de quien pide: la que da Electron o, si no, la de su página. */
  const urlDe = (wc: unknown, detalles: unknown): unknown =>
    (detalles as { requestingUrl?: unknown } | null)?.requestingUrl ??
    (wc as { getURL?: () => string } | null)?.getURL?.();
  sesion.setPermissionRequestHandler((wc, permiso, devolver, detalles) => {
    const d = detalles as { mediaTypes?: readonly string[] } | null;
    if (permiso === 'media' && !propia(urlDe(wc, detalles))) {
      devolver(false);
      return;
    }
    devolver(permisoPrincipal(permiso, d?.mediaTypes));
  });
  sesion.setPermissionCheckHandler((wc, permiso, _origen, detalles) => {
    // El origen de un `file://` es «file:///» (cualquier archivo): se mira la URL completa.
    if (permiso === 'media' && !propia(urlDe(wc, detalles))) return false;
    const tipo = (detalles as { mediaType?: string } | null)?.mediaType;
    return permisoPrincipal(permiso, tipo ? [tipo] : undefined);
  });
}
