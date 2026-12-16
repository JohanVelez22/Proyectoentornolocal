import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { Nucleo, PlataformaFalsa } from '@pel/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { leerArchivoCliSeguro, type DepsLectura } from '../src/cli/archivoCli';
import { SALIDA, ejecutarCli, type DepsCli } from '../src/cli/cliente';
import { enviarMcpReal } from '../src/cli/puenteMcp';

/** `wolf mcp` real contra el servidor de órdenes real y el MCP real del núcleo (plataforma falsa). */
const nucleos: Nucleo[] = [];
const dirs: string[] = [];
afterEach(async () => {
  for (const n of nucleos.splice(0))
    await n.cerrar({ detenerServicios: false }).catch(() => undefined);
  for (const d of dirs.splice(0))
    await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(
      () => undefined,
    );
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

async function montar(mcpEncendido: boolean, entradaPropia?: () => AsyncGenerator<string>) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'pel-wolf-mcp-int-'));
  dirs.push(dir);
  const base = path.join(dir, 'datos');
  await mkdir(base, { recursive: true });
  await writeFile(
    path.join(base, 'config.json'),
    JSON.stringify({ cli: { activo: true }, mcp: { activo: false, puerto: await puertoLibre() } }),
  );
  const n = await Nucleo.crear({
    barrerHuerfanos: false,
    base,
    plataforma: new PlataformaFalsa({ carpetaDatos: dir, carpetaInicio: dir }),
    sonda: async () => false,
    fetch: (async () => new Response('{}')) as typeof fetch,
    retrasoNovedadesMs: 60_000,
    aislado: true,
    servidorCli: { version: '9.9.9' },
  });
  nucleos.push(n);
  if (mcpEncendido) await n.iniciarMcp();
  const lectura: DepsLectura = {
    pidVivo: () => true,
    imagenDe: async () => 'wolf-prueba',
    imagenEsperada: 'wolf-prueba',
    aclEsDelUsuario: async () => true,
    plataforma: process.platform === 'win32' ? 'win32' : 'linux',
    uidActual: typeof process.getuid === 'function' ? process.getuid() : null,
  };
  const out: string[] = [];
  const err: string[] = [];
  const entrada = async function* (): AsyncGenerator<string> {
    yield `${JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'prueba', version: '0' },
      },
    })}\n`;
    yield `${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`;
    yield `${JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' })}\n`;
  };
  const deps: DepsCli = {
    leerCliJson: () => leerArchivoCliSeguro(path.join(base, 'run', 'cli.json'), lectura),
    salida: { out: (t) => out.push(t), err: (t) => err.push(t) },
    idioma: () => 'es',
    cwd: dir,
    tty: false,
    preguntar: async () => null,
    pausaMs: 1,
    mcp: { entrada: (entradaPropia ?? entrada)(), enviar: enviarMcpReal },
  };
  return { n, base, out, err, deps };
}

describe('wolf mcp contra la app real (F3)', () => {
  it('initialize y tools/list llegan al MCP y el token no sale por ningún lado', async () => {
    const m = await montar(true);
    const tokenMcp = await m.n.tokenMcp();
    const tokenCli = (
      JSON.parse(await readFile(path.join(m.base, 'run', 'cli.json'), 'utf8')) as { token: string }
    ).token;
    expect(await ejecutarCli(['mcp'], m.deps)).toBe(SALIDA.BIEN);
    // initialize y tools/list responden; la notificación no.
    expect(m.out).toHaveLength(2);
    // Se atienden a la vez: las respuestas pueden llegar en cualquier orden (se distinguen por id).
    const [inicio, lista] = m.out
      .map(
        (l) => JSON.parse(l) as { id: number; result: { serverInfo?: unknown; tools?: unknown[] } },
      )
      .sort((a, b) => a.id - b.id);
    expect(inicio?.id).toBe(1);
    expect(inicio?.result.serverInfo).toBeTruthy();
    expect(lista?.id).toBe(2);
    expect(lista?.result.tools?.length).toBeGreaterThan(0);
    const todo = [...m.out, ...m.err].join('\n');
    expect(todo).not.toContain(tokenMcp);
    expect(todo).not.toContain(tokenCli);
  });

  it('con el servidor MCP apagado, el cliente recibe un error JSON-RPC que explica qué hacer', async () => {
    const m = await montar(false);
    expect(await ejecutarCli(['mcp'], m.deps)).toBe(SALIDA.BIEN);
    const respuestas = m.out.map(
      (l) => JSON.parse(l) as { id: number; error: { message: string } },
    );
    expect(respuestas.map((r) => r.id).sort()).toEqual([1, 2]);
    expect(respuestas[0]?.error.message).toMatch(/MCP/);
    expect(respuestas[1]?.error.message).toMatch(/MCP/);
  });

  it('cancelar una llamada a mitad de la confirmación la cierra en la ventana y no ejecuta nada', async () => {
    const llamada = {
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'borrar_base', arguments: { motor: 'mysql', nombre: 'tienda' } },
    };
    let pedidas: { id: string; herramienta: string }[] = [];
    const m = await montar(true, async function* () {
      yield `${JSON.stringify(llamada)}\n`;
      // El asistente cancela cuando la ventana ya está preguntando.
      await vi.waitFor(() => expect(pedidas).toHaveLength(1), { timeout: 10_000 });
      yield `${JSON.stringify({
        jsonrpc: '2.0',
        method: 'notifications/cancelled',
        params: { requestId: 5, reason: 'el usuario canceló' },
      })}\n`;
    });
    const cierres: { id: string; motivo: string }[] = [];
    const lista: { id: string; herramienta: string }[] = [];
    pedidas = lista;
    m.n.eventos.on('mcp:confirmar', (s) => lista.push(s));
    m.n.eventos.on('mcp:confirmacion-cerrada', (c) => cierres.push(c));
    const borrar = vi.spyOn(m.n, 'borrarBase').mockResolvedValue(undefined as never);
    expect(await ejecutarCli(['mcp'], m.deps)).toBe(SALIDA.BIEN);
    await vi.waitFor(() => expect(cierres).toEqual([{ id: lista[0]!.id, motivo: 'cancelada' }]));
    expect(lista[0]!.herramienta).toBe('borrar_base');
    // Aprobar después ya no vale, y la llamada cancelada no recibe respuesta.
    expect(m.n.responderConfirmacionMcp(lista[0]!.id, true)).toBe(false);
    expect(borrar).not.toHaveBeenCalled();
    expect(m.out).toEqual([]);
  });
});
