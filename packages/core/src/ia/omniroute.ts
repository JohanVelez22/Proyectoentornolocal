import { readFile } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';

/**
 * Detección de OmniRoute (G1b): una pasarela local compatible con OpenAI (paquete `omniroute` de
 * npm, licencia MIT, github.com/cheaper-inference/OmniRoute). SOLO LEE: mira si el paquete está
 * en el npm global del usuario (su `package.json`) y si algo escucha en `127.0.0.1:20128`, el
 * puerto que documenta su README (`http://localhost:20128/v1`). Nunca lo arranca, lo instala ni
 * lo configura, ni habla con él: solo abre y cierra una conexión TCP al bucle local.
 */

export const PAQUETE_OMNIROUTE = 'omniroute';
/** Puerto por defecto que documenta su README. */
export const PUERTO_OMNIROUTE = 20128;
/** URL base que se ofrece como proveedor (127.0.0.1 equivale al `localhost` de su documentación). */
export const URL_BASE_OMNIROUTE = `http://127.0.0.1:${PUERTO_OMNIROUTE}/v1`;
export const DOCUMENTACION_OMNIROUTE = 'https://github.com/cheaper-inference/OmniRoute';
/** Cuánto se espera a que el puerto conteste antes de darlo por cerrado. */
export const PLAZO_SONDEO_MS = 800;

export interface EstadoOmniRoute {
  /** El paquete `omniroute` está instalado de forma global en npm. */
  instalado: boolean;
  /** Su versión (del `package.json`); null si no se leyó. */
  version: string | null;
  /** Algo acepta conexiones en 127.0.0.1:20128 (no se comprueba que sea OmniRoute). */
  escuchando: boolean;
  puerto: number;
  urlBase: string;
}

export interface DepsOmniRoute {
  /** Prefijos de `npm install -g` del usuario. */
  carpetasNpmGlobal: () => string[];
  /** Lee un archivo de texto (para pruebas). */
  leer?: (ruta: string) => Promise<string>;
  /** ¿Acepta conexiones el puerto del bucle local? (para pruebas). */
  sondear?: (puerto: number) => Promise<boolean>;
}

/** Conexión TCP a 127.0.0.1 que se abre y se cierra de inmediato; no envía ni lee nada. */
export function sondearPuertoLocal(puerto: number, plazoMs = PLAZO_SONDEO_MS): Promise<boolean> {
  return new Promise((resolver) => {
    const s = net.createConnection({ host: '127.0.0.1', port: puerto });
    let hecho = false;
    const fin = (r: boolean): void => {
      if (hecho) return;
      hecho = true;
      s.destroy();
      resolver(r);
    };
    s.setTimeout(plazoMs, () => fin(false));
    s.once('connect', () => fin(true));
    s.once('error', () => fin(false));
  });
}

async function leerPaquete(
  prefijo: string,
  leer: (ruta: string) => Promise<string>,
): Promise<{ version: string | null } | null> {
  for (const dir of [
    path.join(prefijo, 'node_modules', PAQUETE_OMNIROUTE),
    path.join(prefijo, 'lib', 'node_modules', PAQUETE_OMNIROUTE),
  ]) {
    try {
      const pj = JSON.parse(await leer(path.join(dir, 'package.json'))) as Record<string, unknown>;
      if (pj['name'] !== PAQUETE_OMNIROUTE) continue;
      return { version: typeof pj['version'] === 'string' ? pj['version'] : null };
    } catch {
      // No está en ese prefijo.
    }
  }
  return null;
}

export async function detectarOmniRoute(d: DepsOmniRoute): Promise<EstadoOmniRoute> {
  const leer = d.leer ?? ((ruta: string) => readFile(ruta, 'utf8'));
  const sondear = d.sondear ?? sondearPuertoLocal;
  let paquete: { version: string | null } | null = null;
  for (const p of d.carpetasNpmGlobal()) {
    paquete = await leerPaquete(p, leer);
    if (paquete) break;
  }
  let escuchando = false;
  try {
    escuchando = await sondear(PUERTO_OMNIROUTE);
  } catch {
    escuchando = false;
  }
  return {
    instalado: paquete !== null,
    version: paquete?.version ?? null,
    escuchando,
    puerto: PUERTO_OMNIROUTE,
    urlBase: URL_BASE_OMNIROUTE,
  };
}
