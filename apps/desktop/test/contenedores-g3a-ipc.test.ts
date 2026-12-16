import { describe, expect, it, vi } from 'vitest';
import {
  registrarIpc,
  SeguimientosContenedores,
  type IpcMainLike,
  type NucleoIpc,
} from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

type Manejador = (evento: unknown, ...args: unknown[]) => unknown;
type Resultado = { ok: boolean; valor?: unknown; error?: { codigo?: string; mensaje?: string } };

const ID = 'a1b2c3d4e5f6';
const IMAGEN = 'nginx:latest';
const HUELLA = 'ab12'.repeat(16);

function montarIpc() {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  const dejar = vi.fn();
  const nucleo = {
    eventos: { on: () => () => undefined },
    contenedores: {
      imagenes: vi.fn(async () => []),
      volumenes: vi.fn(async () => []),
      uso: vi.fn(async () => []),
      eliminar: vi.fn(async () => undefined),
      quitarImagen: vi.fn(async () => undefined),
      proyectosCompose: vi.fn(async () => []),
      estadoCompose: vi.fn(async () => ({})),
      accionCompose: vi.fn(async () => undefined),
      seguirLogs: vi.fn(async () => dejar),
      seguirLogsCompose: vi.fn(async () => dejar),
    },
  };
  registrarIpc(
    nucleo as unknown as NucleoIpc,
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
  return { nucleo, llamar, canales, dejar };
}

describe('IPC de contenedores (G3a)', () => {
  it('las rutas nuevas existen', () => {
    const { canales } = montarIpc();
    for (const r of [
      'contenedores.imagenes',
      'contenedores.volumenes',
      'contenedores.uso',
      'contenedores.eliminar',
      'contenedores.quitarImagen',
      'contenedores.composeProyectos',
      'contenedores.composeEstado',
      'contenedores.composeAccion',
      'contenedores.composeSeguir',
      'contenedores.composeDejar',
    ]) {
      expect(RUTAS_IPC).toContain(r);
      expect(canales.has(`entorno:${r}`)).toBe(true);
    }
  });

  it('no existe ninguna ruta para borrar volúmenes, crear contenedores ni ejecutar dentro de uno', () => {
    for (const r of RUTAS_IPC.filter((x) => x.startsWith('contenedores.'))) {
      expect(r).not.toMatch(/volumen.*(borrar|quitar|eliminar|prune)|run|exec|crear|prune/i);
    }
  });

  it('borrar un contenedor y quitar una imagen exigen confirmacion === true', async () => {
    const { nucleo, llamar } = montarIpc();
    for (const conf of [undefined, false, 'true', 1, {}]) {
      const a = await llamar('contenedores.eliminar', 'docker', ID, conf);
      const b = await llamar('contenedores.quitarImagen', 'docker', IMAGEN, conf);
      expect(a.error?.codigo).toBe('contenedores.sin_confirmar');
      expect(b.error?.codigo).toBe('contenedores.sin_confirmar');
    }
    expect(nucleo.contenedores.eliminar).not.toHaveBeenCalled();
    expect(nucleo.contenedores.quitarImagen).not.toHaveBeenCalled();
    expect((await llamar('contenedores.eliminar', 'podman', ID, true)).ok).toBe(true);
    expect(nucleo.contenedores.eliminar).toHaveBeenCalledWith('podman', ID, true);
    expect((await llamar('contenedores.quitarImagen', 'docker', IMAGEN, true)).ok).toBe(true);
    expect(nucleo.contenedores.quitarImagen).toHaveBeenCalledWith('docker', IMAGEN, true);
  });

  it('rechaza motores, ids, imágenes, proyectos y acciones inválidos sin llamar al núcleo', async () => {
    const { nucleo, llamar } = montarIpc();
    for (const motor of ['lxc', '', null, 7]) {
      expect((await llamar('contenedores.imagenes', motor)).ok).toBe(false);
      expect((await llamar('contenedores.volumenes', motor)).ok).toBe(false);
      expect((await llamar('contenedores.uso', motor)).ok).toBe(false);
    }
    for (const id of ['-f', 'a b', 'a;b', '$(x)', '', 7]) {
      expect((await llamar('contenedores.eliminar', 'docker', id, true)).ok).toBe(false);
    }
    for (const img of ['-f', '--all', 'a b', 'x;y', '$(id)', '', 5, null]) {
      expect((await llamar('contenedores.quitarImagen', 'docker', img, true)).ok).toBe(false);
    }
    for (const p of ['-x', 'a b', 'a;b', '', 'x'.repeat(101), 3]) {
      expect((await llamar('contenedores.composeEstado', 'docker', p)).ok).toBe(false);
      expect(
        (await llamar('contenedores.composeAccion', 'docker', p, 'levantar', true, HUELLA)).ok,
      ).toBe(false);
      expect((await llamar('contenedores.composeSeguir', 'docker', p)).ok).toBe(false);
    }
    for (const a of ['borrar', 'down -v', 'run', '', null]) {
      expect((await llamar('contenedores.composeAccion', 'docker', 'p1', a, true, HUELLA)).ok).toBe(
        false,
      );
    }
    expect(nucleo.contenedores.eliminar).not.toHaveBeenCalled();
    expect(nucleo.contenedores.quitarImagen).not.toHaveBeenCalled();
    expect(nucleo.contenedores.estadoCompose).not.toHaveBeenCalled();
    expect(nucleo.contenedores.accionCompose).not.toHaveBeenCalled();
    expect(nucleo.contenedores.seguirLogsCompose).not.toHaveBeenCalled();
  });

  it('levantar y bajar exigen confirmacion === true', async () => {
    const { nucleo, llamar } = montarIpc();
    for (const accion of ['levantar', 'bajar']) {
      for (const conf of [undefined, false, 'si', 1]) {
        const r = await llamar('contenedores.composeAccion', 'docker', 'p1', accion, conf, HUELLA);
        expect(r.error?.codigo).toBe('contenedores.sin_confirmar');
      }
    }
    expect(nucleo.contenedores.accionCompose).not.toHaveBeenCalled();
    expect(
      (await llamar('contenedores.composeAccion', 'docker', 'p1', 'bajar', true, HUELLA)).ok,
    ).toBe(true);
    expect(nucleo.contenedores.accionCompose).toHaveBeenCalledWith(
      'docker',
      'p1',
      'bajar',
      true,
      HUELLA,
    );
  });

  it('levantar y bajar exigen la huella del estado visto (sha256 en hexadecimal)', async () => {
    const { nucleo, llamar } = montarIpc();
    for (const huella of [undefined, '', 'abc', 'Z'.repeat(64), 'a'.repeat(63), 5, null, {}]) {
      const r = await llamar(
        'contenedores.composeAccion',
        'docker',
        'p1',
        'levantar',
        true,
        huella,
      );
      expect(r.ok).toBe(false);
    }
    expect(nucleo.contenedores.accionCompose).not.toHaveBeenCalled();
  });

  it('los registros de compose y los de un contenedor son seguimientos distintos', async () => {
    const s = new SeguimientosContenedores();
    const sueltas: ReturnType<typeof vi.fn>[] = [];
    const nueva = async () => {
      const f = vi.fn();
      sueltas.push(f);
      return f;
    };
    const n = {
      contenedores: { seguirLogs: vi.fn(nueva), seguirLogsCompose: vi.fn(nueva) },
    } as unknown as NucleoIpc;
    const emisor = {};
    await s.seguir(n, emisor, 'docker', 'p1');
    await s.seguir(n, emisor, 'docker', 'p1', true);
    expect(s.cuantos(emisor)).toBe(2);
    expect(n.contenedores.seguirLogs).toHaveBeenCalledWith('docker', 'p1');
    expect(n.contenedores.seguirLogsCompose).toHaveBeenCalledWith('docker', 'p1');
    s.dejar(emisor, 'docker', 'p1', true);
    await Promise.resolve();
    expect(sueltas[1]).toHaveBeenCalledTimes(1);
    expect(sueltas[0]).not.toHaveBeenCalled();
    expect(s.cuantos(emisor)).toBe(1);
  });
});
