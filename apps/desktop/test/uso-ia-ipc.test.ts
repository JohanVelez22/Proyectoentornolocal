import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { confirmadoUsoIa, filtroUsoIa } from '../src/main/validacion';
import { RUTAS_IPC } from '../src/shared/api';

// G2i: canales del historial de uso de IA. Solo cifras; borrar exige confirmación; exportar la ruta la elige el proceso principal.
const CANALES = ['ia.usoResumen', 'ia.usoExportar', 'ia.usoBorrar'];

function montar(ruta: string | null = null) {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    resumenUsoIa: vi.fn(async () => ({ totales: {} })),
    csvUsoIa: vi.fn(async () => 'a,b\n'),
    borrarUsoIa: vi.fn(async () => 3),
    eventos: { on: () => () => undefined, emit: vi.fn() },
  } as unknown as NucleoIpc & {
    resumenUsoIa: ReturnType<typeof vi.fn>;
    csvUsoIa: ReturnType<typeof vi.fn>;
    borrarUsoIa: ReturnType<typeof vi.fn>;
  };
  const guardarArchivo = vi.fn(async () => ruta);
  registrarIpc(nucleo, ipcMain, { isDestroyed: () => false, webContents: { send: vi.fn() } }, {
    guardarArchivo,
  } as never);
  const llamar = (c: string, ...a: unknown[]) =>
    canales.get(`entorno:${c}`)!({}, ...a) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: { codigo?: string };
    }>;
  return { nucleo, llamar, guardarArchivo };
}

const temporales: string[] = [];
afterEach(() => {
  for (const d of temporales.splice(0))
    rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('IPC del historial de uso de IA', () => {
  it('los canales están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(c);
      expect(preload).toContain(`'${c}'`);
    }
  });

  it('el filtro admite 7, 30 o 90 días y un origen conocido; lo demás se rechaza', () => {
    expect(filtroUsoIa({ dias: 7 })).toEqual({ dias: 7 });
    expect(filtroUsoIa({ dias: 90 })).toEqual({ dias: 90 });
    expect(() => filtroUsoIa({ dias: 365 })).toThrow();
    expect(filtroUsoIa({ dias: 30, origen: 'telegram' })).toEqual({ dias: 30, origen: 'telegram' });
    for (const malo of [
      null,
      'x',
      [],
      { dias: 5 },
      { dias: 7, origen: 'otro' },
      { dias: 7, extra: 1 },
      {},
    ]) {
      expect(() => filtroUsoIa(malo)).toThrow();
    }
  });

  it('el resumen pone la zona horaria desde el proceso principal, no desde la ventana', async () => {
    const { nucleo, llamar } = montar();
    const r = await llamar('ia.usoResumen', { dias: 7, origen: 'chat' });
    expect(r.ok).toBe(true);
    const arg = nucleo.resumenUsoIa.mock.calls[0]![0] as {
      dias: number;
      origen: string;
      desfaseMin: number;
    };
    expect(arg).toMatchObject({ dias: 7, origen: 'chat' });
    expect(arg.desfaseMin).toBe(-new Date().getTimezoneOffset());
    expect((await llamar('ia.usoResumen', { dias: 7, desfaseMin: 99 })).ok).toBe(false);
  });

  it('borrar sin confirmar no borra nada; confirmado devuelve cuántas había', async () => {
    const { nucleo, llamar } = montar();
    expect(() => confirmadoUsoIa(false)).toThrow();
    const sin = await llamar('ia.usoBorrar', undefined);
    expect(sin).toMatchObject({ ok: false, error: { codigo: 'ia.uso_sin_confirmar' } });
    expect(nucleo.borrarUsoIa).not.toHaveBeenCalled();
    expect(await llamar('ia.usoBorrar', true)).toMatchObject({ ok: true, valor: 3 });
  });

  it('exportar: si se cancela el diálogo no se escribe; la ruta la elige el proceso principal', async () => {
    const { nucleo, llamar, guardarArchivo } = montar(null);
    expect(await llamar('ia.usoExportar', 'chat')).toMatchObject({
      ok: true,
      valor: { guardado: false },
    });
    expect(nucleo.csvUsoIa).toHaveBeenCalledWith('chat');
    expect(guardarArchivo).toHaveBeenCalledWith('uso-ia-chat.csv', ['csv']);
    expect((await llamar('ia.usoExportar', 'inventado')).ok).toBe(false);
  });

  it('exportar: si se añade .csv y ese destino ya existe, no se escribe y el error es claro', async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'uso-ia-exp-'));
    temporales.push(dir);
    writeFileSync(path.join(dir, 'datos.csv'), 'previo');
    const { llamar } = montar(path.join(dir, 'datos'));
    expect(await llamar('ia.usoExportar')).toMatchObject({
      ok: false,
      error: { codigo: 'ia.uso_destino_existe' },
    });
    expect(readFileSync(path.join(dir, 'datos.csv'), 'utf8')).toBe('previo');
  });

  it('exportar: sin extensión y sin choque la añade; con .csv elegido (ya confirmado) sobrescribe', async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'uso-ia-exp-'));
    temporales.push(dir);
    const nueva = montar(path.join(dir, 'nuevo'));
    expect(await nueva.llamar('ia.usoExportar')).toMatchObject({ ok: true });
    expect(existsSync(path.join(dir, 'nuevo.csv'))).toBe(true);
    writeFileSync(path.join(dir, 'viejo.csv'), 'previo');
    const viejo = montar(path.join(dir, 'viejo.csv'));
    expect(await viejo.llamar('ia.usoExportar')).toMatchObject({ ok: true });
    expect(readFileSync(path.join(dir, 'viejo.csv'), 'utf8')).toBe('a,b\n');
  });
});
