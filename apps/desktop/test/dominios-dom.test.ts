// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createMemoryHistory, createRouter } from 'vue-router';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Dominios from '../src/renderer/vistas/Dominios.vue';
import { useSitios } from '../src/renderer/stores/sitios';
import { useTuneles } from '../src/renderer/stores/tuneles';
import { textos } from '../src/renderer/i18n';

// Parte 2 (1.0.2): la pantalla global de dominios lista los proyectos publicables, nunca los de
// datos reales, y ofrece el aviso de reintento lento con «Reintentar ahora».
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
  const fijarAbrirAlIniciar = vi.fn(async () => undefined);
  const entorno = {
    on: vi.fn(() => () => undefined),
    tuneles: {
      cuentaCloudflare: vi.fn(async () => ({ disponible: true, conectada: true })),
      reintentarAhora,
      fijarAbrirAlIniciar,
    },
  };
  (window as unknown as { entorno: unknown }).entorno = entorno;

  const pinia = createPinia();
  setActivePinia(pinia);
  useSitios().aplicar([
    {
      id: 's1',
      nombre: 'Demo',
      dominio: 'demo.midominio.com',
      tipo: 'estatico',
      datosReales: false,
      tunel: {
        proveedor: 'cloudflare-nombre',
        nombre: 'wolf-dev',
        dominio: 'demo.midominio.com',
        abrirAlIniciar: false,
      },
    },
    { id: 's2', nombre: 'Rápido', dominio: 'rapido.test', tipo: 'estatico', datosReales: false },
    {
      id: 's3',
      nombre: 'Diamantes',
      dominio: 'diamantes.test',
      tipo: 'laravel',
      datosReales: true,
      tunel: { proveedor: 'cloudflare-nombre', nombre: 'dia', dominio: 'diamantes.test' },
    },
  ] as never);
  const tuneles = useTuneles();
  tuneles.aplicar({ sitioId: 's1', estado: 'error', url: null, reintentando: 'lento' });

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div/>' } },
      { path: '/proyectos', name: 'proyectos', component: { template: '<div/>' } },
      { path: '/tuneles', name: 'tuneles', component: { template: '<div/>' } },
    ],
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Dominios))),
      ),
  });
  app.use(pinia);
  app.use(router);
  await router.isReady();
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { reintentarAhora, fijarAbrirAlIniciar };
}

describe('Dominios: pantalla global', () => {
  it('lista los proyectos publicables y nunca los de datos reales', async () => {
    await montar();
    expect(document.body.textContent).toContain('Demo');
    expect(document.body.textContent).toContain('Rápido');
    expect(document.body.textContent).not.toContain('Diamantes');
  });

  it('muestra el aviso de reintento lento y «Reintentar ahora» llama a la API', async () => {
    const { reintentarAhora } = await montar();
    expect(document.body.textContent).toContain(textos.tunel.reintentoLento);
    const boton = [...document.body.querySelectorAll<HTMLButtonElement>('button')].find((b) =>
      b.textContent?.includes(textos.tunel.reintentarAhora),
    );
    expect(boton).toBeTruthy();
    boton!.click();
    await esperar();
    expect(reintentarAhora).toHaveBeenCalledWith('s1');
  });

  it('el proyecto de dominio propio muestra el interruptor «Abrir al iniciar»', async () => {
    await montar();
    expect(document.body.querySelector('.n-switch')).toBeTruthy();
  });
});
