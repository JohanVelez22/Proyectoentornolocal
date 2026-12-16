import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { confirmadoParchePhp } from '../src/main/validacion';
import { RUTAS_IPC } from '../src/shared/api';

const CANALES = ['php.parchePlan', 'php.parchePreparar', 'php.parcheCambiar', 'php.parcheVolver'];

function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const resultado = { rama: '8.3', anterior: '8.3.14', nueva: '8.3.20', reiniciado: false };
  const actualizadorPhp = {
    plan: vi.fn(async () => ({ rama: '8.3' })),
    preparar: vi.fn(async () => ({ rama: '8.3' })),
    cambiar: vi.fn(async () => resultado),
    volver: vi.fn(async () => resultado),
  };
  const nucleo = {
    actualizadorPhp,
    eventos: { on: () => () => undefined },
  } as unknown as NucleoIpc;
  registrarIpc(
    nucleo,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    {} as never,
  );
  const llamar = (canal: string, ...args: unknown[]) =>
    canales.get(`entorno:${canal}`)!({}, ...args) as Promise<{ ok: boolean; valor?: unknown }>;
  return { actualizadorPhp, llamar };
}

describe('IPC del parche de PHP', () => {
  it('los cuatro canales están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(c);
      expect(preload).toContain(`'${c}'`);
    }
  });

  it('rechaza ramas con forma rara antes de llamar al núcleo', async () => {
    const { actualizadorPhp, llamar } = montar();
    for (const rama of ['8.3.20', '../x', '', 8.3, null, undefined, '8.3\\..', '8']) {
      for (const canal of CANALES) {
        const r = await llamar(canal, rama, true);
        expect(r.ok, `${canal} ${String(rama)}`).toBe(false);
      }
    }
    expect(actualizadorPhp.plan).not.toHaveBeenCalled();
    expect(actualizadorPhp.preparar).not.toHaveBeenCalled();
    expect(actualizadorPhp.cambiar).not.toHaveBeenCalled();
    expect(actualizadorPhp.volver).not.toHaveBeenCalled();
  });

  it('plan y preparar solo reciben la rama', async () => {
    const { actualizadorPhp, llamar } = montar();
    expect((await llamar('php.parchePlan', '8.3')).ok).toBe(true);
    expect((await llamar('php.parchePreparar', '8.3')).ok).toBe(true);
    expect(actualizadorPhp.plan).toHaveBeenCalledWith('8.3');
    expect(actualizadorPhp.preparar).toHaveBeenCalledWith('8.3');
  });

  it('parcheCambiar y parcheVolver exigen confirmado === true también aquí', async () => {
    const { actualizadorPhp, llamar } = montar();
    for (const canal of ['php.parcheCambiar', 'php.parcheVolver']) {
      for (const confirmado of [false, 'true', undefined, 1, null, {}]) {
        const r = await llamar(canal, '8.3', confirmado);
        expect(r.ok).toBe(false);
      }
    }
    expect(actualizadorPhp.cambiar).not.toHaveBeenCalled();
    expect(actualizadorPhp.volver).not.toHaveBeenCalled();
    expect((await llamar('php.parcheCambiar', '8.3', true)).ok).toBe(true);
    expect(actualizadorPhp.cambiar).toHaveBeenCalledWith('8.3', { confirmado: true });
    expect((await llamar('php.parcheVolver', '8.3', true)).ok).toBe(true);
    expect(actualizadorPhp.volver).toHaveBeenCalledWith('8.3', { confirmado: true });
  });

  it('un objeto o cualquier clave de más no llega al núcleo (la versión, la URL y la huella salen del catálogo)', async () => {
    const { actualizadorPhp, llamar } = montar();
    const r = await llamar('php.parchePreparar', { rama: '8.3', url: 'https://x', sha256: 'a' });
    expect(r.ok).toBe(false);
    expect(actualizadorPhp.preparar).not.toHaveBeenCalled();
    await llamar('php.parcheCambiar', '8.3', true, { version: '8.3.99', url: 'https://x' });
    expect(actualizadorPhp.cambiar).toHaveBeenCalledWith('8.3', { confirmado: true });
  });

  it('confirmadoParchePhp solo acepta true exacto', () => {
    expect(confirmadoParchePhp(true)).toBe(true);
    for (const v of [false, 'true', 1, null, undefined, [], {}]) {
      expect(() => confirmadoParchePhp(v)).toThrow();
    }
  });
});
