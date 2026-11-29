/**
 * Mínimo del protocolo DevTools (CDP) para la simulación de región (F11). Son mensajes JSON sobre
 * un WebSocket: se usa el `WebSocket` global (Node 22+ y Electron), sin librerías nuevas. El
 * canal se inyecta para probarlo sin navegador. NUNCA se conecta a otra cosa que 127.0.0.1.
 */
export interface CanalCdp {
  enviar(texto: string): void;
  /** Registra quién recibe cada mensaje de texto. */
  alRecibir(f: (texto: string) => void): void;
  alCerrar(f: () => void): void;
  cerrar(): void;
}

export type ConectarCdp = (url: string) => Promise<CanalCdp>;

/** Solo `ws://127.0.0.1:<puerto>/devtools/browser/<id>` (nada de otros equipos ni de `localhost`). */
export function urlCdpValida(url: string): boolean {
  return /^ws:\/\/127\.0\.0\.1:\d{1,5}\/devtools\/browser\/[A-Za-z0-9-]{8,64}$/.test(url);
}

/** Lee `DevToolsActivePort` (puerto y ruta del socket) del perfil temporal. null si es ilegible. */
export function leerPuertoCdp(contenido: string): string | null {
  const [puerto, ruta] = contenido.split(/\r?\n/);
  if (!puerto || !ruta || !/^\d{1,5}$/.test(puerto)) return null;
  const url = `ws://127.0.0.1:${puerto}${ruta}`;
  return urlCdpValida(url) ? url : null;
}

/** Conecta con el `WebSocket` global (solo si la URL pasa `urlCdpValida`). */
export const conectarCdpReal: ConectarCdp = (url) =>
  new Promise((resolver, rechazar) => {
    if (!urlCdpValida(url)) {
      rechazar(new Error('URL de CDP no válida'));
      return;
    }
    const ws = new WebSocket(url);
    let recibe: (t: string) => void = () => undefined;
    let cierra: () => void = () => undefined;
    ws.addEventListener('message', (e) => {
      if (typeof e.data === 'string') recibe(e.data);
    });
    ws.addEventListener('close', () => cierra());
    ws.addEventListener('error', () => rechazar(new Error('CDP no respondió')));
    ws.addEventListener('open', () =>
      resolver({
        enviar: (t) => ws.send(t),
        alRecibir: (f) => (recibe = f),
        alCerrar: (f) => (cierra = f),
        cerrar: () => ws.close(),
      }),
    );
  });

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
