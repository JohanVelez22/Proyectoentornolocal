import { readFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OperacionesCli } from '../src/cli/ordenes';
import { LIMITE_CUERPO_MCP, ServidorCli, type ArchivoCli } from '../src/cli/servidor';
import { Rutas } from '../src/rutas';
import { carpetaTemporal } from './temporales';

/** Token del MCP de prueba: no debe salir en ninguna respuesta del servidor de órdenes. */
const TOKEN_MCP = 'token-mcp-de-prueba-0123456789abcdef0123456789';

const servidores: ServidorCli[] = [];
afterEach(async () => {
  for (const s of servidores.splice(0)) await s.detener();
});

interface Respuesta {
  estado: number;
  texto: string;
  tipo: string | undefined;
}

function pedir(
  puerto: number,
  o: {
    metodo?: string;
    ruta?: string;
    cabeceras?: Record<string, string | undefined>;
    cuerpo?: string;
  },
): Promise<Respuesta> {
  return new Promise((resolve, reject) => {
    const cab: Record<string, string> = {};
    for (const [k, v] of Object.entries(o.cabeceras ?? {})) if (v !== undefined) cab[k] = v;
    const req = http.request(
      {
        host: '127.0.0.1',
        port: puerto,
        method: o.metodo ?? 'POST',
        path: o.ruta ?? '/mcp',
        headers: cab,
      },
      (res) => {
        const partes: Buffer[] = [];
        res.on('data', (d: Buffer) => partes.push(d));
        res.on('end', () =>
          resolve({
            estado: res.statusCode ?? 0,
            texto: Buffer.concat(partes).toString('utf8'),
            tipo: res.headers['content-type'],
          }),
        );
      },
    );
    req.on('error', reject);
    req.end(o.cuerpo);
  });
}

async function montar(puenteMcp?: ServidorCliPuente) {
  const dir = await carpetaTemporal('pel-cli-mcp-');
  const rutas = new Rutas(path.join(dir, 'datos'));
  const s = new ServidorCli({
    rutas,
    operaciones: {} as OperacionesCli,
    restringir: async () => true,
    version: async () => ({ app: '1.2.3', idioma: 'es' }),
    ...(puenteMcp ? { puenteMcp } : {}),
  });
  servidores.push(s);
  await s.iniciar();
  const a = JSON.parse(await readFile(rutas.cliJson(), 'utf8')) as ArchivoCli;
  const cabeceras = {
    host: `127.0.0.1:${a.puerto}`,
    authorization: `Bearer ${a.token}`,
    'x-wolf-cli': '1',
    'content-type': 'application/json',
  };
  return {
    puerto: a.puerto,
    cabeceras,
    mcp: (cuerpo: string, extra: Record<string, string | undefined> = {}) =>
      pedir(a.puerto, { cabeceras: { ...cabeceras, ...extra }, cuerpo }),
  };
}

type ServidorCliPuente = (cuerpo: string) => Promise<{ estado: number; cuerpo: string } | null>;

const PING = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' });

describe('POST /mcp del servidor de órdenes (puente de wolf mcp)', () => {
  it('reenvía el cuerpo tal cual y devuelve el estado y el cuerpo del MCP', async () => {
    const puente = vi.fn<ServidorCliPuente>(async () => ({
      estado: 200,
      cuerpo: '{"jsonrpc":"2.0","id":1,"result":{}}',
    }));
    const m = await montar(puente);
    const r = await m.mcp(PING);
    expect(r.estado).toBe(200);
    expect(r.texto).toBe('{"jsonrpc":"2.0","id":1,"result":{}}');
    expect(r.tipo).toContain('application/json');
    expect(puente).toHaveBeenCalledWith(PING, expect.any(AbortSignal));
  });

  it('una notificación (202 sin cuerpo) pasa como 202 vacío', async () => {
    const m = await montar(async () => ({ estado: 202, cuerpo: '' }));
    const r = await m.mcp('{"jsonrpc":"2.0","method":"notifications/initialized"}');
    expect(r.estado).toBe(202);
    expect(r.texto).toBe('');
  });

  it('exige las mismas puertas que /orden: token, cabecera propia, Host y sin Origin', async () => {
    const puente = vi.fn<ServidorCliPuente>(async () => ({ estado: 200, cuerpo: '{}' }));
    const m = await montar(puente);
    expect((await m.mcp(PING, { authorization: undefined })).estado).toBe(401);
    expect((await m.mcp(PING, { authorization: 'Bearer ' + 'a'.repeat(43) })).estado).toBe(401);
    expect((await m.mcp(PING, { 'x-wolf-cli': undefined })).estado).toBe(403);
    expect((await m.mcp(PING, { host: 'localhost:80' })).estado).toBe(403);
    expect((await m.mcp(PING, { origin: 'http://evil.test' })).estado).toBe(403);
    expect((await m.mcp(PING, { 'sec-fetch-site': 'cross-site' })).estado).toBe(403);
    expect(puente).not.toHaveBeenCalled();
  });

  it('solo POST y solo application/json', async () => {
    const puente = vi.fn<ServidorCliPuente>(async () => ({ estado: 200, cuerpo: '{}' }));
    const m = await montar(puente);
    const get = await pedir(m.puerto, { metodo: 'GET', cabeceras: m.cabeceras });
    expect(get.estado).toBe(405);
    expect((await m.mcp(PING, { 'content-type': 'text/plain' })).estado).toBe(415);
    expect(puente).not.toHaveBeenCalled();
  });

  it('un cuerpo mayor que el límite da 413 sin llamar al MCP', async () => {
    const puente = vi.fn<ServidorCliPuente>(async () => ({ estado: 200, cuerpo: '{}' }));
    const m = await montar(puente);
    const r = await m.mcp('x'.repeat(LIMITE_CUERPO_MCP + 1));
    expect(r.estado).toBe(413);
    expect(puente).not.toHaveBeenCalled();
  });

  it('sin puente o con el MCP apagado responde 503 cli.mcp_apagado', async () => {
    const sin = await montar();
    const a = await sin.mcp(PING);
    expect(a.estado).toBe(503);
    expect(JSON.parse(a.texto)).toEqual({ ok: false, error: { codigo: 'cli.mcp_apagado' } });
    const apagado = await montar(async () => null);
    expect((await apagado.mcp(PING)).estado).toBe(503);
  });

  it('si el puente falla, 502 sin detalle (nunca el mensaje ni el token)', async () => {
    const m = await montar(async () => {
      throw new Error(`fetch falló con Bearer ${TOKEN_MCP}`);
    });
    const r = await m.mcp(PING);
    expect(r.estado).toBe(502);
    expect(r.texto).not.toContain(TOKEN_MCP);
    expect(JSON.parse(r.texto).error.codigo).toBe('cli.interno');
  });

  it('un estado raro del puente no llega tal cual: se acota a 200-599', async () => {
    const m = await montar(async () => ({ estado: 101, cuerpo: '{}' }));
    expect((await m.mcp(PING)).estado).toBe(502);
  });

  it('no más de 8 a la vez: la novena es 429', async () => {
    let soltar: () => void = () => undefined;
    const espera = new Promise<void>((r) => {
      soltar = r;
    });
    const m = await montar(async () => {
      await espera;
      return { estado: 200, cuerpo: '{}' };
    });
    const vuelo = Array.from({ length: 8 }, () => m.mcp(PING));
    await new Promise((r) => setTimeout(r, 150));
    const novena = await m.mcp(PING);
    expect(novena.estado).toBe(429);
    soltar();
    expect((await Promise.all(vuelo)).every((r) => r.estado === 200)).toBe(true);
  });
});
