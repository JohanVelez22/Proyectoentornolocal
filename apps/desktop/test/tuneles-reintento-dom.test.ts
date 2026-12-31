// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createMemoryHistory, createRouter } from 'vue-router';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Tuneles from '../src/renderer/vistas/Tuneles.vue';
import { useSitios } from '../src/renderer/stores/sitios';
import { useTuneles } from '../src/renderer/stores/tuneles';
import { textos } from '../src/renderer/i18n';

// Seguimiento QA: un túnel de «Abrir al iniciar» caído muestra el aviso de reintento y «Reintentar ahora».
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

async function montar() {
  const reintentarAhora = vi.fn(async () => ({
    sitioId: 's1',
    estado: 'activo' as const,
    url: 'https://demo.midominio.com',
  }));
  const entorno = {
    on: vi.fn(() => () => undefined),
    compartir: { estado: vi.fn(async () => ({ fase: 'inactiva' })) },
    instalador: { instalados: vi.fn(async () => ['2026.10.1']) },
    inspector: { estado: vi.fn(async () => null) },
    tuneles: { reintentarAhora },
  };
  (window as unknown as { entorno: unknown }).entorno = entorno;

  const pinia = createPinia();
  setActivePinia(pinia);
  useSitios().aplicar([
    {
      id: 's1',
      nombre: 'Demo',
      dominio: 'demo.midominio.com',
      carpeta: 'C:/proyectos/demo',
      tipo: 'estatico',
      datosReales: false,
      tunel: {
        proveedor: 'cloudflare-nombre',
        nombre: 'wolf-dev',
        dominio: 'demo.midominio.com',
        abrirAlIniciar: true,
      },
    } as never,
  ]);
  useTuneles().aplicar({ sitioId: 's1', estado: 'error', url: null, reintentando: 'lento' });

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { template: '<div/>' } }],
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Tuneles))),
      ),
  });
  app.use(pinia);
  app.use(router);
  await router.isReady();
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { reintentarAhora };
}

describe('Tuneles: aviso de reintento de «Abrir al iniciar»', () => {
  it('muestra el aviso de reintento lento y el botón «Reintentar ahora»', async () => {
    await montar();
    expect(document.body.textContent).toContain(textos.tunel.reintentoLento);
    const botones = [...document.body.querySelectorAll<HTMLButtonElement>('button')];
    const reintentar = botones.find((b) => b.textContent?.includes(textos.tunel.reintentarAhora));
    expect(reintentar).toBeTruthy();
  });

  it('pulsar «Reintentar ahora» llama a api().tuneles.reintentarAhora con el sitio', async () => {
    const { reintentarAhora } = await montar();
    const botones = [...document.body.querySelectorAll<HTMLButtonElement>('button')];
    const reintentar = botones.find((b) => b.textContent?.includes(textos.tunel.reintentarAhora));
    reintentar!.click();
    await esperar();
    expect(reintentarAhora).toHaveBeenCalledWith('s1');
  });
});
