// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SaludDiscos from '../src/renderer/componentes/herramientas/SaludDiscos.vue';

// Mientras se lee con permisos de administrador no se puede pulsar «Actualizar»: su lectura (sin
// administrador) llega después y borraba los datos recién leídos.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

describe('Salud de discos: lectura de administrador', () => {
  it('«Actualizar» espera a que termine la lectura de administrador', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const saludDiscos = vi.fn(async () => ({
      discos: [],
      leidoEn: '2026-12-15T12:00:00.000Z',
      conAdmin: false,
    }));
    (window as unknown as { entorno: unknown }).entorno = {
      on: () => () => undefined,
      herramientas: {
        saludDiscos,
        saludDiscosAdmin: () => new Promise((r) => (terminar = r)),
        formatoUnidades: async () => [],
        eventosDisco: async () => [],
      },
    };
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(SaludDiscos))),
        ),
    });
    app.use(createPinia());
    app.mount(el);
    montados.push({ app, el });
    await vi.waitFor(() => expect(saludDiscos).toHaveBeenCalledTimes(1));
    await nextTick();
    await nextTick();

    const actualizar = el.querySelector<HTMLButtonElement>('[data-testid="discos-actualizar"]')!;
    const admin = el.querySelector<HTMLButtonElement>('[data-testid="discos-admin"]')!;
    expect(actualizar.disabled).toBe(false);
    admin.click();
    await nextTick();
    expect(actualizar.disabled).toBe(true);
    actualizar.click();
    await nextTick();
    expect(saludDiscos).toHaveBeenCalledTimes(1);
    terminar({ discos: [], leidoEn: '2026-12-15T12:00:01.000Z', conAdmin: true });
    await vi.waitFor(() => expect(actualizar.disabled).toBe(false));
  });
});
