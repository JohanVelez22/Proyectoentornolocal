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
      { windowsHide: true, timeout: 8000, maxBuffer: 16 * 1024, encoding: 'utf8' },
      (e, salida) => (e ? rechazar(e) : resolver(salida)),
    );
  });

/** La edición de este Windows, o null si no se pudo leer (quien llama no afirma nada). */
export async function leerEdicionWindows(
  entorno: NodeJS.ProcessEnv = process.env,
  ejecutar: EjecutarReg = ejecutarReal,
): Promise<EdicionWindows | null> {
  try {
    return interpretarEdicion(
      await ejecutar(rutaSistema32(entorno, 'reg.exe'), [
        'query',
        RUTA_REGISTRO_EDICION,
        '/v',
        'EditionID',
      ]),
    );
  } catch {
    return null;
  }
}
