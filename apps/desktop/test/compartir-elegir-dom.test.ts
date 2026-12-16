// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Compartir from '../src/renderer/componentes/herramientas/Compartir.vue';

// F33: elegir una carpeta dentro de AppData se aceptaba y solo al pulsar «Compartir…» salía el
// rechazo. Ahora el núcleo la valida al elegirla.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(vista: () => Promise<unknown>) {
  const api = {
    compartir: {
      elegir: vi.fn(async () => 'C:\\Users\\ana\\AppData\\Local\\x'),
      vista: vi.fn(vista),
      estado: vi.fn(async () => ({ fase: 'inactiva' })),
      accesos: vi.fn(async () => []),
    },
    compartirFtp: { estado: vi.fn(async () => ({ fase: 'inactiva' })) },
    on: vi.fn(() => () => undefined),
    tuneles: { estadoToken: vi.fn(async () => ({ configurada: false })) },
    sistema: { copiar: vi.fn() },
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Compartir))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await nextTick();
  return { el, api };
}

const elegirCarpeta = (el: HTMLElement): HTMLButtonElement =>
  [...el.querySelectorAll('button')].find((b) =>
    b.textContent?.includes('Elegir carpeta'),
  ) as HTMLButtonElement;

describe('Compartir: validar al elegir', () => {
  it('una carpeta que el núcleo rechaza no queda elegida', async () => {
    const { el, api } = await montar(async () => {
      throw Object.assign(new Error('x'), {
        codigo: 'compartir.datos_programas',
        datos: {},
      });
    });
    elegirCarpeta(el).click();
    await vi.waitFor(() => expect(api.compartir.vista).toHaveBeenCalled());
    await nextTick();
    await nextTick();
    expect(el.textContent).not.toContain('AppData');
  });

  it('una carpeta válida queda elegida', async () => {
    const { el, api } = await montar(async () => ({
      ruta: 'C:\\Publica',
      real: 'C:\\Publica',
      tipo: 'carpeta',
      difiere: false,
    }));
    elegirCarpeta(el).click();
    await vi.waitFor(() => expect(api.compartir.vista).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(el.textContent).toContain('AppData'));
  });
});
