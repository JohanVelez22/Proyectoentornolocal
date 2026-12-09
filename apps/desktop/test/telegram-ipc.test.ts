import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ErrorWolf } from '@pel/core';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

const CANALES = [
  'telegram.estado',
  'telegram.guardarToken',
  'telegram.borrarToken',
  'telegram.probar',
  'telegram.probarEnvio',
  'telegram.quitarWebhook',
  'telegram.activar',
  'telegram.aprobarChat',
  'telegram.rechazarPendiente',
  'telegram.desvincular',
  'telegram.configurar',
  'telegram.registro',
  'telegram.borrarRegistro',
];

const TOKEN = '123456789:AAHk3j_x9QwErTyUiOpAsDfGhJkLzXcVbNm';

function montar(conServicio = true) {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const servicio = {
    estado: vi.fn(async () => ({ activo: false })),
    guardarToken: vi.fn(async () => ({ id: 1, usuario: 'mi_bot', nombre: 'Mi bot' })),
    borrarToken: vi.fn(async () => undefined),
    probar: vi.fn(async () => ({ id: 1, usuario: 'mi_bot', nombre: 'Mi bot' })),
    activar: vi.fn(async () => undefined),
    aprobarChat: vi.fn(async () => undefined),
    rechazarPendiente: vi.fn(async () => undefined),
    desvincular: vi.fn(async () => undefined),
    configurar: vi.fn(async () => undefined),
    probarEnvio: vi.fn(async () => undefined),
    quitarWebhook: vi.fn(async () => undefined),
    registro: vi.fn(() => []),
    borrarRegistro: vi.fn(),
  };
  const nucleo = {
    eventos: { on: () => () => undefined },
    ia: { proveedor: vi.fn(async (id: string) => ({ id })) },
  } as unknown as NucleoIpc;
  registrarIpc(
    nucleo,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    {} as never,
    undefined,
    undefined,
    conServicio ? { telegram: servicio as never } : {},
  );
  const llamar = (canal: string, ...args: unknown[]) =>
    canales.get(`entorno:${canal}`)!({}, ...args) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: { codigo?: string; message?: string };
    }>;
  return { servicio, nucleo, llamar };
}

describe('IPC de Telegram', () => {
  it('los canales están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(c);
      expect(preload).toContain(`'${c}'`);
    }
  });

  it('sin servicio responde con un error y no revienta', async () => {
    const { llamar } = montar(false);
    const r = await llamar('telegram.estado');
    expect(r.ok).toBe(false);
  });

  it('guardarToken devuelve solo el bot y acota el texto', async () => {
    const { servicio, llamar } = montar();
    expect(await llamar('telegram.guardarToken', TOKEN)).toEqual({
      ok: true,
      valor: { usuario: 'mi_bot', nombre: 'Mi bot' },
    });
    expect(servicio.guardarToken).toHaveBeenCalledWith(TOKEN);
    for (const malo of ['', 5, null, undefined, 'x'.repeat(300)]) {
      expect((await llamar('telegram.guardarToken', malo)).ok, String(malo)).toBe(false);
    }
  });

  it('un error al guardar el token sale sin el token', async () => {
    const { servicio, llamar } = montar();
    servicio.guardarToken.mockRejectedValueOnce(
      new ErrorWolf('telegram.sin_red', `fallo en bot${TOKEN}/getMe`),
    );
    const r = await llamar('telegram.guardarToken', TOKEN);
    expect(r.ok).toBe(false);
    expect(r.error?.codigo).toBe('telegram.sin_red');
    expect(JSON.stringify(r)).not.toContain('AAHk3j');
  });

  it('aprobar y desvincular pasan el chat acotado y el «confirmado» tal cual al núcleo', async () => {
    const { servicio, llamar } = montar();
    await llamar('telegram.aprobarChat', 55, true);
    expect(servicio.aprobarChat).toHaveBeenCalledWith(55, true);
    await llamar('telegram.aprobarChat', 55, 'true');
    expect(servicio.aprobarChat).toHaveBeenLastCalledWith(55, 'true');
    for (const malo of ['55', 0, -3, 1.5, null, Number.MAX_SAFE_INTEGER + 2]) {
      expect((await llamar('telegram.aprobarChat', malo, true)).ok, String(malo)).toBe(false);
    }
    await llamar('telegram.desvincular', true);
    expect(servicio.desvincular).toHaveBeenCalledWith(true);
  });

  it('configurar solo acepta avisos de tipos conocidos, un proveedor que existe y claves cerradas', async () => {
    const { servicio, nucleo, llamar } = montar();
    expect(
      (
        await llamar('telegram.configurar', {
          avisos: { 'servicio-caido': false },
          proveedorIa: 'nube',
          nubeAceptada: false,
        })
      ).ok,
    ).toBe(true);
    expect(servicio.configurar).toHaveBeenCalledWith({
      avisos: { 'servicio-caido': false },
      proveedorIa: 'nube',
      nubeAceptada: false,
    });
    expect(nucleo.ia.proveedor).toHaveBeenCalledWith('nube');
    expect((await llamar('telegram.configurar', { proveedorIa: null })).ok).toBe(true);
    for (const malo of [
      { avisos: { inventado: true } },
      { avisos: { doctor: 'si' } },
      { token: TOKEN },
      { proveedorIa: '../x' },
      { nubeAceptada: 'si' },
      [],
      null,
    ]) {
      expect((await llamar('telegram.configurar', malo)).ok, JSON.stringify(malo)).toBe(false);
    }
  });

  it('Q9: mensaje de prueba sin argumentos (el destino lo fija el núcleo) y webhook con «confirmado» tal cual', async () => {
    const { servicio, llamar } = montar();
    expect((await llamar('telegram.probarEnvio', 99, 'otro chat')).ok).toBe(true);
    expect(servicio.probarEnvio).toHaveBeenCalledWith();
    await llamar('telegram.quitarWebhook', true);
    expect(servicio.quitarWebhook).toHaveBeenCalledWith(true);
    await llamar('telegram.quitarWebhook', 'true');
    expect(servicio.quitarWebhook).toHaveBeenLastCalledWith('true');
  });

  it('Q9: configurar acepta el modo de voz y el id de la voz (acotados); el núcleo valida la lista', async () => {
    const { servicio, llamar } = montar();
    expect(
      (await llamar('telegram.configurar', { respuestaVoz: 'siempre', vozRespuesta: 'es_ES-x' }))
        .ok,
    ).toBe(true);
    expect(servicio.configurar).toHaveBeenLastCalledWith({
      respuestaVoz: 'siempre',
      vozRespuesta: 'es_ES-x',
    });
    expect((await llamar('telegram.configurar', { vozRespuesta: null })).ok).toBe(true);
    for (const malo of [
      { respuestaVoz: 7 },
      { respuestaVoz: '' },
      { vozRespuesta: 'x'.repeat(81) },
      { vozRespuesta: 3 },
    ]) {
      expect((await llamar('telegram.configurar', malo)).ok, JSON.stringify(malo)).toBe(false);
    }
  });
});
