/**
 * Capa Plataforma: restringe los permisos de una carpeta privada (p. ej. el almacén de certificados
 * de Let's Encrypt, con la clave de cuenta y las claves privadas). En Windows se usa `icacls` por su
 * ruta absoluta en System32 y SIN elevar; en el resto no hace falta (basta el modo 0600 POSIX).
 *
 * Vive aquí, en la capa Plataforma, porque detecta el sistema y nombra el ejecutable: el guardián
 * de plataforma prohíbe eso fuera de `src/plataforma/`. El almacén lo usa como `proteger`.
 */
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';

const ejecutarArchivo = promisify(execFile);

/** Ejecuta un programa por su ruta y devuelve su salida estándar (inyectable en pruebas). */
export type EjecutarPrograma = (exe: string, args: string[]) => Promise<{ stdout: string }>;

export interface DepsProteger {
  /** Sistema (por defecto el real); en pruebas se fuerza para no depender del SO. */
  plataforma?: NodeJS.Platform;
  /** Lanzador de procesos; en pruebas se simula para no tocar whoami ni icacls reales. */
  ejecutar?: EjecutarPrograma;
  /** Aviso (sin rutas) cuando no se puede endurecer la carpeta; por defecto console.warn. */
  avisar?: (mensaje: string) => void;
}

/**
 * Comando `whoami` que devuelve el SID del usuario actual en CSV sin cabecera. Se usa el SID y no el
 * nombre porque `os.userInfo().username` no lleva el dominio: en un equipo unido a un dominio o a
 * Azure AD, `usuario:(OI)(CI)F` sin dominio puede no resolver y hacer fallar a icacls.
 */
export function comandoSidWindows(): { exe: string; args: string[] } {
  const exe = path.join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'whoami.exe');
  return { exe, args: ['/user', '/fo', 'csv', '/nh'] };
}

/** Extrae el SID (`S-1-…`) de la salida CSV de `whoami /user`. Devuelve null si no aparece. */
export function sidDesdeCsv(salida: string): string | null {
  const m = salida.match(/S-1(?:-\d+)+/);
  return m ? m[0] : null;
}

/**
 * Comando `icacls` que restringe una carpeta al usuario actual (por su SID) y a SYSTEM, quitando la
 * herencia. Se devuelve aparte (sin ejecutarlo) para poder comprobarlo en pruebas en cualquier SO.
 *
 * `mode: 0o600` no hace nada en NTFS, y la carpeta de datos puede estar fuera de `%APPDATA%`
 * (`WOLFCORE_DATOS`, `C:\WolfCore…`), donde la ACL heredada no sería solo del usuario. El SID se
 * concede con el prefijo `*`, que icacls interpreta como identificador en vez de nombre de cuenta.
 */
export function comandoProteccionWindows(
  dir: string,
  sid: string,
): { exe: string; args: string[] } {
  const exe = path.join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'icacls.exe');
  return {
    exe,
    // `/inheritance:r` quita la herencia; `/grant:r` reemplaza los permisos. `*S-1-5-18` es SYSTEM.
    args: [
      dir,
      '/inheritance:r',
      '/grant:r',
      `*${sid}:(OI)(CI)F`,
      '/grant:r',
      '*S-1-5-18:(OI)(CI)F',
    ],
  };
}

/**
 * Endurece la carpeta en Windows (mejor esfuerzo; en el resto, no hace nada). Obtiene primero el SID
 * del usuario con `whoami` y luego lo concede con icacls. Si algo falla (no se obtiene el SID, o
 * icacls no puede ajustar la ACL) se avisa SIN incluir rutas y no se interrumpe: el archivo
 * igualmente se guarda.
 */
export async function protegerCarpetaPrivada(dir: string, deps: DepsProteger = {}): Promise<void> {
  const plataforma = deps.plataforma ?? process.platform;
  if (plataforma !== 'win32') return;
  const ejecutar: EjecutarPrograma =
    deps.ejecutar ?? ((exe, args) => ejecutarArchivo(exe, args, { windowsHide: true }));
  const avisar = deps.avisar ?? ((m: string) => console.warn(m));

  let sid: string | null = null;
  try {
    const cmd = comandoSidWindows();
    const { stdout } = await ejecutar(cmd.exe, cmd.args);
    sid = sidDesdeCsv(stdout);
  } catch {
    sid = null;
  }
  if (sid === null) {
    avisar(
      'No se pudo obtener el SID del usuario; la carpeta del almacén de certificados queda con la ACL heredada.',
    );
    return;
  }

  try {
    const { exe, args } = comandoProteccionWindows(dir, sid);
    await ejecutar(exe, args);
  } catch {
    avisar(
      'No se pudo restringir la carpeta del almacén de certificados (icacls); queda con la ACL heredada.',
    );
  }
}
