import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

// F12: los canales de la edición de Windows y de WSL validan sus argumentos.
function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    edicionWindows: vi.fn(async () => ({ id: 'Core', clase: 'home' })),
  };
  registrarIpc(
    nucleo as unknown as NucleoIpc,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    {} as never,
  );
  const llamar = (canal: string, ...a: unknown[]) =>
    canales.get(`entorno:herramientas.${canal}`)!({}, ...a) as Promise<{ ok: boolean }>;
  return { nucleo, llamar };
}

describe('canal de la edición de Windows', () => {
  it('está en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    expect(RUTAS_IPC).toContain('herramientas.edicionWindows');
    expect(preload).toContain("'herramientas.edicionWindows'");
  });

  it('no recibe argumentos', async () => {
    const { nucleo, llamar } = montar();
    await llamar('edicionWindows', 'x');
    expect(nucleo.edicionWindows).toHaveBeenCalledWith();
  });
});

describe('canales de WSL', () => {
  function montarWsl() {
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
    const nucleo = {
      eventos: { on: () => () => undefined },
      wslEstado: vi.fn(async () => ({ estado: 'listo', ruta: null, distribuciones: [] })),
      wslAbrir: vi.fn(async () => undefined),
    };
    registrarIpc(
      nucleo as unknown as NucleoIpc,
      ipcMain,
      { isDestroyed: () => false, webContents: { send: vi.fn() } },
      {} as never,
    );
    const llamar = (canal: string, ...a: unknown[]) =>
      canales.get(`entorno:herramientas.${canal}`)!({}, ...a) as Promise<{ ok: boolean }>;
    return { nucleo, llamar };
  }

  it('están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of ['wslEstado', 'wslAbrir']) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('abrir recibe solo el nombre de la distribución, de 1 a 64 caracteres', async () => {
    const { nucleo, llamar } = montarWsl();
    expect((await llamar('wslAbrir', 'Ubuntu-24.04')).ok).toBe(true);
    expect(nucleo.wslAbrir).toHaveBeenCalledExactlyOnceWith('Ubuntu-24.04');
    for (const mal of [7, null, {}, '', 'x'.repeat(65)]) {
      expect((await llamar('wslAbrir', mal)).ok, String(mal)).toBe(false);
    }
    expect(nucleo.wslAbrir).toHaveBeenCalledTimes(1);
  });

  it('el estado no recibe argumentos', async () => {
    const { nucleo, llamar } = montarWsl();
    await llamar('wslEstado', 'x');
    expect(nucleo.wslEstado).toHaveBeenCalledWith();
  });
});
