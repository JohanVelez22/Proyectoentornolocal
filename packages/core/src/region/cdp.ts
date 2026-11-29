import type { Readable, Writable } from 'node:stream';
import { StringDecoder } from 'node:string_decoder';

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
  alCerrar(f: () => void): void;
  cerrar(): void;
}

/** Terminador de cada mensaje (un NUL; en el código siempre como escape, nunca literal). */
const FIN = '\0';

/**
 * Canal sobre las dos tuberías del navegador: `escritura` es el descriptor 3 (lo que le mandamos)
 * y `lectura` el 4 (lo que contesta). Junta los mensajes partidos entre trozos (también en mitad
 * de un carácter UTF-8), separa los que llegan unidos y avisa una sola vez al cerrarse.
 */
export function canalDesdeTuberias(escritura: Writable, lectura: Readable): CanalCdp {
  let recibe: (t: string) => void = () => undefined;
  let cierra: () => void = () => undefined;
  let avisado = false;
  let pendiente = '';
  const decodificador = new StringDecoder('utf8');
  const avisar = (): void => {
    if (avisado) return;
    avisado = true;
    cierra();
  };
  lectura.on('data', (trozo: Buffer | string) => {
    pendiente += typeof trozo === 'string' ? trozo : decodificador.write(trozo);
    let i: number;
    while ((i = pendiente.indexOf(FIN)) >= 0) {
      const mensaje = pendiente.slice(0, i);
      pendiente = pendiente.slice(i + 1);
      if (mensaje !== '') recibe(mensaje);
    }
  });
  lectura.on('end', avisar);
  lectura.on('close', avisar);
  lectura.on('error', avisar);
  escritura.on('error', avisar);
  escritura.on('close', avisar);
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
  enviar(metodo: string, params?: object, sessionId?: string): Promise<Record<string, unknown>>;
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
  canal.alCerrar(() => {
    for (const p of pendientes.values()) p.mal(new Error('CDP cerrado'));
    pendientes.clear();
  });
  return {
    enviar: (metodo, params = {}, sessionId) =>
      new Promise((ok, mal) => {
        const id = ++n;
        const t = setTimeout(() => {
          pendientes.delete(id);
          mal(new Error(`CDP: sin respuesta a ${metodo}`));
        }, plazoMs);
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
