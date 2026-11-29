import { mkdir, writeFile } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Nucleo, TOPE_RESPUESTA_MCP } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { ConfigSchema } from '../src/tipos';
import { carpetaTemporal } from './temporales';

let nucleo: Nucleo | null = null;
afterEach(async () => {
  vi.unstubAllGlobals();
  await nucleo?.cerrar({ detenerServicios: false }).catch(() => undefined);
  nucleo = null;
});

/** Un puerto libre alto: nunca el 7790 de una app real abierta en el equipo. */
function puertoLibre(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const p = (s.address() as net.AddressInfo).port;
      s.close(() => resolve(p));
    });
  });
}

async function crear(): Promise<Nucleo> {
  const dir = await carpetaTemporal('pel-cli-mcp-nucleo-');
  const base = path.join(dir, 'datos');
  await mkdir(base, { recursive: true });
  const cfg = ConfigSchema.parse({ mcp: { activo: false, puerto: await puertoLibre() } });
  await writeFile(path.join(base, 'config.json'), JSON.stringify(cfg, null, 2));
  nucleo = await Nucleo.crear({
    barrerHuerfanos: false,
    base,
    plataforma: new PlataformaFalsa({ carpetaDatos: dir, carpetaInicio: dir }),
    sonda: async () => false,
    fetch: (async () => new Response('{}')) as typeof fetch,
    retrasoNovedadesMs: 60_000,
  });
  return nucleo;
}

const INICIAR = JSON.stringify({
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'prueba', version: '0' },
  },
});

describe('Nucleo: puente del MCP para wolf mcp', () => {
  it('con el MCP apagado no reenvía nada (null)', async () => {
    const n = await crear();
    expect(await n.reenviarMcp(INICIAR)).toBeNull();
  });

  it('con el MCP encendido reenvía el mensaje con el token puesto por el núcleo', async () => {
    const n = await crear();
    await n.iniciarMcp();
    const r = await n.reenviarMcp(INICIAR);
    expect(r?.estado).toBe(200);
    const cuerpo = JSON.parse(r!.cuerpo) as { result?: { serverInfo?: unknown } };
    expect(cuerpo.result?.serverInfo).toBeTruthy();
    // El token jamás vuelve en la respuesta.
    expect(r!.cuerpo).not.toContain(await n.tokenMcp());
  });

  it('una respuesta del MCP que pasa del tope se corta con un error (el servidor de órdenes da 502)', async () => {
    const n = await crear();
    await n.iniciarMcp();
    const trozo = new Uint8Array(1024 * 1024).fill(97);
    let enviados = 0;
    const cuerpo = new ReadableStream<Uint8Array>({
      pull(c) {
        enviados++;
        c.enqueue(trozo);
        if (enviados > TOPE_RESPUESTA_MCP / trozo.length + 5) c.close();
      },
    });
    vi.stubGlobal('fetch', async () => new Response(cuerpo, { status: 200 }));
    await expect(n.reenviarMcp(INICIAR)).rejects.toThrow(/tope|demasiado/i);
    // Dejó de leer poco después del tope: no se bajó todo.
    expect(enviados).toBeLessThan(TOPE_RESPUESTA_MCP / trozo.length + 3);
  });

  it('un content-length que ya pasa del tope se rechaza sin leer el cuerpo', async () => {
    const n = await crear();
    await n.iniciarMcp();
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response('{}', {
          status: 200,
          headers: { 'content-length': String(TOPE_RESPUESTA_MCP + 1) },
        }),
    );
    await expect(n.reenviarMcp(INICIAR)).rejects.toThrow(/tope|demasiado/i);
  });

  it('el tope es de 16 MiB', () => {
    expect(TOPE_RESPUESTA_MCP).toBe(16 * 1024 * 1024);
  });
});
