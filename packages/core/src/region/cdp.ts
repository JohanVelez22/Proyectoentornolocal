import type { Readable, Writable } from 'node:stream';
import { StringDecoder } from 'node:string_decoder';
import { ErrorWolf } from '../errores';

/**
 * Mínimo del protocolo DevTools (CDP) para la simulación de región (F11). Va por TUBERÍAS
 * (`--remote-debugging-pipe`): el navegador lee en su descriptor 3 y escribe en el 4, con un
 * mensaje JSON por cada `\0`. No hay puerto TCP ni archivo `DevToolsActivePort`: nadie más del
 * equipo puede conectarse. El canal se inyecta para probarlo sin navegador.
 */
export interface CanalCdp {
  enviar(texto: string): void;
  /** Registra quién recibe cada mensaje de texto. */
  alRecibir(f: (texto: string) => void): void;
  /** Avisa una sola vez al cerrarse; con `error` si se cerró por una causa (p. ej. búfer excesivo). */
  alCerrar(f: (error?: ErrorWolf) => void): void;
  cerrar(): void;
}

/** Terminador de cada mensaje (un NUL; en el código siempre como escape, nunca literal). */
const FIN = '\0';
/** Tope de lo que se acumula sin ver un terminador (16 MiB): pasado esto se cierra el canal. */
export const MAX_PENDIENTE_CDP = 16 * 1024 * 1024;

/**
 * Canal sobre las dos tuberías del navegador: `escritura` es el descriptor 3 (lo que le mandamos)
 * y `lectura` el 4 (lo que contesta). Junta los mensajes partidos entre trozos (también en mitad
 * de un carácter UTF-8), separa los que llegan unidos y avisa una sola vez al cerrarse.
 */
export function canalDesdeTuberias(escritura: Writable, lectura: Readable): CanalCdp {
  let recibe: (t: string) => void = () => undefined;
  let cierra: (e?: ErrorWolf) => void = () => undefined;
  let avisado = false;
  let pendiente = '';
  const decodificador = new StringDecoder('utf8');
  const avisar = (error?: ErrorWolf): void => {
    if (avisado) return;
    avisado = true;
    cierra(error);
  };
  lectura.on('data', (trozo: Buffer | string) => {
    if (avisado) return;
    const texto = typeof trozo === 'string' ? trozo : decodificador.write(trozo);
    // Solo se busca el terminador en el trozo NUEVO (no en todo lo acumulado): coste lineal.
    let inicio = 0;
    let i: number;
    while ((i = texto.indexOf(FIN, inicio)) >= 0) {
      const mensaje = pendiente + texto.slice(inicio, i);
      pendiente = '';
      inicio = i + 1;
      if (mensaje !== '') recibe(mensaje);
    }
    pendiente += texto.slice(inicio);
    if (pendiente.length > MAX_PENDIENTE_CDP) {
      pendiente = '';
      avisar(
        new ErrorWolf(
          'region.respuesta_excesiva',
          'El navegador devolvió una respuesta demasiado grande y se cerró la sesión.',
        ),
      );
      escritura.destroy();
      lectura.destroy();
    }
  });
  lectura.on('end', () => avisar());
  lectura.on('close', () => avisar());
  lectura.on('error', () => avisar());
  escritura.on('error', () => avisar());
  escritura.on('close', () => avisar());
  return {
    enviar: (t) => {
      if (escritura.destroyed || !escritura.writable) return;
      escritura.write(t + FIN);
    },
    alRecibir: (f) => (recibe = f),
    alCerrar: (f) => (cierra = f),
    cerrar: () => {
      escritura.destroy();
      lectura.destroy();
    },
  };
}

export interface ClienteCdp {
  /** `plazoPropioMs` sustituye al plazo por mensaje (p. ej. el de arranque de la primera respuesta). */
  enviar(
    metodo: string,
    params?: object,
    sessionId?: string,
    plazoPropioMs?: number,
  ): Promise<Record<string, unknown>>;
  alEvento(f: (metodo: string, params: Record<string, unknown>, sessionId?: string) => void): void;
  cerrar(): void;
}

/** Peticiones con respuesta por `id`, con plazo; los eventos van a `alEvento`. */
export function clienteCdp(canal: CanalCdp, plazoMs = 5000): ClienteCdp {
  let n = 0;
  const pendientes = new Map<
    number,
    { ok: (r: Record<string, unknown>) => void; mal: (e: Error) => void }
  >();
  let evento: (m: string, p: Record<string, unknown>, s?: string) => void = () => undefined;
  canal.alRecibir((texto) => {
    let m: {
      id?: number;
      result?: Record<string, unknown>;
      error?: { message?: string };
      method?: string;
      params?: Record<string, unknown>;
      sessionId?: string;
    };
    try {
      m = JSON.parse(texto);
    } catch {
      return;
    }
    if (typeof m.id === 'number') {
      const p = pendientes.get(m.id);
      pendientes.delete(m.id);
      if (m.error) p?.mal(new Error(m.error.message ?? 'error de CDP'));
      else p?.ok(m.result ?? {});
    } else if (typeof m.method === 'string') evento(m.method, m.params ?? {}, m.sessionId);
  });
  let cerrado: Error | null = null;
  canal.alCerrar((e) => {
    cerrado = e ?? new Error('CDP cerrado');
    for (const p of pendientes.values()) p.mal(cerrado);
    pendientes.clear();
  });
  return {
    enviar: (metodo, params = {}, sessionId, plazoPropioMs) =>
      new Promise((ok, mal) => {
        if (cerrado) {
          mal(cerrado);
          return;
        }
        const id = ++n;
        const t = setTimeout(() => {
          pendientes.delete(id);
          mal(new Error(`CDP: sin respuesta a ${metodo}`));
        }, plazoPropioMs ?? plazoMs);
        pendientes.set(id, {
          ok: (r) => (clearTimeout(t), ok(r)),
          mal: (e) => (clearTimeout(t), mal(e)),
        });
        canal.enviar(JSON.stringify({ id, method: metodo, params, sessionId }));
      }),
    alEvento: (f) => (evento = f),
    cerrar: () => canal.cerrar(),
  };
}
