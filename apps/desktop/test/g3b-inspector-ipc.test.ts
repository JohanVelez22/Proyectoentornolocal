import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { InspectorHttp } from '@pel/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { EVENTOS_IPC, RUTAS_IPC } from '../src/shared/api';

/**
 * G3b: IPC del inspector de peticiones. Valida en la frontera, exporta solo por el diálogo nativo
 * (la ruta solo vuelve para «Abrir carpeta») y el secreto de la firma pasa al núcleo sin quedarse en ningún
 * sitio.
 */
const temporales: string[] = [];
const vivos: InspectorHttp[] = [];
afterEach(async () => {
  for (const i of vivos.splice(0)) await i.cerrar();
  for (const d of temporales.splice(0))
    rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

function montar(o: { guardar?: string | null } = {}) {
  const tunel = vi.fn(async () => ({ url: 'https://x.trycloudflare.com', cerrar: async () => {} }));
  const inspector = new InspectorHttp({ alEstado: () => {}, alPeticion: () => {}, tunel });
  vivos.push(inspector);
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    inspector,
    eventos: { on: () => () => undefined, emit: vi.fn() },
  } as unknown as NucleoIpc;
  const guardarArchivo = vi.fn(async () => o.guardar ?? null);
  registrarIpc(nucleo, ipcMain, { isDestroyed: () => false, webContents: { send: vi.fn() } }, {
    guardarArchivo,
  } as never);
  const llamar = (c: string, ...a: unknown[]) =>
    canales.get(`entorno:${c}`)!({}, ...a) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: { codigo?: string; mensaje?: string };
    }>;
  return { llamar, guardarArchivo, inspector, tunel };
}

function enviar(url: string, cabeceras: Record<string, string>, cuerpo: string): Promise<void> {
  return new Promise((ok, fallo) => {
    const req = http.request(url, { method: 'POST', headers: cabeceras }, (res) => {
      res.resume();
      res.on('end', () => ok());
    });
    req.on('error', fallo);
    req.end(cuerpo);
  });
}

describe('IPC del inspector de peticiones (G3b)', () => {
  it('los canales y eventos están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of RUTAS_IPC.filter((r) => r.startsWith('inspector.'))) {
      expect(preload).toContain(`'${c}'`);
    }
    expect(RUTAS_IPC.filter((r) => r.startsWith('inspector.'))).toHaveLength(15);
    expect(EVENTOS_IPC).toContain('inspector:estado');
    expect(EVENTOS_IPC).toContain('inspector:peticion');
  });

  it('valida en la frontera sin llamar al núcleo', async () => {
    const { llamar, inspector } = montar();
    const iniciar = vi.spyOn(inspector, 'iniciar');
    expect((await llamar('inspector.iniciar', 80)).ok).toBe(false);
    expect((await llamar('inspector.iniciar', '9000')).ok).toBe(false);
    expect(iniciar).not.toHaveBeenCalled();
    expect((await llamar('inspector.curl', 'x', 'si')).ok).toBe(false);
    expect((await llamar('inspector.firma', 'x', 'otro', 's')).ok).toBe(false);
    expect((await llamar('inspector.exportar', 'csv')).ok).toBe(false);
    expect((await llamar('inspector.abrirTunel', 'cloudflare-rapido', 'true')).ok).toBe(false);
  });

  it('enciende solo en 127.0.0.1, verifica la firma sin guardar el secreto y exporta por el diálogo', async () => {
    const d = mkdtempSync(path.join(os.tmpdir(), 'wc-inspector-'));
    temporales.push(d);
    const { llamar, guardarArchivo, inspector } = montar({ guardar: path.join(d, 'captura') });
    const r = await llamar('inspector.iniciar', null);
    const url = (r.valor as { url: string }).url;
    expect(url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/h\//);
    await enviar(url, { Authorization: 'Bearer ipc-secreto' }, '{"a":1}');
    const lista = (await llamar('inspector.lista')).valor as { id: string }[];
    const id = lista[0]!.id;
    const detalle = await llamar('inspector.detalle', id);
    expect(JSON.stringify(detalle)).not.toContain('ipc-secreto');
    const firma = await llamar('inspector.firma', id, 'github', 'mi-secreto-x');
    expect(firma).toMatchObject({ ok: true, valor: { valida: null, motivo: 'sin_cabecera' } });
    expect(JSON.stringify(Object.entries(inspector))).not.toContain('mi-secreto-x');
    expect(await llamar('inspector.exportar', 'har')).toMatchObject({
      ok: true,
      valor: { guardado: true },
    });
    expect(guardarArchivo).toHaveBeenCalledWith('peticiones.har', ['har']);
    const texto = readFileSync(path.join(d, 'captura.har'), 'utf8');
    expect(JSON.parse(texto).log.entries).toHaveLength(1);
    expect(texto).not.toContain('ipc-secreto');
  });

  it('el túnel solo se abre con un true exacto', async () => {
    const { llamar, tunel } = montar();
    await llamar('inspector.iniciar', null);
    expect((await llamar('inspector.abrirTunel', 'cloudflare-rapido', 1)).ok).toBe(false);
    expect(tunel).not.toHaveBeenCalled();
    expect(await llamar('inspector.abrirTunel', 'cloudflare-rapido', true)).toMatchObject({
      ok: true,
      valor: { tunel: { fase: 'activo' } },
    });
  });
});
