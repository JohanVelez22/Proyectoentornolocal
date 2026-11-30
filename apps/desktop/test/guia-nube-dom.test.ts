// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GuiaNube from '../src/renderer/componentes/GuiaNube.vue';
import type { EstadoOmniRoute } from '../src/shared/api';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

const base: EstadoOmniRoute = {
  instalado: false,
  version: null,
  escuchando: false,
  puerto: 20128,
  urlBase: 'http://127.0.0.1:20128/v1',
};

async function montar(
  estado: EstadoOmniRoute | Error,
  proveedores: unknown[] = [],
  eventos: Record<string, (...a: unknown[]) => void> = {},
) {
  const ia = {
    detectarOmniRoute: vi.fn(async () => {
      if (estado instanceof Error) throw estado;
      return estado;
    }),
    proveedores: vi.fn(async () => proveedores),
    guardarProveedor: vi.fn(async (c: unknown) => [
      ...proveedores,
      { ...(c as object), clave: {} },
    ]),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    ia,
    sistema: { abrirUrl: vi.fn(async () => undefined) },
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(GuiaNube, { proveedores: proveedores as never, ...eventos } as never),
          ),
        ),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  for (let i = 0; i < 4; i++) await nextTick();
  return { ia, el };
}

const anadir = (): HTMLButtonElement | null =>
  document.body.querySelector<HTMLButtonElement>('[data-testid="omniroute-anadir"]');

describe('GuiaNube (G1b)', () => {
  it('explica qué es un proveedor y una API key y presenta las tres opciones', async () => {
    await montar(base);
    const guia = document.body.querySelector('[data-testid="guia-nube"]')!;
    expect(guia.textContent).toContain('API key');
    expect(guia.textContent).toContain('cifrada');
    expect(guia.querySelector('[data-testid="guia-openrouter"]')).not.toBeNull();
    expect(guia.querySelector('[data-testid="guia-nvidia"]')!.textContent).toContain(
      'https://integrate.api.nvidia.com/v1',
    );
    expect(guia.querySelector('[data-testid="guia-omniroute"]')!.textContent).toContain(
      'http://127.0.0.1:20128/v1',
    );
  });

  it('si OmniRoute no está ni instalado ni en marcha, enseña cómo instalarlo y no ofrece añadirlo', async () => {
    await montar(base);
    const o = document.body.querySelector('[data-testid="guia-omniroute"]')!.textContent!;
    expect(o).toContain('npm install -g omniroute');
    expect(o).toContain('WolfCore Dev no lo arranca');
    expect(anadir()).toBeNull();
  });

  it('instalado y en marcha: ofrece añadirlo y, al pulsar, guarda el proveedor local sin clave', async () => {
    const alAnadir = vi.fn();
    const { ia } = await montar(
      { ...base, instalado: true, version: '3.8.54', escuchando: true },
      [],
      { onAnadido: alAnadir },
    );
    expect(document.body.textContent).toContain('3.8.54');
    expect(document.body.textContent).toContain('Hay algo escuchando');
    anadir()!.click();
    for (let i = 0; i < 5; i++) await nextTick();
    expect(ia.guardarProveedor).toHaveBeenCalledTimes(1);
    expect(ia.guardarProveedor.mock.calls[0]![0]).toEqual({
      id: 'omniroute',
      tipo: 'compatible',
      nombre: 'OmniRoute',
      urlBase: 'http://127.0.0.1:20128/v1',
      modelo: null,
    });
  });

  it('con el proveedor ya añadido no repite el botón y lo dice', async () => {
    await montar({ ...base, escuchando: true }, [
      { id: 'omniroute', tipo: 'compatible', urlBase: 'http://127.0.0.1:20128/v1' },
    ]);
    expect(anadir()).toBeNull();
    expect(document.body.textContent).toContain('ya está en su lista');
  });

  it('un fallo al detectar no rompe la guía', async () => {
    await montar(new Error('x'));
    expect(document.body.querySelector('[data-testid="guia-nube"]')).not.toBeNull();
    expect(anadir()).toBeNull();
  });

  it('detectar solo lee: la guía no llama a nada que arranque o instale', async () => {
    const { ia } = await montar({ ...base, instalado: true });
    expect(Object.keys(ia).sort()).toEqual([
      'detectarOmniRoute',
      'guardarProveedor',
      'proveedores',
    ]);
    expect(ia.detectarOmniRoute).toHaveBeenCalledTimes(1);
    expect(ia.guardarProveedor).not.toHaveBeenCalled();
  });
});
