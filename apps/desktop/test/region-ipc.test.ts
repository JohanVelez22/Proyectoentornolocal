import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

// F11/F12: los canales de «Simular región» y de la edición de Windows validan sus argumentos.
function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    edicionWindows: vi.fn(async () => ({ id: 'Core', clase: 'home' })),
    regionEstado: vi.fn(async () => ({ navegadores: [], sesiones: [] })),
    regionAbrir: vi.fn(async () => ({ id: 'a' })),
    regionCerrar: vi.fn(async () => undefined),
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

describe('canales de región y edición', () => {
  it('están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of ['edicionWindows', 'regionEstado', 'regionAbrir', 'regionCerrar']) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('abrir acepta solo las tres claves con navegador de la lista y país de dos letras', async () => {
    const { nucleo, llamar } = montar();
    expect(
      (await llamar('regionAbrir', { navegador: 'edge', pais: 'MX', url: 'https://a.test' })).ok,
    ).toBe(true);
    expect(nucleo.regionAbrir).toHaveBeenCalledWith({
      navegador: 'edge',
      pais: 'MX',
      url: 'https://a.test',
    });
    expect((await llamar('regionAbrir', { navegador: 'chrome', pais: 'JP', url: '' })).ok).toBe(
      true,
    );
    expect(nucleo.regionAbrir).toHaveBeenLastCalledWith({ navegador: 'chrome', pais: 'JP' });
    nucleo.regionAbrir.mockClear();
    for (const mal of [
      { navegador: 'firefox', pais: 'MX' },
      { navegador: 'chrome', pais: 'mx' },
      { navegador: 'chrome', pais: 'MEX' },
      {
        navegador: 'chrome',
        pais: 'MX',
        perfil: 'C://Users//yo//Chrome',
      },
      { navegador: 'chrome', pais: 'MX', proxy: 'x:1' },
      { navegador: 'chrome', pais: 'MX', url: 5 },
      'chrome',
      null,
      [],
    ]) {
      expect((await llamar('regionAbrir', mal)).ok, JSON.stringify(mal)).toBe(false);
    }
    expect(nucleo.regionAbrir).not.toHaveBeenCalled();
  });

  it('cerrar exige un id de texto', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('regionCerrar', 'abc')).ok).toBe(true);
    expect((await llamar('regionCerrar', 7)).ok).toBe(false);
    expect((await llamar('regionCerrar', '')).ok).toBe(false);
    expect(nucleo.regionCerrar).toHaveBeenCalledTimes(1);
  });

  it('estado y edición no reciben argumentos', async () => {
    const { nucleo, llamar } = montar();
    await llamar('edicionWindows', 'x');
    await llamar('regionEstado', 'x');
    expect(nucleo.edicionWindows).toHaveBeenCalledWith();
    expect(nucleo.regionEstado).toHaveBeenCalledWith();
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
