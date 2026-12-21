import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import {
  URI_ACTIVACION_WINDOWS,
  URI_EXCLUSIONES_ANTIVIRUS,
  abrirActivacionWindows,
  abrirExclusionesAntivirus,
} from '../src/main/activacionWindows';
import { RUTAS_IPC } from '../src/shared/api';

// F12 (idea 33): solo `ms-settings:activation`, fijo, sin argumentos, sin claves.
describe('Home a Pro: apertura de la activación', () => {
  it('el URI es exactamente ms-settings:activation', () => {
    expect(URI_ACTIVACION_WINDOWS).toBe('ms-settings:activation');
  });

  it('en Windows abre ese URI y nada más', async () => {
    const abrir = vi.fn(async () => undefined);
    expect(await abrirActivacionWindows('win32', abrir)).toEqual({ abierta: true });
    expect(abrir).toHaveBeenCalledExactlyOnceWith('ms-settings:activation');
  });

  it('fuera de Windows no abre nada y un fallo no se propaga', async () => {
    const abrir = vi.fn(async () => undefined);
    expect(await abrirActivacionWindows('linux', abrir)).toEqual({ abierta: false });
    expect(abrir).not.toHaveBeenCalled();
    expect(
      await abrirActivacionWindows('win32', async () => {
        throw new Error('sin manejador');
      }),
    ).toEqual({ abierta: false });
  });

  it('las exclusiones del antivirus abren solo su URI fijo, en Windows', async () => {
    const abrir = vi.fn(async () => undefined);
    expect(URI_EXCLUSIONES_ANTIVIRUS).toBe('windowsdefender://exclusions');
    expect(await abrirExclusionesAntivirus('linux', abrir)).toEqual({ abierta: false });
    expect(abrir).not.toHaveBeenCalled();
    expect(await abrirExclusionesAntivirus('win32', abrir)).toEqual({ abierta: true });
    expect(abrir).toHaveBeenCalledExactlyOnceWith(URI_EXCLUSIONES_ANTIVIRUS);
    expect(RUTAS_IPC).toContain('sistema.abrirExclusionesAntivirus');
  });

  it('el canal no recibe argumentos aunque la ventana los mande, y está en el preload', async () => {
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
    const abrir = vi.fn(async () => ({ abierta: true }));
    registrarIpc(
      { eventos: { on: () => () => undefined } } as unknown as NucleoIpc,
      ipcMain,
      { isDestroyed: () => false, webContents: { send: vi.fn() } },
      { abrirActivacionWindows: abrir } as never,
    );
    expect(RUTAS_IPC).toContain('sistema.abrirActivacionWindows');
    const r = (await canales.get('entorno:sistema.abrirActivacionWindows')!(
      {},
      'ms-settings:privacy',
      'AAAAA-BBBBB-CCCCC-DDDDD-EEEEE',
    )) as { ok: boolean };
    expect(r.ok).toBe(true);
    expect(abrir).toHaveBeenCalledExactlyOnceWith();
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    expect(preload).toContain("'sistema.abrirActivacionWindows'");
  });

  it('ningún archivo del flujo pide, guarda ni menciona activadores', () => {
    const f = readFileSync(
      path.join(__dirname, '..', 'src', 'main', 'activacionWindows.ts'),
      'utf8',
    )
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .join('\n');
    expect(f).not.toMatch(/slmgr|changepk|kms|spawn|exec|secret|credencial/i);
  });
});
