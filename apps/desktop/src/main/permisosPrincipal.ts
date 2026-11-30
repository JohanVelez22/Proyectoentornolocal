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

export function instalarPermisosPrincipal(sesion: SesionPermisosPrincipal): void {
  sesion.setPermissionRequestHandler((_wc, permiso, devolver, detalles) => {
    const tipos = (detalles as { mediaTypes?: readonly string[] } | null)?.mediaTypes;
    devolver(permisoPrincipal(permiso, tipos));
  });
  sesion.setPermissionCheckHandler((_wc, permiso, _origen, detalles) => {
    const tipo = (detalles as { mediaType?: string } | null)?.mediaType;
    return permisoPrincipal(permiso, tipo ? [tipo] : undefined);
  });
}
