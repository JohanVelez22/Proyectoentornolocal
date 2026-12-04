import path from 'node:path';
import { raizSistema } from './raizSistema';

/**
 * «Características de Windows» (`OptionalFeatures.exe`). Ese programa lleva en su manifiesto
 * «requireAdministrator»: lanzarlo directamente con `spawn` (CreateProcess) falla siempre con
 * EACCES / error 740 si quien lo lanza no está elevado, que es lo normal. Por eso se abre como lo
 * haría el Explorador (ShellExecute, con `explorer.exe`): Windows muestra su propio aviso de
 * permisos y la ventana se abre. Nada se activa desde aquí.
 *
 * Todo por ruta absoluta de la carpeta nativa de Windows (con `Sysnative` si este proceso es de
 * 32 bits en un Windows de 64, para no caer en SysWOW64) y con un respaldo que no pide permisos para
 * abrirse: la página «Características opcionales» de Configuración y, si tampoco, el Panel de
 * control («Programas y características», con su enlace a las características de Windows).
 */

export interface OrdenCaracteristicas {
  /** Qué se intenta, en orden. */
  via: 'exe' | 'ajustes' | 'panel';
  cmd: string;
  args: string[];
}

/** La carpeta de sistema NATIVA: `System32`, o `Sysnative` desde un proceso de 32 bits en un Windows de 64. */
export function carpetaNativa(entorno: NodeJS.ProcessEnv, arquitectura: string): string {
  const raiz = raizSistema(entorno);
  const treintaYDos = arquitectura === 'ia32' && Boolean(entorno['PROCESSOR_ARCHITEW6432']);
  return path.win32.join(raiz, treintaYDos ? 'Sysnative' : 'System32');
}

/**
 * Las órdenes a probar, de la mejor a la última. La del programa clásico solo si el archivo está
 * (se comprueba con `existe`, que ignora mayúsculas en Windows: el archivo se llama
 * `OptionalFeatures.exe`).
 */
export function ordenesCaracteristicas(
  entorno: NodeJS.ProcessEnv,
  arquitectura: string,
  existe: (ruta: string) => boolean,
): OrdenCaracteristicas[] {
  const nativa = carpetaNativa(entorno, arquitectura);
  const explorador = path.win32.join(raizSistema(entorno), 'explorer.exe');
  const programa = path.win32.join(nativa, 'OptionalFeatures.exe');
  const ordenes: OrdenCaracteristicas[] = [];
  if (existe(programa)) ordenes.push({ via: 'exe', cmd: explorador, args: [programa] });
  ordenes.push({ via: 'ajustes', cmd: explorador, args: ['ms-settings:optionalfeatures'] });
  const control = path.win32.join(nativa, 'control.exe');
  if (existe(control)) ordenes.push({ via: 'panel', cmd: control, args: ['appwiz.cpl'] });
  return ordenes;
}
