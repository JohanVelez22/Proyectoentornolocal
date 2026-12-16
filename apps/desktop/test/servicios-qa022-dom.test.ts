// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Servicios from '../src/renderer/vistas/Servicios.vue';
import { diccionarios } from '../src/renderer/i18n';

/**
 * QA 0.2.2: R-01 (Servicios sin nada instalado: un solo estado vacío, sin «Iniciar/Detener todo»
 * ni «No hay nada pendiente») y R-02 (tarjetas de Complementos con el esqueleto de las demás).
 */
const { estadoServicios, vacio } = vi.hoisted(() => ({
  vacio: (nombre: string) => async () => {
    const { defineComponent, h: crear } = await import('vue');
    return {
      __esModule: true,
      default: defineComponent({
        name: nombre,
        render: () => crear('div', { 'data-doble': nombre }),
      }),
    };
  },
  estadoServicios: {
    cargado: true,
    instaladosListos: true,
    nadaInstalado: true,
    externos: [] as unknown[],
    grupos: [] as unknown[],
    visibles: [] as unknown[],
    resumen: { porArrancar: 0, encendidos: 0 },
    cargarPreferencias: async () => undefined,
  },
}));
vi.mock('../src/renderer/stores/servicios', async () => {
  const { reactive: r } = await import('vue');
  const tienda = r(estadoServicios);
  return { useServicios: () => tienda };
});
vi.mock('../src/renderer/componentes/SeccionSinInstalar.vue', vacio('SeccionSinInstalar'));
vi.mock('../src/renderer/componentes/SeccionLenguajes.vue', vacio('SeccionLenguajes'));
vi.mock('../src/renderer/componentes/VersionesServicio.vue', vacio('VersionesServicio'));
vi.mock('../src/renderer/componentes/TarjetaServicio.vue', vacio('TarjetaServicio'));
vi.mock('../src/renderer/vistas/Php.vue', vacio('Php'));
vi.mock('../src/renderer/componentes/TarjetaHerramienta.vue', vacio('TarjetaHerramienta'));

const es = diccionarios.es;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montar(
  componente: Component,
  props: Record<string, unknown> = {},
  api: Record<string, unknown> = {},
): Promise<HTMLElement> {
  (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined, ...api };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/servicios', name: 'servicios', component: { render: () => null } },
      {
        path: '/servicios/versiones/:servicio?',
        name: 'servicios.versiones',
        component: { render: () => null },
      },
      { path: '/servicios/php', name: 'servicios.php', component: { render: () => null } },
      { path: '/ayuda/:capitulo?', name: 'ayuda', component: { render: () => null } },
    ],
  });
  await router.push('/servicios');
  await router.isReady();
  const pinia = createPinia();
  setActivePinia(pinia);
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente, props))),
      ),
  });
  app.use(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return el;
}

describe('Servicios sin nada instalado (R-01)', () => {
  it('solo el estado vacío: sin «Iniciar/Detener todo» ni «No hay nada pendiente»', async () => {
    Object.assign(estadoServicios, { nadaInstalado: true, externos: [] });
    const el = await montar(Servicios);
    expect(el.textContent).toContain(es.estadosVacios.serviciosVacio.titulo);
    expect(el.querySelector('[data-testid="acciones-servicios"]')).toBeNull();
    expect(el.textContent).not.toContain(es.servicios.sinParaEncenderTodo);
    expect(el.textContent).not.toContain(es.acciones.iniciarTodo);
  });

  // Convención cambiada el 15 dic (segunda pasada): un botón que no puede hacer nada ya no se
  // pinta apagado con su motivo en un tooltip; simplemente no está. Sin nada encendido no hay
  // «Detener todo», y si tampoco hay nada que encender, una línea lo dice.
  it('con servicios instalados vuelven las acciones; «Detener todo» solo si hay algo encendido', async () => {
    Object.assign(estadoServicios, {
      nadaInstalado: false,
      grupos: [{ categoria: 'web', servicios: [] }],
    });
    const el = await montar(Servicios);
    expect(el.querySelector('[data-testid="acciones-servicios"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="detener-todo"]')).toBeNull();
    expect(el.querySelector('button:disabled')).toBeNull();
    Object.assign(estadoServicios, { nadaInstalado: true, grupos: [] });
  });
});
