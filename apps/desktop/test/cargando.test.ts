// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Cargando from '../src/renderer/componentes/comun/Cargando.vue';
import { diccionarios } from '../src/renderer/i18n';

/** Espera común (ronda del 11 dic, P2, §2.5): sin parpadeo, con texto y avisando si tarda. */
const t = diccionarios.es.p2.carga;
let app: App | null = null;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  app?.unmount();
  app = null;
  document.body.replaceChildren();
  vi.useRealTimers();
});

function montar(props: Record<string, unknown>): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  app = createApp({ render: () => h(Cargando, props) });
  app.mount(el);
  return el;
}

describe('Cargando', () => {
  it('no enseña nada antes de 300 ms y luego el texto de lo que hace', async () => {
    const el = montar({ texto: 'Buscando…' });
    expect(el.querySelector('[data-cargando]')).toBeNull();
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(el.querySelector('[data-cargando]')!.textContent).toContain('Buscando…');
  });

  it('a los 15 s dice que tarda y ofrece Cancelar si se puede', async () => {
    const onCancelar = vi.fn();
    const el = montar({ cancelable: true, onCancelar });
    vi.advanceTimersByTime(15_000);
    await nextTick();
    expect(el.querySelector('[data-cargando-tarde]')!.textContent).toBe(t.tarde);
    el.querySelector('button')!.click();
    expect(onCancelar).toHaveBeenCalled();
  });

  it('los esqueletos usan el brillo suave y respetan «reducir movimiento»', () => {
    const css = readFileSync(join(__dirname, '..', 'src', 'renderer', 'estilos.css'), 'utf8');
    expect(css).toMatch(/\.n-skeleton \{[^}]*--wc-esqueleto-base/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.n-skeleton/);
  });
});
