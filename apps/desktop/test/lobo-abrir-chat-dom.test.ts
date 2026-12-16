// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoLobo, ResultadoLobo } from '../src/shared/api';
import Lobo from '../src/renderer/componentes/Lobo.vue';
import { useChat } from '../src/renderer/stores/chat';

// G3c: ante una pregunta ajena al programa, Zen-Pas ofrece «Abrir en el Chat». Sus reglas no cambian.

const ESTADO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [{ motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false }],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
};
const RECHAZADA: ResultadoLobo = {
  estado: 'rechazada',
  texto: '',
  rutas: [],
  fuentes: [],
  proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
  modelo: null,
  latenciaMs: 5,
  enmascarado: false,
};
const OK: ResultadoLobo = {
  ...RECHAZADA,
  estado: 'ok',
  texto: 'Pulse **Nueva base**.',
  modelo: 'llama3.2',
};

const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => globalThis.localStorage?.clear());
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

async function montar(respuesta: ResultadoLobo) {
  const lobo = {
    estado: vi.fn(async () => ESTADO),
    preguntar: vi.fn(async () => respuesta),
    cancelar: vi.fn(async () => undefined),
  };
  const chatApi = { enviar: vi.fn(), estado: vi.fn(), conversaciones: vi.fn() };
  (window as unknown as { entorno: unknown }).entorno = { lobo, chat: chatApi };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => null } },
      { path: '/ia/:pestana?', name: 'ia', component: { render: () => null } },
    ],
  });
  await router.push('/');
  const pinia = createPinia();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(Lobo);
  app.use(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await nextTick();
  return { el, lobo, chatApi, router, chat: useChat(pinia) };
}

async function preguntar(el: HTMLElement, texto: string): Promise<void> {
  el.querySelector<HTMLButtonElement>('button.lobito')!.click();
  await nextTick();
  const area = el.querySelector('textarea')!;
  area.value = texto;
  area.dispatchEvent(new Event('input', { bubbles: true }));
  area.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
  );
}

describe('Zen-Pas: «Abrir en el Chat» (G3c)', () => {
  it('ante una pregunta ajena al programa ofrece abrirla en el Chat, con su explicación', async () => {
    const { el } = await montar(RECHAZADA);
    await preguntar(el, '¿Cuál es la capital de Francia?');
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="lobo-abrir-chat"]')).not.toBeNull(),
    );
    expect(el.querySelector('.texto-rechazo')).not.toBeNull();
    expect(el.querySelector('.rechazo')?.textContent).toMatch(/Chat/);
  });

  it('al pulsarlo abre la pestaña Chat con la pregunta escrita, sin enviarla ni llevar contexto', async () => {
    const { el, router, chat, chatApi, lobo } = await montar(RECHAZADA);
    await preguntar(el, '¿Cuál es la capital de Francia?');
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="lobo-abrir-chat"]')).not.toBeNull(),
    );
    expect(lobo.preguntar).toHaveBeenCalledTimes(1);
    el.querySelector<HTMLButtonElement>('[data-testid="lobo-abrir-chat"]')!.click();
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/ia/chat'));
    expect(chat.borrador).toBe('¿Cuál es la capital de Francia?');
    expect(chat.actual).toBeNull();
    // Nada se manda solo, y Zen-Pas no vuelve a preguntar nada.
    expect(chatApi.enviar).not.toHaveBeenCalled();
    expect(lobo.preguntar).toHaveBeenCalledTimes(1);
    // El panel se cierra para dejar ver el Chat.
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('una respuesta normal de Zen-Pas no ofrece el botón', async () => {
    const { el } = await montar(OK);
    await preguntar(el, '¿Cómo creo una base?');
    await vi.waitFor(() => expect(el.querySelector('.respuesta')).not.toBeNull());
    expect(el.querySelector('[data-testid="lobo-abrir-chat"]')).toBeNull();
  });
});
