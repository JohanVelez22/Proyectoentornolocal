// @vitest-environment happy-dom
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it } from 'vitest';
import TarjetaProyecto from '../src/renderer/componentes/TarjetaProyecto.vue';
import { useHttps } from '../src/renderer/stores/https';
import { useModoAislado } from '../src/renderer/stores/modoAislado';
import type { Sitio } from '../src/shared/api';

/**
 * Ronda 1.0.2: en modo aislado instalar la autoridad de certificados se deniega (iría al almacén
 * REAL de Windows, no a la carpeta de prueba), así que la tarjeta NO ofrece el botón de un clic
 * «Instalar autoridad»: solo podría fallar. Fuera de aislado, con la CA sin instalar, sí lo ofrece.
 */

// Puente `window.entorno` de dos niveles: `api().espacio.metodo(...)` devuelve una promesa a
// undefined y `api().on(...)` una función de baja. `envolver` (api.ts) trata toda función como
// método, así que los espacios de nombres deben ser OBJETOS y solo las hojas, funciones. Basta
// para que el `onMounted` de la tarjeta no reviente; el estado que importa se fija en los stores.
function puente(): unknown {
  const metodo = (): Promise<undefined> => Promise.resolve(undefined);
  const espacio = new Proxy({}, { get: (_t, p) => (p === 'then' ? undefined : metodo) });
  return new Proxy(
    {},
    {
      get(_t, p) {
        if (p === 'then') return undefined;
        if (p === 'on') return () => () => undefined;
        return espacio;
      },
    },
  );
}

const sitio = (extra: Partial<Sitio> = {}): Sitio =>
  ({
    id: 'tienda',
    nombre: 'Tienda',
    dominio: 'tienda.test',
    alias: [],
    carpeta: 'C:/p/tienda',
    tipo: 'laravel',
    php: '8.3',
    https: true,
    puertoProxy: null,
    runtimes: {},
    procesos: [],
    ...extra,
  }) as unknown as Sitio;

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(aislado: boolean): Promise<Pinia> {
  const pinia = createPinia();
  setActivePinia(pinia);
  (window as unknown as { entorno: unknown }).entorno = puente();
  // CA creada pero NO instalada y puerto libre: es justo el caso «reparable de un clic».
  useHttps(pinia).estado = { caCreada: true, caInstalada: false, puerto: 443, ocupadoPor: null };
  useModoAislado(pinia).aislado = aislado;
  const pagina = { render: () => null };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['inicio', 'proyectos', 'herramientas', 'ajustes', 'agentes'].map((name) => ({
      path: name === 'inicio' ? '/' : `/${name}`,
      name,
      component: pagina,
    })),
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(TarjetaProyecto, { sitio: sitio() })),
        ),
      ),
  });
  app.use(pinia).use(router);
  app.mount(el);
  montados.push({ app, el });
  for (let i = 0; i < 8; i++) {
    await nextTick();
    await Promise.resolve();
  }
  return pinia;
}

const boton = (): HTMLElement | null => document.querySelector('[data-testid="https-instalar-ca"]');

describe('Tarjeta de proyecto: botón «Instalar autoridad» y modo aislado', () => {
  it('fuera de aislado, con la CA sin instalar, ofrece el botón de un clic', async () => {
    await montar(false);
    expect(boton()).not.toBeNull();
  });

  it('en modo aislado NO ofrece el botón (instalar la CA se denegaría)', async () => {
    await montar(true);
    expect(boton()).toBeNull();
  });
});
