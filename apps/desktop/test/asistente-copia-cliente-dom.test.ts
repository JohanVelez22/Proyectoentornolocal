// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AsistenteCopiaCliente from '../src/renderer/componentes/AsistenteCopiaCliente.vue';
import type { Sitio } from '../src/shared/api';

// Parte 3 (1.0.2): el asistente «Nueva copia para un cliente» se abre con un proyecto de origen,
// muestra su dominio y deja listo «Crear la copia». No debe lanzar ningún error al montarse.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.restoreAllMocks();
});

const ORIGEN = {
  id: 's1',
  nombre: 'tienda',
  dominio: 'tienda.test',
  tipo: 'laravel',
  carpeta: 'C:\\Proyectos\\tienda',
  datosReales: false,
  confiado: true,
} as unknown as Sitio;

function montar(origen: Sitio | null) {
  const sufijo = vi.fn(async () => 'test');
  const carpeta = vi.fn(async () => ({ existe: false, ruta: '' }));
  (window as unknown as { entorno: unknown }).entorno = {
    sitios: { sufijo, listar: vi.fn(async () => []), porId: vi.fn() },
    primerosPasos: { carpeta },
    servicios: { estados: vi.fn(async () => []) },
  };
  const errores: unknown[] = [];
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { render: () => null } },
      { path: '/proyectos', name: 'proyectos', component: { render: () => null } },
    ],
  });
  void router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(AsistenteCopiaCliente, { show: true, origen })),
        ),
      ),
  });
  app.config.errorHandler = (e) => errores.push(e);
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return { errores, sufijo };
}

describe('AsistenteCopiaCliente', () => {
  it('se abre sin error y muestra el proyecto de origen', async () => {
    const { errores, sufijo } = montar(ORIGEN);
    await nextTick();
    await nextTick();
    expect(errores.map(String)).toEqual([]);
    expect(sufijo).toHaveBeenCalled();
    expect(document.querySelector('[data-origen]')?.textContent).toContain('tienda.test');
    // El botón de crear la copia está presente.
    expect(document.querySelector('[data-crear]')).not.toBeNull();
  });

  it('sin proyecto de origen no se rompe', async () => {
    const { errores } = montar(null);
    await nextTick();
    await nextTick();
    expect(errores.map(String)).toEqual([]);
  });
});
