// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia } from 'pinia';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Lobo from '../src/renderer/componentes/Lobo.vue';
import {
  INCLINACION_MAX,
  inclinacionSuave,
  puntoDeMirada,
} from '../src/renderer/utilidades/arrastreLobo';

// G0: animación sutil al arrastrar a Lobo.
describe('cálculo de la inclinación y de la mirada', () => {
  it('se inclina hacia donde va, con tope y suavizado', () => {
    expect(inclinacionSuave(0, 10)).toBeGreaterThan(0);
    expect(inclinacionSuave(0, -10)).toBeLessThan(0);
    let v = 0;
    for (let i = 0; i < 40; i++) v = inclinacionSuave(v, 500);
    expect(v).toBeLessThanOrEqual(INCLINACION_MAX);
    expect(v).toBeGreaterThan(INCLINACION_MAX - 0.5);
    expect(inclinacionSuave(0, 0)).toBe(0);
  });

  it('los ojos miran hacia el lado del movimiento; sin movimiento, al puntero', () => {
    expect(puntoDeMirada(100, 100, 5, 0).x).toBeGreaterThan(300);
    expect(puntoDeMirada(100, 100, 0, -5).y).toBeLessThan(0);
    expect(puntoDeMirada(100, 100, 0, 0)).toEqual({ x: 100, y: 100 });
  });
});

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

async function montar() {
  (window as unknown as { entorno: unknown }).entorno = {
    lobo: {
      estado: vi.fn(async () => ({ local: { disponible: true, modelo: 'x' }, proveedores: [] })),
      preguntar: vi.fn(),
      cancelar: vi.fn(),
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

const evento = (tipo: string, x: number, y: number): PointerEvent =>
  new PointerEvent(tipo, { clientX: x, clientY: y, button: 0, bubbles: true, pointerId: 1 });

beforeEach(() => {
  window.innerWidth = 1280;
  window.innerHeight = 800;
});

describe('Lobo al arrastrarlo', () => {
  it('al agarrarlo crece, al moverlo gira como un péndulo y al soltarlo rebota y se endereza', async () => {
    const el = await montar();
    const b = el.querySelector<HTMLButtonElement>('button.lobito')!;
    const giro = el.querySelector<HTMLElement>('[data-testid="lobo-giro"]')!;
    const angulo = (): number =>
      parseFloat(/rotate\((-?[\d.]+)deg\)/.exec(giro.style.transform)?.[1] ?? '0');
    // Agarrado por el borde izquierdo (x = 590 es el borde del botón de 56 px).
    b.getBoundingClientRect = () => ({ left: 590, top: 580, width: 56, height: 56 }) as DOMRect;
    b.dispatchEvent(evento('pointerdown', 592, 600));
    await nextTick();
    expect(b.classList.contains('agarrado')).toBe(true);
    b.dispatchEvent(evento('pointermove', 640, 600));
    // El primer movimiento arranca el bucle; los siguientes (una sacudida) lo hacen girar.
    await new Promise((r) => setTimeout(r, 40));
    b.dispatchEvent(evento('pointermove', 760, 600));
    await new Promise((r) => setTimeout(r, 30));
    b.dispatchEvent(evento('pointermove', 780, 600));
    await vi.waitFor(() => expect(Math.abs(angulo())).toBeGreaterThan(0.1), { timeout: 2000 });
    expect(giro.style.transformOrigin).toMatch(/px/);
    b.dispatchEvent(evento('pointerup', 640, 600));
    await nextTick();
    expect(b.classList.contains('agarrado')).toBe(false);
    expect(b.classList.contains('rebote')).toBe(true);
    // Se balancea y vuelve recto (el bucle se detiene solo).
    await vi.waitFor(() => expect(angulo()).toBe(0), { timeout: 6000 });
  });

  it('un simple clic (sin arrastrar) no hace rebotar', async () => {
    const el = await montar();
    const b = el.querySelector<HTMLButtonElement>('button.lobito')!;
    b.dispatchEvent(evento('pointerdown', 600, 600));
    b.dispatchEvent(evento('pointerup', 600, 600));
    await nextTick();
    expect(b.classList.contains('rebote')).toBe(false);
  });

  it('con «reducir movimiento» solo cambia el brillo: sin escala, inclinación ni rebote', () => {
    const vue = readFileSync(path.join(__dirname, '../src/renderer/componentes/Lobo.vue'), 'utf8');
    const css = vue.slice(vue.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(css).toMatch(/\.lobito\.agarrado\s*\{[^}]*transform:\s*none/);
    expect(css).toMatch(/\.lobito\.rebote\s*\{[^}]*animation:\s*none/);
    // El brillo (filter) sigue definido para lo agarrado fuera del bloque de movimiento reducido.
    const normal = vue.slice(0, vue.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(normal).toMatch(/\.lobito\.agarrado\s*\{[^}]*filter:[^;]*0\.95/);
  });
});
