import { spawn } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { matarArbol } from '../plataforma/lanzar';

/** Plazo de la extracción: el MSI de LibreOffice pesa unos 370 MB y se abre a más de 1 GB. */
const PLAZO_MSI_MS = 20 * 60 * 1000;

/** Quien ejecuta `msiexec` (en pruebas, un doble que no toca el sistema). */
export type EjecutarMsiexec = (
  ejecutable: string,
  args: string[],
  o: { plazoMs: number; senal?: AbortSignal },
) => Promise<{ codigo: number | null; vencio: boolean }>;

export const ejecutarMsiexec: EjecutarMsiexec = (ejecutable, args, o) =>
  new Promise((resolve, reject) => {
    // `windowsVerbatimArguments`: msiexec lee `TARGETDIR="ruta con espacios"` con SUS comillas; el
    // escape habitual de Node las rompería. Las rutas ya se validaron (`rutaSegura`).
    const hijo = spawn(ejecutable, args, {
      windowsHide: true,
      windowsVerbatimArguments: true,
      stdio: 'ignore',
    });
    let vencio = false;
    let salio = false;
    const matar = (): void => matarArbol(hijo, { salio });
    const reloj = setTimeout(() => {
      vencio = true;
      matar();
    }, o.plazoMs);
    const alAbortar = (): void => {
      vencio = true;
      matar();
    };
    o.senal?.addEventListener('abort', alAbortar, { once: true });
    hijo.once('error', (e) => {
      clearTimeout(reloj);
      o.senal?.removeEventListener('abort', alAbortar);
      reject(e);
    });
    hijo.once('close', (codigo) => {
      salio = true;
      clearTimeout(reloj);
      o.senal?.removeEventListener('abort', alAbortar);
      resolve({ codigo, vencio });
    });
  });

/** Ruta sin comillas, controles ni caracteres que `msiexec` interprete (la lleva entre comillas). */
const rutaSegura = (r: string, absoluta: (r: string) => boolean): boolean =>
  // eslint-disable-next-line no-control-regex -- justamente se rechazan los caracteres de control.
  absoluta(r) && !/["\u0000-\u001f%^&|<>]/.test(r);

/**
 * Extrae un `.msi` SIN instalarlo (`msiexec /a`, instalación administrativa: solo copia sus
 * archivos a `destino`, no toca el registro ni los programas instalados y no pide administrador).
 * El ejecutable es el `msiexec.exe` de System32 por ruta absoluta, con argumentos fijos; el MSI y
 * la carpeta salen del propio instalador (su carpeta temporal), nunca de la interfaz.
 */
export async function extraerMsi(
  msiexec: string,
  archivo: string,
  destino: string,
  o: {
    ejecutar?: EjecutarMsiexec;
    senal?: AbortSignal;
    plazoMs?: number;
    /** ¿Es una ruta absoluta? Por omisión `path.isAbsolute` (solo las pruebas en POSIX lo cambian). */
    esAbsoluta?: (r: string) => boolean;
  } = {},
): Promise<void> {
  const abs = o.esAbsoluta ?? path.isAbsolute;
  if (!rutaSegura(archivo, abs) || !rutaSegura(destino, abs) || !rutaSegura(msiexec, abs)) {
    throw new ErrorWolf('catalogo.paquete_invalido', 'La ruta del paquete .msi no es segura.');
  }
  let r;
  try {
    r = await (o.ejecutar ?? ejecutarMsiexec)(
      msiexec,
      ['/a', `"${archivo}"`, '/qn', `TARGETDIR="${destino}"`],
      { plazoMs: o.plazoMs ?? PLAZO_MSI_MS, ...(o.senal ? { senal: o.senal } : {}) },
    );
  } catch {
    throw new ErrorWolf('catalogo.extraccion_fallo', 'No se pudo extraer el paquete .msi.');
  }
  if (r.vencio) {
    throw new ErrorWolf(
      'catalogo.extraccion_fallo',
      'La extracción del paquete .msi tardó demasiado.',
    );
  }
  if (r.codigo !== 0) {
    throw new ErrorWolf(
      'catalogo.extraccion_fallo',
      `No se pudo extraer el paquete .msi (código ${String(r.codigo)}).`,
    );
  }
}

/**
 * Carpeta (dentro de `raiz`, hasta 6 niveles) que contiene `relativo` (p. ej. `program/soffice.exe`):
 * la imagen administrativa de un MSI trae la estructura del instalador (`PFiles\LibreOffice\…`) y
 * esa raíz es lo que se guarda. null si no está.
 */
export async function localizarRaiz(raiz: string, relativo: string): Promise<string | null> {
  const partes = relativo.split('/');
  const buscar = async (dir: string, nivel: number): Promise<string | null> => {
    let entradas;
    try {
      entradas = await readdir(dir, { withFileTypes: true });
    } catch {
      return null;
    }
    const nombres = new Set(entradas.map((e) => e.name.toLowerCase()));
    if (nombres.has(partes[0]!.toLowerCase())) {
      // ¿Está el archivo completo bajo esta carpeta?
      let actual = dir;
      let ok = true;
      for (const p of partes) {
        const hijos = await readdir(actual, { withFileTypes: true }).catch(() => []);
        const e = hijos.find((x) => x.name.toLowerCase() === p.toLowerCase());
        if (!e) {
          ok = false;
          break;
        }
        actual = path.join(actual, e.name);
      }
      if (ok) return dir;
    }
    if (nivel >= 6) return null;
    for (const e of entradas) {
      // Sin enlaces ni uniones: no se sale de la carpeta extraída.
      if (!e.isDirectory() || e.isSymbolicLink()) continue;
      const r = await buscar(path.join(dir, e.name), nivel + 1);
      if (r) return r;
    }
    return null;
  };
  return buscar(raiz, 0);
}
