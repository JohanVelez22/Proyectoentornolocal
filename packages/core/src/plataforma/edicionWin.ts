import { execFile } from 'node:child_process';
import { rutaSistema32 } from './raizSistema';

/**
 * Edición de Windows (F12, idea 33). Solo LEE `EditionID` de
 * `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion` con `reg.exe query` (ruta absoluta de
 * System32, sin administrador, sin PowerShell). No escribe nada ni toca claves de licencia.
 */
export type ClaseEdicion = 'home' | 'pro' | 'otra';

export interface EdicionWindows {
  /** Identificador crudo de Windows (`Core`, `CoreSingleLanguage`, `Professional`…). */
  id: string;
  /** `home`: Home (cualquier variante); `pro`: Pro, Enterprise o Education; `otra`: el resto. */
  clase: ClaseEdicion;
  /** «Windows 11 Home Single Language» (el registro dice «Windows 10» en Windows 11: se corrige). */
  producto?: string;
  /** Versión de las características («26H2», «24H2»…), si Windows la publica. */
  version?: string;
  /** «26300.1234»: compilación y revisión (UBR); sin revisión, solo la compilación. */
  compilacion?: string;
}

/** Primera compilación de Windows 11 (21H2). El registro sigue llamando «Windows 10» al producto. */
export const COMPILACION_WINDOWS_11 = 22000;

interface DatosVersion {
  producto: string | null;
  version: string | null;
  compilacion: number | null;
  revision: number | null;
}

/** Nombre del producto con el número de Windows corregido según la compilación. */
export function nombreProducto(producto: string, compilacion: number | null): string {
  const limpio = producto.trim();
  if (compilacion !== null && compilacion >= COMPILACION_WINDOWS_11) {
    return limpio.replace(/^Windows 10(?!\d)/i, 'Windows 11');
  }
  return limpio;
}

/** Valores de versión de `reg query` sobre la clave entera; lo que falte, null. */
export function interpretarVersion(salida: string): DatosVersion {
  const texto = (n: string): string | null =>
    new RegExp(String.raw`^\s*${n}\s+REG_SZ\s+(.{1,80}?)\s*$`, 'm').exec(salida)?.[1] ?? null;
  const cadenaNumerica = (n: string): number | null => {
    const m = new RegExp(String.raw`^\s*${n}\s+REG_SZ\s+(\d{1,9})\s*$`, 'm').exec(salida);
    return m ? Number(m[1]) : null;
  };
  const dword = (n: string): number | null => {
    const m = new RegExp(String.raw`^\s*${n}\s+REG_DWORD\s+0x([0-9a-fA-F]{1,8})\s*$`, 'm').exec(
      salida,
    );
    return m ? parseInt(m[1]!, 16) : null;
  };
  return {
    producto: texto('ProductName'),
    version: texto('DisplayVersion'),
    compilacion: cadenaNumerica('CurrentBuild') ?? cadenaNumerica('CurrentBuildNumber'),
    revision: dword('UBR'),
  };
}

/** Completa la edición con producto, versión y compilación (todo opcional). */
export function conVersion(edicion: EdicionWindows, salida: string): EdicionWindows {
  const d = interpretarVersion(salida);
  const res: EdicionWindows = { ...edicion };
  if (d.producto) res.producto = nombreProducto(d.producto, d.compilacion);
  if (d.version) res.version = d.version;
  if (d.compilacion !== null) {
    res.compilacion =
      d.revision !== null ? `${d.compilacion}.${d.revision}` : String(d.compilacion);
  }
  return res;
}

export const RUTA_REGISTRO_EDICION = String.raw`HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion`;

export function claseDeEdicion(id: string): ClaseEdicion {
  if (/^Core/i.test(id)) return 'home';
  if (/^(Professional|Enterprise|Education|IoTEnterprise|Server)/i.test(id)) return 'pro';
  return 'otra';
}

/** Salida de `reg query … /v EditionID` → edición, o null si no tiene la forma esperada. */
export function interpretarEdicion(salida: string): EdicionWindows | null {
  const m = /^\s*EditionID\s+REG_SZ\s+([A-Za-z0-9]{1,40})\s*$/m.exec(salida);
  return m ? { id: m[1]!, clase: claseDeEdicion(m[1]!) } : null;
}

export type EjecutarReg = (archivo: string, args: string[]) => Promise<string>;

const ejecutarReal: EjecutarReg = (archivo, args) =>
  new Promise((resolver, rechazar) => {
    execFile(
      archivo,
      args,
      { windowsHide: true, timeout: 8000, maxBuffer: 512 * 1024, encoding: 'utf8' },
      (e, salida) => (e ? rechazar(e) : resolver(salida)),
    );
  });

/** La edición de este Windows, o null si no se pudo leer (quien llama no afirma nada). */
export async function leerEdicionWindows(
  entorno: NodeJS.ProcessEnv = process.env,
  ejecutar: EjecutarReg = ejecutarReal,
): Promise<EdicionWindows | null> {
  try {
    // Una sola consulta de la clave entera (solo lectura): edición, producto, versión y compilación.
    const salida = await ejecutar(rutaSistema32(entorno, 'reg.exe'), [
      'query',
      RUTA_REGISTRO_EDICION,
    ]);
    const edicion = interpretarEdicion(salida);
    return edicion ? conVersion(edicion, salida) : null;
  } catch {
    return null;
  }
}
