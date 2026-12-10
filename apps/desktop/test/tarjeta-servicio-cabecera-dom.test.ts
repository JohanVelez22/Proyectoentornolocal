// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoServicio } from '../src/shared/api';
import TarjetaServicio from '../src/renderer/componentes/TarjetaServicio.vue';

/**
 * Cabecera de la tarjeta de servicio: el nombre ocupa todo el ancho (sin chocar con el estado,
 * que va en la fila de debajo con la versión) y un servicio externo no repite «(externo)».
 */
const montados: { app: App; el: HTMLElement }[] = [];

beforeEach(() => {
  const api = {
    servicios: { estados: vi.fn(async () => []) },
    config: { leer: vi.fn(async () => ({ servicios: { datos: {}, php: { autoIniciar: [] } } })) },
    on: vi.fn(() => () => undefined),
  };
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

function montar(servicio: EstadoServicio): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const router = createRouter({ history: createMemoryHistory(), routes: [] });
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(TarjetaServicio, { servicio })),
        ),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return el;
}

const servicio = (extra: Partial<EstadoServicio>): EstadoServicio => ({
  id: 'phpmyadmin',
  nombre: 'phpMyAdmin',
  categoria: 'herramientas',
  version: null,
  estado: 'apagado',
  puertos: [],
  pid: null,
  ...extra,
});

describe('TarjetaServicio › cabecera', () => {
  it('el estado va en la fila de la versión, dentro del bloque del título', () => {
    const el = montar(servicio({}));
    const titulo = el.querySelector('.cabeza > .titulo')!;
    expect(titulo.querySelector('h3')!.textContent).toBe('phpMyAdmin');
    expect(titulo.querySelector('.fila-estado .version')).not.toBeNull();
    expect(titulo.querySelector('.fila-estado [role="status"]')).not.toBeNull();
    // No queda ningún estado como hermano del título (donde se pisaba con el nombre).
    expect(el.querySelector('.cabeza > [role="status"]')).toBeNull();
  });

  it('un servicio externo no repite «(externo)» en el nombre y deja el completo como ayuda', () => {
    const el = montar(
      servicio({ id: 'mysql-externo', nombre: 'MySQL (externo)', estado: 'externo' }),
    );
    const h3 = el.querySelector('h3')!;
    expect(h3.textContent).toBe('MySQL');
    expect(h3.getAttribute('title')).toContain('MySQL (');
    expect(el.querySelector('.fila-estado [role="status"]')!.getAttribute('aria-label')).toBe(
      'Externo',
    );
  });
});
