// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AsistenteNuevoProyecto from '../src/renderer/componentes/AsistenteNuevoProyecto.vue';

// G0: abrir «Nuevo proyecto» lanzaba `ReferenceError: Cannot access 'errorCreacion' before
// initialization` (el watch con `immediate` usaba refs declarados más abajo).
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.restoreAllMocks();
});

describe('AsistenteNuevoProyecto', () => {
  it('se abre ya visible sin error y pide las plantillas y las versiones', async () => {
    const lista = vi.fn(async () => []);
    const instalados = vi.fn(async () => []);
    (window as unknown as { entorno: unknown }).entorno = {
      plantillas: { lista },
      instalador: { instalados },
      servicios: { estados: vi.fn(async () => []) },
      sitios: { listar: vi.fn(async () => []), sufijo: vi.fn(async () => 'test') },
    };
    const errores: unknown[] = [];
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { render: () => null } }],
    });
    await router.push('/');
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () =>
            h(NDialogProvider, null, () => h(AsistenteNuevoProyecto, { show: true })),
          ),
        ),
    });
    app.config.errorHandler = (e) => errores.push(e);
    app.use(createPinia());
    app.use(router);
    app.mount(el);
    montados.push({ app, el });
    await nextTick();
    await nextTick();
    expect(errores.map(String)).toEqual([]);
    expect(lista).toHaveBeenCalled();
    expect(instalados).toHaveBeenCalled();
  });
});
