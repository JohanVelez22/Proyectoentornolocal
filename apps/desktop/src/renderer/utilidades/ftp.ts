/**
 * Dirección FTP para abrir el sitio EN ESTE EQUIPO: siempre `127.0.0.1` (el servidor escucha ahí
 * también con "red local" activa) y nunca con la clave; el Explorador la pide al conectar. La
 * dirección con la IP de la red es para otros equipos (copiar y QR), no para «Abrir».
 */
export function urlFtpLocal(usuario: string, puerto: number): string {
  return `ftp://${encodeURIComponent(usuario)}@127.0.0.1:${puerto}/`;
}

export interface DepsAbrirFtp {
  /** ¿El servidor FTP de WolfCore está encendido ahora? */
  encendido: () => boolean;
  /** Enciende el servidor FTP (termina cuando ya escucha, o lanza). */
  encender: () => Promise<void>;
  abrirUrl: (url: string) => Promise<void>;
}

/**
 * «Abrir» del FTP de un sitio: con el servidor apagado, el Explorador solo diría «No se pudo
 * establecer una conexión con el servidor». Se enciende antes y se abre la dirección local.
 */
export async function abrirFtpLocal(
  o: { usuario: string; puerto: number },
  d: DepsAbrirFtp,
): Promise<string> {
  if (!d.encendido()) await d.encender();
  const url = urlFtpLocal(o.usuario, o.puerto);
  await d.abrirUrl(url);
  return url;
}
