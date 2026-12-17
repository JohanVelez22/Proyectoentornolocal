// @vitest-environment happy-dom
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SeccionSandboxSitio, {
  olvidarDisponibilidadSandbox,
} from '../src/renderer/componentes/SeccionSandboxSitio.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';
import type { Sitio } from '../src/shared/api';

/**
 * P1 (11-dic): la tarjeta del proyecto decía «No disponible» en un Windows Pro sin salida. Ahora
 * explica el motivo exacto y, si se puede activar, lleva a Herramientas › Windows Sandbox. En Home
 * no hay enlace (no hay nada que activar).
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  solicitudes.herramienta = null;
  olvidarDisponibilidadSandbox();
});

let router: ReturnType<typeof createRouter>;
async function montar(disp: Record<string, unknown>) {
  olvidarDisponibilidadSandbox();
  (window as unknown as { entorno: unknown }).entorno = {
    sandbox: { disponibilidad: vi.fn(async () => disp) },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const sitio = { id: 's1', nombre: 'Demo', dominio: 'demo.test' } as unknown as Sitio;
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(SeccionSandboxSitio, { sitio })),
      ),
  });
  const vacia = { render: () => null };
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: vacia },
      { path: '/herramientas', name: 'herramientas', component: vacia },
    ],
  });
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('.desplegar')).not.toBeNull());
  (el.querySelector('.desplegar') as HTMLButtonElement).click();
  for (let i = 0; i < 3; i++) await nextTick();
  return el;
}

describe('tarjeta del proyecto: Windows Sandbox sin activar', () => {
  it('Pro sin la característica: explica y ofrece «Activar en Herramientas»', async () => {
    const el = await montar({ disponible: false, motivo: 'no-activada', activable: true });
    expect(el.querySelector('[data-testid="sandbox-motivo"]')!.textContent).toBe(
      textos.r11.sandbox.motivos['no-activada'],
    );
    (el.querySelector('[data-testid="sandbox-ir-activar"]') as HTMLButtonElement).click();
    expect(solicitudes.herramienta).toBe('windowsSandbox');
    // Y va a la pantalla: antes solo quedaba pedido hasta entrar a Herramientas a mano.
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('herramientas'));
  });

  it('se abre al momento, aunque Windows aún no haya contestado', async () => {
    const el = await montar(new Promise(() => undefined) as never);
    expect(el.querySelector('[data-testid="sandbox-comprobando"]')!.textContent).toContain(
      textos.r11.sandbox.comprobando,
    );
  });

  it('Home: explica sin ofrecer activar', async () => {
    const el = await montar({ disponible: false, motivo: 'edicion-home', activable: false });
    expect(el.querySelector('[data-testid="sandbox-motivo"]')!.textContent).toBe(
      textos.r11.sandbox.motivos['edicion-home'],
    );
    expect(el.querySelector('[data-testid="sandbox-ir-activar"]')).toBeNull();
  });

  it('falta reiniciar: lo dice (no «no disponible» a secas)', async () => {
    const el = await montar({ disponible: false, motivo: 'reinicio-pendiente', activable: false });
    expect(el.querySelector('[data-testid="sandbox-motivo"]')!.textContent).toBe(
      textos.r11.sandbox.motivos['reinicio-pendiente'],
    );
  });
});
