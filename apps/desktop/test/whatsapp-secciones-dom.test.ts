// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PANTALLAS, PESTANAS_TELEGRAM } from '../src/renderer/rutas';
import Telegram from '../src/renderer/vistas/Telegram.vue';

/** WhatsApp tiene las mismas secciones que Telegram, con su propio registro y sus eventos. */

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};

async function montar(ruta: string) {
  const canal = () => ({
    registro: vi.fn(async () => []),
    borrarRegistro: vi.fn(async () => undefined),
    eventos: vi.fn(async () => []),
  });
  const nunca = vi.fn(() => new Promise(() => undefined));
  const api = {
    whatsapp: { ...canal(), estado: nunca, conversacion: nunca },
    telegram: { ...canal(), estado: nunca },
    on: () => () => undefined,
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: PANTALLAS.find((x) => x.name === 'telegram')!.path,
        name: 'telegram',
        component: { render: () => null },
      },
      // El enlace «Manual» de la cabecera de Telegram.
      { path: '/ayuda/:capitulo?', name: 'ayuda', component: { render: () => null } },
    ],
  });
  await router.push(ruta);
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Telegram))),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, api, router };
}

describe('secciones de WhatsApp en Control remoto', () => {
  it('ofrece las seis secciones de Telegram y conserva /telegram/whatsapp', async () => {
    const { el, router } = await montar('/telegram/whatsapp');
    const pestanas = [...el.querySelectorAll('[data-subpestana]')].map((x) =>
      x.getAttribute('data-subpestana'),
    );
    expect(pestanas).toEqual([...PESTANAS_TELEGRAM]);
    expect(el.querySelector('[data-testid="whatsapp-panel"]')).not.toBeNull();
    (el.querySelector('[data-subpestana="conversacion"]') as HTMLElement).click();
    await esperar();
    expect(router.currentRoute.value.path).toBe('/telegram/whatsapp/conversacion');
  });

  it('Conversación y Eventos leen lo de WhatsApp, no lo de Telegram', async () => {
    const a = await montar('/telegram/whatsapp/conversacion');
    expect(a.api.whatsapp.registro).toHaveBeenCalled();
    expect(a.api.telegram.registro).not.toHaveBeenCalled();
    const b = await montar('/telegram/whatsapp/eventos');
    expect(b.api.whatsapp.eventos).toHaveBeenCalled();
    expect(b.api.telegram.eventos).not.toHaveBeenCalled();
  });

  it('Telegram sigue leyendo lo suyo', async () => {
    const { api, el } = await montar('/telegram/conversacion');
    expect(api.telegram.registro).toHaveBeenCalled();
    expect(api.whatsapp.registro).not.toHaveBeenCalled();
    expect(el.querySelector('[data-testid="remoto-compartido"]')).toBeNull();
  });
});
