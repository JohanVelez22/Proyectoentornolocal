// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PromptTerminal from '../src/renderer/componentes/herramientas/PromptTerminal.vue';
import { diccionarios } from '../src/renderer/i18n';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montar(plataforma: string): Promise<HTMLElement> {
  Object.defineProperty(navigator, 'platform', { value: plataforma, configurable: true });
  (window as unknown as { entorno: unknown }).entorno = {
    sistema: { abrirUrl: vi.fn(), copiar: vi.fn() },
    herramientas: {
      ohMyPoshEstado: vi.fn(async () => ({
        instalado: false,
        integridad: 'ausente',
        version: null,
        versionOficial: '1.0.0',
        perfiles: [],
        fuenteNerd: 'no-detectada',
        politica: null,
      })),
    },
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(PromptTerminal))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return el;
}

describe('Prompt de terminal: «Detectar mi sistema»', () => {
  it('muestra el botón, qué sistema se detectó y ya no el rótulo «Este equipo»', async () => {
    const el = await montar('Win32');
    const boton = el.querySelector('[data-testid="prompt-detectar"]') as HTMLElement;
    expect(boton.textContent).toContain('Detectar mi sistema');
    expect(el.querySelector('[data-testid="prompt-detectado"]')!.textContent).toBe(
      'Sistema detectado: Windows',
    );
    const sueltos = [...el.querySelectorAll('span, button')].filter(
      (n) => (n.textContent ?? '').trim() === 'Este equipo',
    );
    expect(sueltos).toHaveLength(0);
  });

  it('el botón vuelve a elegir el sistema detectado tras elegir otro', async () => {
    const el = await montar('MacIntel');
    const radio = (v: string): HTMLInputElement =>
      el.querySelector(`[data-testid="prompt-sistema"] input[value="${v}"]`)!;
    expect(radio('macos').checked).toBe(true);
    radio('linux').click();
    await esperar();
    expect(radio('linux').checked).toBe(true);
    (el.querySelector('[data-testid="prompt-detectar"]') as HTMLElement).click();
    await esperar();
    expect(radio('macos').checked).toBe(true);
  });

  it('los textos existen en los 16 idiomas', () => {
    const ids = [
      'es',
      'en',
      'pt',
      'fr',
      'de',
      'it',
      'ru',
      'zh',
      'ja',
      'ko',
      'hi',
      'tr',
      'id',
      'pl',
      'nl',
      'uk',
    ] as const;
    for (const id of ids) {
      const t = diccionarios[id].herramientas.promptTerminal;
      expect(t.detectar.length, id).toBeGreaterThan(3);
      expect(t.detectarAyuda.length, id).toBeGreaterThan(10);
      expect(t.detectado('Windows'), id).toContain('Windows');
    }
  });
});
