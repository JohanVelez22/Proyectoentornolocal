import { describe, expect, it, vi } from 'vitest';
import {
  registrarIpc,
  type GrabacionIpc,
  type IpcMainLike,
  type NucleoIpc,
  type VentanaLike,
} from '../src/main/ipc';
import { ErrorWolf } from '@pel/core';
import { registrarIpcGrabadora, type ServicioGrabacion } from '../src/main/grabacion';
import { CANALES_GRABADORA } from '../src/shared/grabacion';
import { RUTAS_IPC } from '../src/shared/api';

// Rutas `grabacion.*` de la ventana principal y canales de las ventanas de la grabadora (G2g),
// con un núcleo y un servicio falsos: nada graba ni abre ventanas.

type Manejador = (evento: unknown, ...args: unknown[]) => unknown;

const SISTEMA = {
  elegirCarpeta: vi.fn(),
  elegirArchivo: vi.fn(),
  abrirUrl: vi.fn(),
  abrirGrabadora: vi.fn(),
  abrirCarpeta: vi.fn(),
  copiar: vi.fn(),
  version: vi.fn(async () => '1'),
  guardarArchivo: vi.fn(async () => null),
  elegirArchivos: vi.fn(async () => []),
};
const VENTANA: VentanaLike = {
  isDestroyed: () => false,
  webContents: { send: () => undefined },
};

function preparar() {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = {
    handle: (canal, fn) => void canales.set(canal, fn as Manejador),
  };
  const nucleo = {
    eventos: { on: () => () => undefined },
    guardarGrabacionConfig: vi.fn(async (c: object) => ({ ...c, fps: 30 })),
  } as unknown as NucleoIpc;
  const grabacion = {
    estadoUi: vi.fn(async () => ({ disponible: true })),
    fuentes: vi.fn(async () => []),
    elegirArea: vi.fn(async () => true),
    microfonos: vi.fn(async () => []),
    iniciar: vi.fn(async () => undefined),
    ordenar: vi.fn(async () => undefined),
    guardar: vi.fn(async () => null),
    copiarRuta: vi.fn(async () => undefined),
    abrirCarpeta: vi.fn(async () => undefined),
    reabrirVista: vi.fn(async () => undefined),
    descartar: vi.fn(async () => undefined),
  } as unknown as GrabacionIpc;
  registrarIpc(nucleo, ipcMain, VENTANA, SISTEMA, undefined, undefined, { grabacion });
  const llamar = (ruta: string, ...a: unknown[]): unknown =>
    canales.get(`entorno:${ruta}`)!({}, ...a);
  return { llamar, canales, grabacion };
}

