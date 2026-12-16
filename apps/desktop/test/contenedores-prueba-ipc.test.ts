import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

type Manejador = (evento: unknown, ...args: unknown[]) => unknown;
type Resultado = { ok: boolean; valor?: unknown; error?: { codigo?: string; mensaje?: string } };

/**
 * Contenedor de prueba de la guía (ronda del 11 dic, P3): el canal solo admite el motor (lista
 * cerrada) y exige la confirmación exacta; la imagen la fija el núcleo, nunca la ventana.
 */
function montarIpc() {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  const contenedores = {
    pruebaHecha: vi.fn(async () => true),
    probar: vi.fn(async () => ({ imagen: 'quay.io/podman/hello:latest', lineas: ['hola'] })),
  };
  registrarIpc(
    { eventos: { on: () => () => undefined }, contenedores } as unknown as NucleoIpc,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: () => undefined } },
    {
      elegirCarpeta: vi.fn(),
      elegirArchivo: vi.fn(),
      abrirUrl: vi.fn(),
      abrirGrabadora: vi.fn(),
      abrirCarpeta: vi.fn(),
      copiar: vi.fn(),
      version: vi.fn(),
      guardarArchivo: vi.fn(),
      elegirArchivos: vi.fn(),
    },
    () => true,
  );
  const llamar = async (ruta: string, ...a: unknown[]) =>
    (await canales.get(`entorno:${ruta}`)!({}, ...a)) as Resultado;
  return { contenedores, llamar, canales };
}

describe('IPC del contenedor de prueba (P3)', () => {
  it('las rutas existen', () => {
    const { canales } = montarIpc();
    for (const r of ['contenedores.pruebaHecha', 'contenedores.probar']) {
      expect(RUTAS_IPC).toContain(r);
      expect(canales.has(`entorno:${r}`)).toBe(true);
    }
  });

  it('pruebaHecha solo admite un motor de la lista', async () => {
    const { contenedores, llamar } = montarIpc();
    expect(await llamar('contenedores.pruebaHecha', 'podman')).toMatchObject({
      ok: true,
      valor: true,
    });
    expect(contenedores.pruebaHecha).toHaveBeenCalledWith('podman');
    for (const malo of ['nerdctl', '', null, undefined, 3, { motor: 'docker' }]) {
      expect((await llamar('contenedores.pruebaHecha', malo)).ok, String(malo)).toBe(false);
    }
    expect(contenedores.pruebaHecha).toHaveBeenCalledTimes(1);
  });

  it('probar exige «true» exacto y no deja elegir la imagen', async () => {
    const { contenedores, llamar } = montarIpc();
    for (const mala of [undefined, false, 'true', 1, { confirmado: true }]) {
      expect((await llamar('contenedores.probar', 'docker', mala)).ok, String(mala)).toBe(false);
    }
    expect((await llamar('contenedores.probar', 'otro', true)).ok).toBe(false);
    expect(contenedores.probar).not.toHaveBeenCalled();
    const r = await llamar('contenedores.probar', 'docker', true, 'evil/imagen:latest');
    expect(r.ok).toBe(true);
    // Al núcleo solo llegan el motor y la confirmación: un tercer argumento se ignora.
    expect(contenedores.probar).toHaveBeenCalledWith('docker', true);
  });
});
