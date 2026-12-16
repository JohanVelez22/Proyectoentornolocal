import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

// G3s: los canales de la guía de WSL y de Home a Pro validan sus argumentos; el núcleo es falso.
function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    wslGuiadoEstado: vi.fn(async () => ({})),
    wslDistrosOfrecidas: vi.fn(async () => []),
    abrirCaracteristicasWindows: vi.fn(async () => true),
    wslInstalar: vi.fn(async () => ({})),
    wslReiniciar: vi.fn(async () => ({ programado: true })),
    wslCancelarReinicio: vi.fn(async () => ({ cancelado: true })),
    edicionPuntoRestauracion: vi.fn(async () => ({ estado: 'creado' })),
    edicionCambiarAPro: vi.fn(async () => ({})),
    edicionProteccion: vi.fn(async () => ({ estado: 'apagada', porDirectiva: false })),
    edicionAbrirProteccion: vi.fn(async () => ({ abierta: true })),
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

const CANALES = [
  'wslGuiadoEstado',
  'wslDistrosOfrecidas',
  'wslAbrirCaracteristicas',
  'wslInstalar',
  'wslReiniciar',
  'wslCancelarReinicio',
  'edicionPuntoRestauracion',
  'edicionCambiarAPro',
  'edicionProteccion',
  'edicionAbrirProteccion',
];

describe('canales de la guía de WSL y de Home a Pro', () => {
  it('están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('instalar exige confirmado === true y una distribución de texto corto o null', async () => {
    const { nucleo, llamar } = montar();
    for (const c of [undefined, false, 1, 'true', {}]) {
      expect((await llamar('wslInstalar', 'Ubuntu', c)).ok).toBe(false);
    }
    expect((await llamar('wslInstalar', 7, true)).ok).toBe(false);
    expect((await llamar('wslInstalar', 'x'.repeat(65), true)).ok).toBe(false);
    expect(nucleo.wslInstalar).not.toHaveBeenCalled();
    expect((await llamar('wslInstalar', 'Ubuntu', true)).ok).toBe(true);
    expect(nucleo.wslInstalar).toHaveBeenLastCalledWith('Ubuntu', true);
    expect((await llamar('wslInstalar', null, true)).ok).toBe(true);
    expect(nucleo.wslInstalar).toHaveBeenLastCalledWith(null, true);
  });

  it('reiniciar exige confirmado === true', async () => {
    const { nucleo, llamar } = montar();
    for (const c of [undefined, false, 'si', 1]) {
      expect((await llamar('wslReiniciar', c)).ok).toBe(false);
    }
    expect(nucleo.wslReiniciar).not.toHaveBeenCalled();
    expect((await llamar('wslReiniciar', true)).ok).toBe(true);
    expect(nucleo.wslReiniciar).toHaveBeenCalledWith(true);
  });

  it('el punto de restauración y Home a Pro exigen las confirmaciones exactas', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('edicionPuntoRestauracion', 'true')).ok).toBe(false);
    expect((await llamar('edicionCambiarAPro', true, undefined)).ok).toBe(false);
    expect((await llamar('edicionCambiarAPro', true, false)).ok).toBe(false);
    expect((await llamar('edicionCambiarAPro', undefined, true)).ok).toBe(false);
    expect(nucleo.edicionPuntoRestauracion).not.toHaveBeenCalled();
    expect(nucleo.edicionCambiarAPro).not.toHaveBeenCalled();
    expect((await llamar('edicionPuntoRestauracion', true)).ok).toBe(true);
    expect((await llamar('edicionCambiarAPro', true, true)).ok).toBe(true);
    expect(nucleo.edicionCambiarAPro).toHaveBeenCalledWith(true, true);
  });

  it('leer y abrir la Protección del sistema no aceptan ningún argumento de la ventana', async () => {
    const { nucleo, llamar } = montar();
    await llamar('edicionProteccion', 'x');
    await llamar('edicionAbrirProteccion', 'C:\\Windows\\System32\\cmd.exe', ['/c', 'calc']);
    expect(nucleo.edicionProteccion).toHaveBeenCalledWith();
    expect(nucleo.edicionAbrirProteccion).toHaveBeenCalledWith();
  });

  it('los de solo lectura no reciben argumentos', async () => {
    const { nucleo, llamar } = montar();
    await llamar('wslGuiadoEstado', 'x');
    await llamar('wslDistrosOfrecidas', 'x');
    await llamar('wslAbrirCaracteristicas', 'x');
    await llamar('wslCancelarReinicio', 'x');
    expect(nucleo.wslGuiadoEstado).toHaveBeenCalledWith();
    expect(nucleo.wslDistrosOfrecidas).toHaveBeenCalledWith();
    expect(nucleo.abrirCaracteristicasWindows).toHaveBeenCalledWith();
    expect(nucleo.wslCancelarReinicio).toHaveBeenCalledWith();
  });
});