describe('rutas grabacion.* de la ventana principal (G2g)', () => {
  it('todas las rutas declaradas tienen manejador', () => {
    const t = preparar();
    for (const r of RUTAS_IPC.filter((x) => x.startsWith('grabacion.'))) {
      expect(t.canales.has(`entorno:${r}`), r).toBe(true);
    }
  });

  it('iniciar pasa el origen validado y la confirmación tal cual', async () => {
    const t = preparar();
    await t.llamar('grabacion.iniciar', { tipo: 'pantalla', id: 'screen:1:0' }, true);
    expect(t.grabacion.iniciar).toHaveBeenLastCalledWith(
      { tipo: 'pantalla', id: 'screen:1:0' },
      true,
    );
    await t.llamar('grabacion.iniciar', { tipo: 'area', id: 'ignorado' }, 'si');
    expect(t.grabacion.iniciar).toHaveBeenLastCalledWith({ tipo: 'area' }, 'si');
    const malos = [
      null,
      'x',
      { tipo: 'pantalla' },
      { tipo: 'otra', id: 'a' },
      { tipo: 'ventana', id: '' },
    ];
    for (const malo of malos) {
      expect(await t.llamar('grabacion.iniciar', malo, true), JSON.stringify(malo)).toMatchObject({
        ok: false,
      });
    }
    expect(t.grabacion.iniciar).toHaveBeenCalledTimes(2);
  });

  it('guardarConfig exige un objeto plano y lo valida el núcleo', async () => {
    const t = preparar();
    expect(await t.llamar('grabacion.guardarConfig', { fps: 60 })).toEqual({
      ok: true,
      valor: { fps: 30 },
    });
    for (const malo of [null, 'x', 5, [1]]) {
      expect(await t.llamar('grabacion.guardarConfig', malo)).toMatchObject({ ok: false });
    }
  });

  it('ordenar, guardar y el resto pasan por el servicio', async () => {
    const t = preparar();
    await t.llamar('grabacion.ordenar', 'detener');
    expect(t.grabacion.ordenar).toHaveBeenCalledWith('detener');
    await t.llamar('grabacion.guardar');
    await t.llamar('grabacion.copiarRuta');
    await t.llamar('grabacion.abrirCarpeta');
    await t.llamar('grabacion.verVistaPrevia');
    await t.llamar('grabacion.descartar');
    expect(t.grabacion.descartar).toHaveBeenCalledOnce();
  });

  it('sin servicio de grabación, leer dice que no está disponible y iniciar falla', async () => {
    const canales = new Map<string, Manejador>();
    registrarIpc(
      { eventos: { on: () => () => undefined } } as unknown as NucleoIpc,
      { handle: (c, f) => void canales.set(c, f as Manejador) },
      VENTANA,
      SISTEMA,
    );
    const leer = (await canales.get('entorno:grabacion.leer')!({})) as {
      valor: { disponible: boolean };
    };
    expect(leer.valor.disponible).toBe(false);
    expect(
      await canales.get('entorno:grabacion.iniciar')!({}, { tipo: 'area' }, true),
    ).toMatchObject({ ok: false });
  });
});

