import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

// G2t: los canales de Oh My Zsh / Oh My Bash en WSL. La ventana solo manda nombres y huellas: el
// núcleo vuelve a comprobar distribución, usuario y tema; ejecutar y escribir exigen confirmado === true.
const CANALES = [
  'promptWslEstado',
  'promptWslDetalle',
  'promptWslComando',
  'promptWslInstalar',
  'promptWslTemas',
  'promptWslVistaTema',
  'promptWslAplicarTema',
  'promptWslDeshacerVista',
  'promptWslDeshacer',
] as const;
const HUELLA = 'a'.repeat(64);

function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    ...Object.fromEntries(CANALES.map((c) => [c, vi.fn(async () => ({}))])),
  };
  registrarIpc(
    nucleo as unknown as NucleoIpc,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    {} as never,
  );
  const llamar = (canal: string, ...a: unknown[]) =>
    canales.get(`entorno:herramientas.${canal}`)!({}, ...a) as Promise<{ ok: boolean }>;
  return { nucleo: nucleo as unknown as Record<string, ReturnType<typeof vi.fn>>, llamar };
}

describe('canales de Oh My Zsh / Oh My Bash en WSL', () => {
  it('están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('instalar: programa de la lista, distribución de texto corto y confirmado === true exacto', async () => {
    const { nucleo, llamar } = montar();
    for (const malo of [false, undefined, 1, 'true', {}]) {
      expect((await llamar('promptWslInstalar', 'ohmyzsh', 'Ubuntu', malo)).ok).toBe(false);
    }
    for (const [p, d] of [
      ['ohmyfish', 'Ubuntu'],
      ['ohmyzsh', ''],
      ['ohmyzsh', 'a'.repeat(65)],
      ['ohmyzsh', 5],
      [5, 'Ubuntu'],
    ]) {
      expect((await llamar('promptWslInstalar', p, d, true)).ok).toBe(false);
    }
    expect(nucleo.promptWslInstalar).not.toHaveBeenCalled();
    expect((await llamar('promptWslInstalar', 'ohmybash', 'Ubuntu', true)).ok).toBe(true);
    expect(nucleo.promptWslInstalar).toHaveBeenCalledWith('ohmybash', 'Ubuntu', true);
  });

  it('instalar no recibe nada más que esos tres datos aunque la ventana mande otros', async () => {
    const { nucleo, llamar } = montar();
    await llamar('promptWslInstalar', 'ohmyzsh', 'Ubuntu', true, 'rm -rf /', { comando: 'x' });
    expect(nucleo.promptWslInstalar!.mock.calls[0]).toEqual(['ohmyzsh', 'Ubuntu', true]);
  });

  it('el comando que se muestra y los temas usan solo nombres acotados', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('promptWslComando', 'ohmyzsh', 'Ubuntu')).ok).toBe(true);
    expect((await llamar('promptWslComando', 'sh', 'Ubuntu')).ok).toBe(false);
    expect((await llamar('promptWslTemas', 'Ubuntu', 'johan', 'ohmyzsh')).ok).toBe(true);
    for (const malo of ['', 'a'.repeat(33), 5, null]) {
      expect((await llamar('promptWslTemas', 'Ubuntu', malo, 'ohmyzsh')).ok).toBe(false);
    }
    expect(nucleo.promptWslTemas).toHaveBeenCalledTimes(1);
  });

  it('el tema es null o un texto corto; aplicar y deshacer exigen huellas de 64 hex y confirmado', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('promptWslVistaTema', 'Ubuntu', 'johan', 'ohmyzsh', null)).ok).toBe(true);
    expect((await llamar('promptWslVistaTema', 'Ubuntu', 'johan', 'ohmyzsh', 'agnoster')).ok).toBe(
      true,
    );
    for (const malo of ['', 'a'.repeat(42), 5, {}, undefined]) {
      expect((await llamar('promptWslVistaTema', 'Ubuntu', 'johan', 'ohmyzsh', malo)).ok).toBe(
        false,
      );
    }
    const args = ['Ubuntu', 'johan', 'ohmyzsh'] as const;
    for (const malo of [false, undefined, 'true', 1]) {
      expect((await llamar('promptWslAplicarTema', ...args, 'ys', HUELLA, HUELLA, malo)).ok).toBe(
        false,
      );
      expect((await llamar('promptWslDeshacer', ...args, HUELLA, HUELLA, malo)).ok).toBe(false);
    }
    for (const mala of ['zz', 'A'.repeat(64), undefined]) {
      expect((await llamar('promptWslAplicarTema', ...args, 'ys', mala, HUELLA, true)).ok).toBe(
        false,
      );
      expect((await llamar('promptWslDeshacer', ...args, HUELLA, mala, true)).ok).toBe(false);
    }
    expect(nucleo.promptWslAplicarTema).not.toHaveBeenCalled();
    expect(nucleo.promptWslDeshacer).not.toHaveBeenCalled();
    expect((await llamar('promptWslAplicarTema', ...args, null, HUELLA, HUELLA, true)).ok).toBe(
      true,
    );
    expect(nucleo.promptWslAplicarTema).toHaveBeenCalledWith(...args, null, HUELLA, HUELLA, true);
    expect((await llamar('promptWslDeshacer', ...args, HUELLA, HUELLA, true)).ok).toBe(true);
  });
});
