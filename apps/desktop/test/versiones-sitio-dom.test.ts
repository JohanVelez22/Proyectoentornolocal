// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SeccionVersionesSitio from '../src/renderer/componentes/SeccionVersionesSitio.vue';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const sitio = {
  id: 's1',
  nombre: 'Api',
  dominio: 'api.test',
  carpeta: 'C:\\p\\api',
  tipo: 'laravel',
  php: '8.3',
  runtimes: {},
  procesos: [],
};

function entornoBase(extra: Record<string, unknown> = {}) {
  return {
    on: vi.fn(() => () => undefined),
    instalador: { instalados: vi.fn(async () => ['8.3', '8.4']) },
    runtimes: {
      proyecto: vi.fn(async () => ({ node: '20.11.0', avisos: [] })),
      instalados: vi.fn(async () => ['20.11.0', '22.3.0']),
    },
    sitios: {
      guardar: vi.fn(async () => ({ sitio, aplicar: { nginx: { ok: true, salida: '' } } })),
      alAbrir: vi.fn(async () => ({})),
    },
    procesos: {
      estados: vi.fn(async () => [{ id: 'proy-s1-vite', procesoId: 'vite', estado: 'encendido' }]),
      detener: vi.fn(async () => undefined),
      iniciar: vi.fn(async () => undefined),
    },
    primerosPasos: {
      reparar: vi.fn(async () => ({ pasos: [], comprobacion: { url: '', bloqueos: [] } })),
    },
    ...extra,
  };
}

async function montar(entorno: ReturnType<typeof entornoBase>) {
  const pinia = createPinia();
  setActivePinia(pinia);
  (window as unknown as { entorno: unknown }).entorno = entorno;
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => null } },
      { path: '/v/:servicio', name: 'servicios.versiones', component: { render: () => null } },
    ],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(SeccionVersionesSitio, { sitio: sitio as never })),
        ),
      ),
  });
  app.use(pinia).use(router);
  app.mount(el);
  montados.push({ app, el });
  return { el, router };
}

const q = (s: string): HTMLElement | null => document.querySelector(s);

async function abrir(): Promise<void> {
  q('[data-testid="versiones-desplegar"]')!.click();
  await vi.waitFor(() => expect(q('[data-testid="version-node"]')).not.toBeNull());
}

/** Elige como lo haría el desplegable: con su aviso de cambio (`update:value`). */
async function elegirNode(valor: string): Promise<void> {
  type Instancia = {
    type: { __name?: string };
    parent: Instancia | null;
    emit: (evento: string, valor: string) => void;
  };
  let instancia = (
    q('[data-testid="version-node"]') as unknown as { __vueParentComponent: Instancia }
  ).__vueParentComponent as Instancia | null;
  while (instancia && instancia.type.__name !== 'Desplegable') instancia = instancia.parent;
  instancia!.emit('update:value', valor);
  await nextTick();
}

describe('Versiones del proyecto', () => {
  it('muestra PHP y los lenguajes que usa, y Aplicar espera a un cambio', async () => {
    await montar(entornoBase());
    await abrir();
    expect(q('[data-testid="version-php"]')).not.toBeNull();
    expect(document.body.textContent).toContain('PHP 8.3');
    expect(document.body.textContent).toContain('Node.js 20.11.0');
    expect((q('[data-testid="versiones-aplicar"]') as HTMLButtonElement).disabled).toBe(true);
  });

  it('fijar otra versión guarda el sitio, reinicia los procesos y enciende lo necesario', async () => {
    const e = entornoBase();
    await montar(e);
    await abrir();
    await elegirNode('22.3.0');
    await vi.waitFor(() =>
      expect((q('[data-testid="versiones-aplicar"]') as HTMLButtonElement).disabled).toBe(false),
    );
    q('[data-testid="versiones-aplicar"]')!.click();
    await vi.waitFor(() => expect(e.sitios.alAbrir).toHaveBeenCalledWith('s1', true));
    const datos = (
      e.sitios.guardar.mock.calls as unknown as [{ runtimes: Record<string, string> }][]
    )[0]![0];
    expect(datos.runtimes).toEqual({ node: '22.3.0' });
    expect(e.procesos.detener).toHaveBeenCalledWith('s1', 'vite');
    expect(e.procesos.iniciar).toHaveBeenCalledWith('s1', 'vite');
  });

  it('si falla, el error se queda en la sección con «Reparar todo»', async () => {
    const e = entornoBase();
    e.sitios.guardar = vi.fn(async () => ({
      sitio,
      aplicar: { nginx: { ok: false, salida: 'nginx: [emerg] algo' } },
    }));
    await montar(e);
    await abrir();
    await elegirNode('22.3.0');
    q('[data-testid="versiones-aplicar"]')!.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('nginx: [emerg] algo'));
    q('[data-testid="versiones-reparar"]')!.click();
    await vi.waitFor(() => expect(e.primerosPasos.reparar).toHaveBeenCalledWith('s1'));
  });
});