describe('canales de las ventanas de la grabadora (G2g)', () => {
  function canalesGrabadora(over: { grab?: boolean; vista?: boolean } = {}) {
    const m = new Map<string, Manejador>();
    const servicio = {
      esGrabadora: () => over.grab ?? false,
      esVistaPrevia: () => over.vista ?? false,
      preparacion: vi.fn(() => ({ fase: 'preparando' })),
      trozo: vi.fn(async () => undefined),
      reportar: vi.fn(async () => undefined),
      ordenDesdeIndicador: vi.fn(async () => undefined),
      dispositivos: vi.fn(async () => undefined),
      datosVista: vi.fn(() => ({ url: 'wolf-grab://grabacion/x' })),
      guardar: vi.fn(async () => null),
      copiarRuta: vi.fn(async () => undefined),
      abrirCarpeta: vi.fn(async () => undefined),
      descartar: vi.fn(async () => undefined),
      cerrarVista: vi.fn(),
    } as unknown as ServicioGrabacion;
    registrarIpcGrabadora({ handle: (c, f) => void m.set(c, f) }, servicio);
    return { m, servicio };
  }
  const marco = (): unknown => {
    const mainFrame = {};
    return { sender: { mainFrame }, senderFrame: mainFrame };
  };

  it('registra exactamente sus canales de invocación', () => {
    const { m } = canalesGrabadora();
    const esperados = Object.entries(CANALES_GRABADORA)
      .filter(([k]) => k !== 'orden' && k !== 'estado')
      .map(([, v]) => v)
      .sort();
    expect([...m.keys()].sort()).toEqual(esperados);
  });

  it('con la regla de la ventana principal, el marco tiene que mostrar una página de la app', () => {
    const m = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const servicio = {
      esGrabadora: () => true,
      esVistaPrevia: () => true,
      preparacion: vi.fn(() => ({ fase: 'preparando' })),
    } as unknown as ServicioGrabacion;
    registrarIpcGrabadora(
      { handle: (c, f) => void m.set(c, f) },
      servicio,
      (url) => typeof url === 'string' && url.startsWith('file:///app/'),
    );
    const evento = (url?: string): unknown => {
      const mainFrame = url === undefined ? {} : { url };
      return { sender: { mainFrame }, senderFrame: mainFrame };
    };
    const preparar = m.get(CANALES_GRABADORA.preparar)!;
    expect(() => preparar(evento('https://otra.test/'))).toThrow(/Origen no permitido/);
    expect(() => preparar(evento())).toThrow(/Origen no permitido/);
    expect(preparar(evento('file:///app/index.html#/grabadora'))).toEqual({ fase: 'preparando' });
  });

  it('el indicador solo responde a su página y a su marco principal', () => {
    const { m, servicio } = canalesGrabadora({ grab: true });
    expect(m.get(CANALES_GRABADORA.preparar)!(marco())).toEqual({ fase: 'preparando' });
    expect(() => m.get(CANALES_GRABADORA.preparar)!({ sender: {} })).toThrow(/Origen no permitido/);
    expect(() =>
      m.get(CANALES_GRABADORA.preparar)!({ sender: { mainFrame: {} }, senderFrame: {} }),
    ).toThrow(/Origen no permitido/);
    void m.get(CANALES_GRABADORA.trozo)!(marco(), new Uint8Array([1]));
    expect(servicio.trozo).toHaveBeenCalled();
    const otra = canalesGrabadora({ grab: false });
    for (const c of ['preparar', 'trozo', 'reportar', 'ordenar'] as const) {
      expect(() => otra.m.get(CANALES_GRABADORA[c])!(marco()), c).toThrow(/Origen no permitido/);
    }
  });

  it('la vista previa solo responde a su página; el indicador no puede guardar ni descartar', () => {
    const v = canalesGrabadora({ vista: true });
    void v.m.get(CANALES_GRABADORA.vistaGuardar)!(marco());
    void v.m.get(CANALES_GRABADORA.vistaDescartar)!(marco());
    expect(v.servicio.guardar).toHaveBeenCalled();
    expect(v.servicio.descartar).toHaveBeenCalled();
    const g = canalesGrabadora({ grab: true });
    const solo = [
      'vistaGuardar',
      'vistaCopiarRuta',
      'vistaAbrirCarpeta',
      'vistaDescartar',
      'vistaCerrar',
    ] as const;
    for (const c of solo) {
      expect(() => g.m.get(CANALES_GRABADORA[c])!(marco()), c).toThrow(/Origen no permitido/);
    }
  });

  it('los canales de la vista previa devuelven {ok, valor} o {ok:false, error con código}, como la ventana principal', async () => {
    const v = canalesGrabadora({ vista: true });
    expect(await v.m.get(CANALES_GRABADORA.vistaGuardar)!(marco())).toEqual({
      ok: true,
      valor: null,
    });
    vi.mocked(v.servicio.guardar).mockRejectedValueOnce(
      new ErrorWolf('grabacion.destino_existe', 'Ya existe un archivo con ese nombre.'),
    );
    expect(await v.m.get(CANALES_GRABADORA.vistaGuardar)!(marco())).toEqual({
      ok: false,
      error: {
        mensaje: 'Ya existe un archivo con ese nombre.',
        codigo: 'grabacion.destino_existe',
      },
    });
    vi.mocked(v.servicio.descartar).mockRejectedValueOnce(new Error('boom'));
    expect(await v.m.get(CANALES_GRABADORA.vistaDescartar)!(marco())).toEqual({
      ok: false,
      error: { mensaje: 'boom' },
    });
    // Un origen no permitido sigue siendo un rechazo, no un resultado.
    const otra = canalesGrabadora({ vista: false });
    expect(() => otra.m.get(CANALES_GRABADORA.vistaGuardar)!(marco())).toThrow(
      /Origen no permitido/,
    );
  });
});
