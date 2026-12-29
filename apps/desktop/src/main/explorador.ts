import { spawn } from 'node:child_process';
import { win32 } from 'node:path';
import { partirUnc, raizSistema, unirUnc, validarRutaRecursoRed } from '@pel/core';
import { ErrorWolf } from '@pel/core';
import { urlFtpSegura } from './validacion';

/**
 * Abre una carpeta compartida de otro equipo (D53, «Mi red») con `explorer.exe` por su ruta
 * absoluta (`%SystemRoot%\explorer.exe`), sin shell y con la ruta UNC como único argumento. Solo
 * se llama desde el proceso principal y la ruta se revalida aquí (`\<IPv4 privada>\<recurso>`),
 * así que ni un nombre ni un argumento raros llegan al sistema. No usa `shell.openPath`.
 */

/** Lanza un programa sin shell; se inyecta para probarlo (ninguna prueba abre nada de verdad). */
export type LanzadorSinShell = (exe: string, args: string[]) => void;

export const lanzarSinShell: LanzadorSinShell = (exe, args) => {
  const hijo = spawn(exe, args, { shell: false, stdio: 'ignore', detached: true });
  // Un fallo al arrancar (explorer no está, sin permisos) no debe tumbar la aplicación.
  hijo.on('error', () => undefined);
  hijo.unref();
};

/** Ruta absoluta de `explorer.exe` en la carpeta del sistema. */
export function rutaExplorer(entorno: NodeJS.ProcessEnv = process.env): string {
  const raiz = raizSistema(entorno);
  // Siempre con separadores de Windows: explorer.exe solo existe allí (y así las pruebas dan lo mismo en CI).
  return win32.join(raiz, 'explorer.exe');
}

/** El programa que abre carpetas y direcciones: Explorador, Finder o el gestor del escritorio. */
function abridor(plataforma: NodeJS.Platform, entorno: NodeJS.ProcessEnv): string {
  if (plataforma === 'win32') return rutaExplorer(entorno);
  return plataforma === 'darwin' ? '/usr/bin/open' : '/usr/bin/xdg-open';
}

/** `\\\\10.0.0.5\\fotos` como `smb://10.0.0.5/fotos`, que es como lo abren Linux y macOS. */
export const aSmb = (unc: string): string =>
  `smb://${unc.replace(/^\\\\/, '').split('\\').map(encodeURIComponent).join('/')}`;

export function abrirRecursoEnExplorador(
  ruta: unknown,
  lanzar: LanzadorSinShell = lanzarSinShell,
  entorno: NodeJS.ProcessEnv = process.env,
  plataforma: NodeJS.Platform = process.platform,
): void {
  const unc = validarRutaRecursoRed(ruta);
  lanzar(abridor(plataforma, entorno), [plataforma === 'win32' ? unc : aSmb(unc)]);
}

/**
 * «Conectar con Windows» del panel de recursos de red (SMB, camino 3): abre el recurso UNC en el
 * Explorador (o Finder/gestor en Linux/Mac), sin shell y con la ruta como único argumento, para que
 * el SISTEMA pida las credenciales en su propio diálogo (la app nunca las ve). Acepta hostname o IP
 * y subcarpetas (a diferencia de «Mi red», que es solo IPv4 privada); la ruta se revalida aquí con
 * el mismo `partirUnc` del núcleo: ni rutas de dispositivo, ni «..», ni ADS.
 */
export function abrirRecursoSmbEnExplorador(
  ruta: unknown,
  lanzar: LanzadorSinShell = lanzarSinShell,
  entorno: NodeJS.ProcessEnv = process.env,
  plataforma: NodeJS.Platform = process.platform,
): void {
  const r = partirUnc(ruta);
  if (!r) throw new ErrorWolf('red.ruta_invalida', 'Ese recurso de red no vale.');
  const unc = unirUnc(r);
  lanzar(abridor(plataforma, entorno), [plataforma === 'win32' ? unc : aSmb(unc)]);
}

/**
 * Abre la dirección FTP de un sitio con `explorer.exe` (por ruta absoluta, sin shell y con la
 * dirección como único argumento). `shell.openExternal('ftp://…')` entrega la dirección al
 * navegador por omisión, que ya no admite FTP y se queda en blanco; el Explorador sí navega FTP.
 * La dirección se revalida aquí (usuario, IPv4 y puerto; nunca clave).
 */
export function abrirFtpEnExplorador(
  url: unknown,
  lanzar: LanzadorSinShell = lanzarSinShell,
  entorno: NodeJS.ProcessEnv = process.env,
  plataforma: NodeJS.Platform = process.platform,
): void {
  lanzar(abridor(plataforma, entorno), [urlFtpSegura(url)]);
}

/**
 * Abre «Variables de entorno» de Windows (`rundll32.exe sysdm.cpl,EditEnvironmentVariables`) por la
 * ruta absoluta de System32, sin shell y con un argumento fijo: no recibe nada de la ventana.
 */
export function abrirVariablesEntorno(
  lanzar: LanzadorSinShell = lanzarSinShell,
  entorno: NodeJS.ProcessEnv = process.env,
  plataforma: NodeJS.Platform = process.platform,
): void {
  // Linux y macOS no tienen esa ventana: allí el PATH se edita en la propia aplicación.
  if (plataforma !== 'win32') return;
  lanzar(win32.join(raizSistema(entorno), 'System32', 'rundll32.exe'), [
    'sysdm.cpl,EditEnvironmentVariables',
  ]);
}
