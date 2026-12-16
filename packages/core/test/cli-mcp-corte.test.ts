import { mkdir, readFile, writeFile } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OperacionesCli } from '../src/cli/ordenes';
import { ServidorCli, type ArchivoCli } from '../src/cli/servidor';
import type { CierreConfirmacion, SolicitudConfirmacion } from '../src/mcp/servidor';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { Rutas } from '../src/rutas';
import { ConfigSchema } from '../src/tipos';
import { carpetaTemporal } from './temporales';

/**
 * Un asistente que se desconecta (o cancela) a mitad de una confirmación: por el puente `wolf mcp`
 * el corte tiene que llegar hasta el servidor MCP, que cancela la confirmación. Sin eso el diálogo
 * seguía abierto y, aprobado, la acción se ejecutaba para un cliente que ya no estaba.
 */
const servidores: ServidorCli[] = [];
let nucleo: Nucleo | null = null;
afterEach(async () => {
  for (const s of servidores.splice(0)) await s.detener();
  await nucleo?.cerrar({ detenerServicios: false }).catch(() => undefined);
  nucleo = null;
});

type Puente = (
  cuerpo: string,
  senal?: AbortSignal,
) => Promise<{ estado: number; cuerpo: string } | null>;

async function montarCli(puenteMcp: Puente) {
  const dir = await carpetaTemporal('pel-cli-corte-');
  const rutas = new Rutas(path.join(dir, 'datos'));
  const s = new ServidorCli({
    rutas,
    operaciones: {} as OperacionesCli,
    restringir: async () => true,
    version: async () => ({ app: '1.2.3', idioma: 'es' }),
    puenteMcp,
  });
  servidores.push(s);
  await s.iniciar();
  const a = JSON.parse(await readFile(rutas.cliJson(), 'utf8')) as ArchivoCli;
  const abrir = (cuerpo: string): http.ClientRequest => {
    const req = http.request({
      host: '127.0.0.1',
      port: a.puerto,
      method: 'POST',
      path: '/mcp',
      headers: {
        host: `127.0.0.1:${a.puerto}`,
        authorization: `Bearer ${a.token}`,
        'x-wolf-cli': '1',
        'content-type': 'application/json',
      },
    });
    req.on('error', () => undefined);
    req.end(cuerpo);
    return req;
  };
  const pedir = (cuerpo: string): Promise<number> =>
    new Promise((resolve, reject) => {
      const req = abrir(cuerpo);
      req.on('response', (res) => {
        res.resume();
        res.on('end', () => resolve(res.statusCode ?? 0));
      });
      req.on('error', reject);
    });
  return { abrir, pedir };
}

const PING = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' });

