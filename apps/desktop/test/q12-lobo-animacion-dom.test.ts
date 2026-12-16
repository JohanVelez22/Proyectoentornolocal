// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia, type Pinia } from 'pinia';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoLobo } from '../src/shared/api';
import Lobo from '../src/renderer/componentes/Lobo.vue';
import { usePreferencias } from '../src/renderer/stores/preferencias';

// Q12: el panel de Zen-Pas nace del botón del lobo y vuelve a él, y respeta «reducir movimiento» y
// «Mostrar animaciones».

const ESTADO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [{ motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false }],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
};

const montados: { app: App; el: HTMLElement }[] = [];
const matchMediaOriginal = window.matchMedia;

/** Simula la preferencia del sistema «reducir movimiento». */
function sistemaReduceMovimiento(reduce: boolean): void {
  window.matchMedia = ((consulta: string) => ({
    matches: reduce && consulta.includes('prefers-reduced-motion'),
    media: consulta,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
    onchange: null,
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  globalThis.localStorage?.clear();
  window.innerWidth = 1280;
  window.innerHeight = 800;
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  window.matchMedia = matchMediaOriginal;
});

async function montar(): Promise<{ el: HTMLElement; pinia: Pinia }> {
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
  const pinia = createPinia();
  const app = createApp(Lobo);
  app.use(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await nextTick();
  return { el, pinia };
}

const boton = (el: HTMLElement): HTMLButtonElement => el.querySelector('button.lobito')!;
const panel = (el: HTMLElement): HTMLElement | null => el.querySelector('section.panel');
const clases = (e: Element | null): string[] => [...(e?.classList ?? [])];

describe('panel de Zen-Pas: transición que nace del botón (Q12)', () => {
  it('con animaciones, al abrir lleva las clases de entrada y el foco va al campo de texto', async () => {
    sistemaReduceMovimiento(false);
    const { el } = await montar();
    boton(el).click();
    await nextTick();
    expect(clases(panel(el))).toContain('lobo-panel-enter-active');
    expect(clases(panel(el))).toContain('lobo-panel-enter-from');
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(el.querySelector('textarea'));
  });

  it('con animaciones, al cerrar lleva las clases de salida y el foco vuelve al botón', async () => {
    sistemaReduceMovimiento(false);
    const { el } = await montar();
    boton(el).click();
    await nextTick();
    await nextTick();
    el.querySelector<HTMLButtonElement>('button.cerrar')!.click();
    await nextTick();
    expect(clases(panel(el))).toContain('lobo-panel-leave-active');
    await nextTick();
    expect(document.activeElement).toBe(boton(el));
    await vi.waitFor(() => expect(panel(el)).toBeNull());
  });

  it('el lobo hace su gesto al abrir y lo termina al acabar la animación', async () => {
    sistemaReduceMovimiento(false);
    const { el } = await montar();
    expect(clases(boton(el))).not.toContain('gesto');
    boton(el).click();
    await nextTick();
    expect(clases(boton(el))).toContain('gesto');
    boton(el).dispatchEvent(new Event('animationend', { bubbles: true }));
    await nextTick();
    expect(clases(boton(el))).not.toContain('gesto');
  });

  it('si el sistema pide reducir el movimiento: sin clases de transición ni gesto, y se va al instante', async () => {
    sistemaReduceMovimiento(true);
    const { el } = await montar();
    boton(el).click();
    await nextTick();
    expect(panel(el)).not.toBeNull();
    expect(clases(panel(el)).filter((c) => c.startsWith('lobo-panel-'))).toEqual([]);
    expect(clases(boton(el))).not.toContain('gesto');
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(el.querySelector('textarea'));
    el.querySelector<HTMLButtonElement>('button.cerrar')!.click();
    await nextTick();
    await nextTick();
    expect(panel(el)).toBeNull();
    expect(document.activeElement).toBe(boton(el));
  });

  it('«Mostrar animaciones» las fuerza aunque el sistema pida reducir el movimiento', async () => {
    sistemaReduceMovimiento(true);
    const { el, pinia } = await montar();
    usePreferencias(pinia).animacionesForzadas = true;
    await nextTick();
    boton(el).click();
    await nextTick();
    expect(clases(panel(el))).toContain('lobo-panel-enter-active');
    expect(clases(boton(el))).toContain('gesto');
  });

  it('las curvas, las duraciones y el origen cumplen lo pedido', () => {
    const fuente = readFileSync(
      path.join(__dirname, '../src/renderer/componentes/Lobo.vue'),
      'utf8',
    );
    // Abrir: ease-out, 220 ms (entre 180 y 240); cerrar: ease-in, 180 ms.
    expect(fuente).toMatch(
      /\.lobo-panel-enter-active\s*\{[^}]*220ms cubic-bezier\(0\.16, 1, 0\.3, 1\)/,
    );
    expect(fuente).toMatch(
      /\.lobo-panel-leave-active\s*\{[^}]*180ms cubic-bezier\(0\.4, 0, 1, 1\)/,
    );
    // Escala 0.92 → 1, opacidad 0 → 1 y una ligera subida.
    expect(fuente).toMatch(
      /\.lobo-panel-enter-from,\s*\.lobo-panel-leave-to\s*\{[^}]*opacity: 0;[^}]*translateY\(var\(--subida\)\) scale\(0\.92\)/,
    );
    // El origen es el centro del botón, también con el panel debajo o a la izquierda.
    expect(fuente).toContain('transform-origin: var(--origen-x) var(--origen-y)');
    expect(fuente).toMatch(/\.panel-abajo \.panel\s*\{[^}]*--origen-y: -36px/);
    expect(fuente).toMatch(/\.panel-izquierda \.panel\s*\{[^}]*--origen-x: 28px/);
  });
});
