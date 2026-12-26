/**
 * Capa Plataforma: restringe los permisos de una carpeta privada (p. ej. el almacén de certificados
 * de Let's Encrypt, con la clave de cuenta y las claves privadas). En Windows se usa `icacls` por su
 * ruta absoluta en System32 y SIN elevar; en el resto no hace falta (basta el modo 0600 POSIX).
 *
 * Vive aquí, en la capa Plataforma, porque detecta el sistema y nombra el ejecutable: el guardián
 * de plataforma prohíbe eso fuera de `src/plataforma/`. El almacén lo usa como `proteger`.
 */
import { execFile } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const ejecutarArchivo = promisify(execFile);

/**
 * Comando `icacls` que restringe una carpeta al usuario actual y a SYSTEM, quitando la herencia.
 * Se devuelve aparte (sin ejecutarlo) para poder comprobarlo en pruebas en cualquier sistema.
 *
 * `mode: 0o600` no hace nada en NTFS, y la carpeta de datos puede estar fuera de `%APPDATA%`
 * (`WOLFCORE_DATOS`, `C:\WolfCore…`), donde la ACL heredada no sería solo del usuario.
 */
export function comandoProteccionWindows(
  dir: string,
  usuario: string,
): { exe: string; args: string[] } {
  const exe = path.join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'icacls.exe');
  return {
    exe,
    // `/inheritance:r` quita la herencia; `/grant:r` reemplaza los permisos. `*S-1-5-18` es SYSTEM.
    args: [
      dir,
      '/inheritance:r',
      '/grant:r',
      `${usuario}:(OI)(CI)F`,
      '/grant:r',
      '*S-1-5-18:(OI)(CI)F',
    ],
  };
}

/**
 * Endurece la carpeta en Windows (mejor esfuerzo; en el resto, no hace nada). Si no se puede ajustar
 * la ACL, no se interrumpe: el archivo igualmente se guarda.
 */
export async function protegerCarpetaPrivada(
  dir: string,
  plataforma: NodeJS.Platform = process.platform,
): Promise<void> {
  if (plataforma !== 'win32') return;
  const { exe, args } = comandoProteccionWindows(dir, os.userInfo().username);
  try {
    await ejecutarArchivo(exe, args, { windowsHide: true });
  } catch {
    // ACL no ajustada: el certificado igualmente se guarda; no se interrumpe por esto.
  }
}
