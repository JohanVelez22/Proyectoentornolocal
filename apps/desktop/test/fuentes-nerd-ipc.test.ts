import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';
import { diccionarios } from '../src/renderer/i18n';

// G1d: el selector de Nerd Fonts manda solo un id (lista cerrada en el núcleo), nunca una ruta ni
// una URL; quitar exige confirmado === true exacto.
function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    fuentesNerdEstado: vi.fn(async () => ({ version: '3.5.1', fuentes: [] })),
    fuentesNerdInstalar: vi.fn(async () => undefined),
    fuentesNerdQuitar: vi.fn(async () => undefined),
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

describe('canales de Nerd Fonts (G1d)', () => {
  it('están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of ['fuentesNerdEstado', 'fuentesNerdInstalar', 'fuentesNerdQuitar']) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('instalar solo acepta un id de texto corto', async () => {
    const { nucleo, llamar } = montar();
    for (const malo of [undefined, 7, {}, '', 'x'.repeat(41)]) {
      expect((await llamar('fuentesNerdInstalar', malo)).ok, String(malo)).toBe(false);
    }
    expect(nucleo.fuentesNerdInstalar).not.toHaveBeenCalled();
    expect((await llamar('fuentesNerdInstalar', 'Hack')).ok).toBe(true);
    expect(nucleo.fuentesNerdInstalar).toHaveBeenCalledWith('Hack');
  });

  it('quitar solo va con confirmado === true exacto', async () => {
    const { nucleo, llamar } = montar();
    for (const malo of [false, undefined, 1, 'true', {}]) {
      expect((await llamar('fuentesNerdQuitar', 'Hack', malo)).ok).toBe(false);
    }
    expect(nucleo.fuentesNerdQuitar).not.toHaveBeenCalled();
    expect((await llamar('fuentesNerdQuitar', 'Hack', true)).ok).toBe(true);
    expect(nucleo.fuentesNerdQuitar).toHaveBeenCalledWith('Hack', true);
  });

  it('el aviso de fuente que no es del usuario existe en todos los idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const c = (d as unknown as { errores: { codigos: Record<string, string> } }).errores.codigos;
      if (!c['herramientas.fuente_no_es_tuya']) {
        expect(['vi', 'th', 'sv', 'cs', 'ro', 'el'], id).toContain(id);
      }
    }
    expect(diccionarios.es.errores.codigos['herramientas.fuente_no_es_tuya']).toBeTruthy();
    expect(diccionarios.en.errores.codigos['herramientas.fuente_no_es_tuya']).toBeTruthy();
  });
});
