// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Monta Servicios entero y cambia de pestaña y de versión: suelta tarda ≈ 8 s y con la máquina
// cargada (otras suites en paralelo) pasaba de 20 s. Margen propio para no fallar por carga.
vi.setConfig({ testTimeout: 60_000 });

// QA final (I6): estando ya en Servicios › PHP, ir a la misma ruta con ?pestana=xdebug no cambiaba
// de pestaña (la vista no se vuelve a montar con otra consulta).
vi.mock('../src/renderer/componentes/EditorIni.vue', () => ({ default: { render: () => null } }));
vi.mock('../src/renderer/componentes/ListaExtensiones.vue', () => ({
  default: { render: () => null },
}));
vi.mock('../src/renderer/componentes/PanelXdebugRama.vue', () => ({
  default: { render: () => null },
}));

const montados: App[] = [];
afterEach(() => {
  for (const a of montados.splice(0)) a.unmount();
  document.body.replaceChildren();
});

const espera = async () => {
  for (let i = 0; i < 8; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 5));
  }
};

describe('Servicios › PHP sigue la consulta', () => {
  it('cambia de pestaña y de versión sin volver a montarse', async () => {
    (window as unknown as { entorno: unknown }).entorno = {
      instalador: { instalados: vi.fn(async () => ['8.3', '8.4']) },
      on: vi.fn(() => () => undefined),
    };
    const Php = (await import('../src/renderer/vistas/Php.vue')).default;
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/servicios/php', name: 'servicios.php', component: Php },
        { path: '/servicios/versiones/:servicio?', name: 'servicios.versiones', component: Php },
        { path: '/ayuda/:capitulo?', name: 'ayuda', component: Php },
      ],
    });
    await router.push('/servicios/php');
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(RouterView))),
        ),
    });
    app.use(createPinia()).use(router).mount(el);
    montados.push(app);
    await espera();
    const activa = () => el.querySelector('.n-tabs-tab--active')?.textContent?.trim() ?? '';
    const inicial = activa();
    expect(inicial).not.toBe('');
    await router.push('/servicios/php?rama=8.3&pestana=xdebug');
    await espera();
    expect(activa()).toMatch(/Xdebug/);
    expect(el.textContent).toContain('PHP 8.3');
    await router.push('/servicios/php?pestana=ini');
    await espera();
    expect(activa()).toBe(inicial);
  }, 20_000);
});