describe('servidor de órdenes: el cliente de `wolf mcp` corta a mitad de una llamada', () => {
  it('el puente recibe una señal que se aborta cuando el cliente se va', async () => {
    const senales: AbortSignal[] = [];
    const m = await montarCli(
      (_c, senal) =>
        new Promise((_resolve, reject) => {
          if (!senal) return;
          senales.push(senal);
          senal.addEventListener('abort', () => reject(new Error('cortado')), { once: true });
        }),
    );
    const req = m.abrir(PING);
    await vi.waitFor(() => expect(senales).toHaveLength(1));
    expect(senales[0]!.aborted).toBe(false);
    req.destroy();
    await vi.waitFor(() => expect(senales[0]!.aborted).toBe(true));
  });

  it('una llamada que termina bien no aborta nada', async () => {
    let vista: AbortSignal | undefined;
    const m = await montarCli(async (_c, senal) => {
      vista = senal;
      return { estado: 200, cuerpo: '{}' };
    });
    expect(await m.pedir(PING)).toBe(200);
    await new Promise((r) => setTimeout(r, 50));
    expect(vista).toBeInstanceOf(AbortSignal);
    expect(vista!.aborted).toBe(false);
  });

  it('las llamadas cortadas sueltan su lugar: no agotan el cupo de 8', async () => {
    // Un puente que nunca contesta ni atiende la señal: lo peor que puede pasar.
    const m = await montarCli(() => new Promise(() => undefined));
    const abiertas = Array.from({ length: 8 }, () => m.abrir(PING));
    await new Promise((r) => setTimeout(r, 150));
    expect(await m.pedir(PING)).toBe(429);
    for (const r of abiertas) r.destroy();
    await new Promise((r) => setTimeout(r, 150));
    const otra = m.abrir(PING);
    const estado = await Promise.race([
      new Promise<number>((resolve) => otra.on('response', (res) => resolve(res.statusCode ?? 0))),
      new Promise<'aceptada'>((r) => setTimeout(() => r('aceptada'), 300)),
    ]);
    otra.destroy();
    expect(estado).toBe('aceptada');
  });

  it('al vencer el plazo también se corta la llamada al MCP', async () => {
    let vista: AbortSignal | undefined;
    const dir = await carpetaTemporal('pel-cli-corte-');
    const rutas = new Rutas(path.join(dir, 'datos'));
    const s = new ServidorCli({
      rutas,
      operaciones: {} as OperacionesCli,
      restringir: async () => true,
      version: async () => ({ app: '1.2.3', idioma: 'es' }),
      plazoMcpMs: 100,
      puenteMcp: (_c, senal) => {
        vista = senal;
        return new Promise(() => undefined);
      },
    });
    servidores.push(s);
    await s.iniciar();
    const a = JSON.parse(await readFile(rutas.cliJson(), 'utf8')) as ArchivoCli;
    const estado = await new Promise<number>((resolve, reject) => {
      const req = http.request(
        {
          host: '127.0.0.1',
          port: a.puerto,
          method: 'POST',
          path: '/mcp',
          headers: {
            host: `127.0.0.1:${a.puerto}`,
            authorization: `Bearer ${a.token}`,
            'x-wolf-cli': '1',
            'content-type': 'application/json',
          },
        },
        (res) => {
          res.resume();
          res.on('end', () => resolve(res.statusCode ?? 0));
        },
      );
      req.on('error', reject);
      req.end(PING);
    });
    expect(estado).toBe(504);
    expect(vista?.aborted).toBe(true);
  });
});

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

describe('Nucleo: el corte del puente cancela la confirmación pendiente', () => {
  it('abortada la llamada, la confirmación se cierra como cancelada y aprobarla ya no ejecuta nada', async () => {
    const dir = await carpetaTemporal('pel-cli-corte-nucleo-');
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
    const n = nucleo;
    await n.iniciarMcp();
    const pedidas: SolicitudConfirmacion[] = [];
    const cierres: CierreConfirmacion[] = [];
    n.eventos.on('mcp:confirmar', (s) => pedidas.push(s));
    n.eventos.on('mcp:confirmacion-cerrada', (c) => cierres.push(c));
    const borrar = vi.spyOn(n, 'borrarBase').mockResolvedValue(undefined as never);
    const corte = new AbortController();
    const llamada = n
      .reenviarMcp(
        JSON.stringify({
          jsonrpc: '2.0',
          id: 7,
          method: 'tools/call',
          params: { name: 'borrar_base', arguments: { motor: 'mysql', nombre: 'tienda' } },
        }),
        corte.signal,
      )
      .then(
        () => 'respondió',
        () => 'cortada',
      );
    await vi.waitFor(() => expect(pedidas).toHaveLength(1));
    corte.abort();
    expect(await llamada).toBe('cortada');
    await vi.waitFor(() => expect(cierres).toEqual([{ id: pedidas[0]!.id, motivo: 'cancelada' }]));
    expect(n.responderConfirmacionMcp(pedidas[0]!.id, true)).toBe(false);
    await new Promise((r) => setTimeout(r, 50));
    expect(borrar).not.toHaveBeenCalled();
  });
});
