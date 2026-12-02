// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia } from 'pinia';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EstadoLobo } from '../src/shared/api';
import Lobo from '../src/renderer/componentes/Lobo.vue';
import { resolverTema, variablesDe } from '../src/renderer/tema';

/**
 * Bug de la ronda: con el chat del lobo ABIERTO, cambiar de tema no cambiaba el panel hasta
 * cerrarlo y abrirlo (copiaba los colores del body al abrirse). Ahora el panel usa las variables
 * CSS vivas del tema: al cambiar de tema (App.vue reescribe las variables en <html>) el mismo panel
 * ya abierto se pinta con los colores nuevos, sin volver a montarse.
 */
const ESTADO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
};
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.documentElement.removeAttribute('style');
});

/** Lo que haría App.vue al cambiar de tema: reescribir las variables en <html>. */
function aplicarTema(id: Parameters<typeof resolverTema>[0]): void {
  for (const [k, v] of Object.entries(variablesDe(resolverTema(id)))) {
    document.documentElement.style.setProperty(k, v);
  }
}

/** Resuelve `var(--x)` contra <html> como haría el navegador (happy-dom no lo hace). */
function resolver(valor: string): string {
  const m = /^var\((--[\w-]+)\)$/.exec(valor.trim());
  return m ? document.documentElement.style.getPropertyValue(m[1]!).trim() : valor;
}

async function montar(): Promise<HTMLElement> {
  (window as unknown as { entorno: unknown }).entorno = {
    lobo: {
      estado: vi.fn(async () => ESTADO),
      preguntar: vi.fn(),
      cancelar: vi.fn(async () => undefined),
    },
  };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', name: 'inicio', component: { render: () => null } }],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(Lobo);
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

describe('el chat del lobo sigue al tema estando abierto', () => {
  it('cambiar de tema con el panel abierto cambia su fondo y su texto al instante', async () => {
    aplicarTema('claro');
    const el = await montar();
    el.querySelector<HTMLButtonElement>('button.lobito')!.click();
    await nextTick();
    const panel = el.querySelector<HTMLElement>('.lobo')!;
    const fondo = (): string => resolver(panel.style.getPropertyValue('--lobo-fondo'));
    const texto = (): string => resolver(panel.style.getPropertyValue('--lobo-texto'));
    expect(fondo()).toBe(resolverTema('claro').pagina);
    expect(texto()).toBe(resolverTema('claro').texto);

    // Cambio de tema con el panel abierto: el mismo panel, sin cerrarlo.
    aplicarTema('dracula');
    await nextTick();
    expect(el.querySelector('.lobo')).toBe(panel);
    expect(fondo()).toBe(resolverTema('dracula').pagina);
    expect(texto()).toBe(resolverTema('dracula').texto);

    aplicarTema('atardecer');
    expect(fondo()).toBe(resolverTema('atardecer').pagina);
  });

  it('ni el lobo ni la pestaña Chat copian colores del body (eso dejaba el tema viejo)', () => {
    for (const f of ['Lobo.vue', 'PestanaChat.vue']) {
      const src = readFileSync(
        path.join(__dirname, '..', 'src', 'renderer', 'componentes', f),
        'utf8',
      );
      expect(src, f).not.toContain('getComputedStyle(document.body)');
      expect(src, f).toContain('COLORES_PANEL_TEMA');
    }
  });
});
