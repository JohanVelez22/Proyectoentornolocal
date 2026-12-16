import { execFile } from 'node:child_process';
import { rutaSistema32 } from './raizSistema';

/**
 * Protección del sistema (puntos de restauración). Se LEE sin administrador y sin PowerShell con
 * `reg.exe query` (ruta absoluta de System32): `RPSessionInterval` de la clave `SystemRestore`
 * (0 = apagada) y la directiva `DisableSR` (1 = apagada por directiva). Así la interfaz puede
 * decir «está apagada» ANTES de pedir un permiso de administrador.
 */
export type EstadoProteccion = 'activa' | 'apagada' | 'desconocida';

export interface ProteccionSistema {
  estado: EstadoProteccion;
  /** Apagada por una directiva del equipo (no se puede activar desde la ventana de Windows). */
  porDirectiva: boolean;
}

export const RUTA_REGISTRO_RESTAURACION = String.raw`HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SystemRestore`;
export const RUTA_REGISTRO_POLITICA_RESTAURACION = String.raw`HKLM\SOFTWARE\Policies\Microsoft\Windows NT\SystemRestore`;

const dword = (salida: string, nombre: string): number | null => {
  const m = new RegExp(String.raw`^\s*${nombre}\s+REG_DWORD\s+0x([0-9a-fA-F]{1,8})\s*$`, 'm').exec(
    salida,
  );
  return m ? parseInt(m[1]!, 16) : null;
};

/** Combina las dos lecturas (null = no se pudo leer o el valor no existe). */
export function interpretarProteccion(
  salidaRestauracion: string | null,
  salidaPolitica: string | null,
): ProteccionSistema {
  const directiva = salidaPolitica === null ? null : dword(salidaPolitica, 'DisableSR');
  if (directiva === 1) return { estado: 'apagada', porDirectiva: true };
  const intervalo =
    salidaRestauracion === null ? null : dword(salidaRestauracion, 'RPSessionInterval');
  if (intervalo === null) return { estado: 'desconocida', porDirectiva: false };
  return { estado: intervalo === 0 ? 'apagada' : 'activa', porDirectiva: false };
}

export type EjecutarRegProteccion = (archivo: string, args: string[]) => Promise<string>;

const ejecutarReal: EjecutarRegProteccion = (archivo, args) =>
  new Promise((resolver, rechazar) => {
    execFile(
      archivo,
      args,
      { windowsHide: true, timeout: 8000, maxBuffer: 64 * 1024, encoding: 'utf8' },
      (e, salida) => (e ? rechazar(e) : resolver(salida)),
    );
  });

/** Estado de la Protección del sistema; `desconocida` si no se pudo leer (no se afirma nada). */
export async function leerProteccionSistema(
  entorno: NodeJS.ProcessEnv = process.env,
  ejecutar: EjecutarRegProteccion = ejecutarReal,
): Promise<ProteccionSistema> {
  const reg = rutaSistema32(entorno, 'reg.exe');
  const leer = async (clave: string, valor: string): Promise<string | null> => {
    try {
      return await ejecutar(reg, ['query', clave, '/v', valor]);
    } catch {
      return null;
    }
  };
  const [restauracion, politica] = await Promise.all([
    leer(RUTA_REGISTRO_RESTAURACION, 'RPSessionInterval'),
    leer(RUTA_REGISTRO_POLITICA_RESTAURACION, 'DisableSR'),
  ]);
  return interpretarProteccion(restauracion, politica);
}

/** Ruta absoluta del programa «Propiedades del sistema › Protección del sistema». */
export function rutaProteccionSistema(entorno: NodeJS.ProcessEnv = process.env): string {
  return rutaSistema32(entorno, 'SystemPropertiesProtection.exe');
}
