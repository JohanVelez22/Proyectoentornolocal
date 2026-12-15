// @vitest-environment happy-dom
import { createApp, h, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import GuiaEntorno from '../src/renderer/componentes/GuiaEntorno.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';

/**
 * «Prepare su entorno» en Inicio (segunda pasada del 15 dic): con el equipo vacío, la guía de
 * pasos es lo principal. Lo hecho se marca (con texto para el lector, no solo color), el
 * siguiente queda señalado, el avance se dice en palabras y el botón abre el asistente.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  solicitudes.primerosPasos = false;
});
function montar(hechos: { servidor: boolean; stack: boolean; https: boolean; sitio: boolean }) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(GuiaEntorno, { hechos }) });
  app.mount(el);
  montados.push({ app, el });
  return el;
}
const paso = (el: HTMLElement, p: string): HTMLElement =>
  el.querySelector<HTMLElement>(`[data-guia-paso="${p}"]`)!;

describe('GuiaEntorno', () => {
  it('sin nada hecho: cuatro pasos, el primero señalado y el botón «Preparar mi entorno»', () => {
    const el = montar({ servidor: false, stack: false, https: false, sitio: false });
    expect(el.querySelectorAll('[data-guia-paso]')).toHaveLength(4);
    expect(el.querySelectorAll('[data-hecho="si"]')).toHaveLength(0);
    expect(paso(el, 'servidor').classList.contains('siguiente')).toBe(true);
    const barra = el.querySelector('[role="progressbar"]')!;
    expect(barra.getAttribute('aria-valuenow')).toBe('0');
    expect(barra.getAttribute('aria-valuemax')).toBe('4');
    expect(el.querySelector('[role="status"]')!.textContent).toContain('0');
    const boton = el.querySelector<HTMLElement>('[data-testid="guia-abrir"]')!;
    expect(boton.textContent).toContain(textos.primerosPasos.reabrir.vacioBoton);
    boton.click();
    expect(solicitudes.primerosPasos).toBe(true);
  });

  it('con dos pasos hechos: se marcan con texto, el tercero es el siguiente y el botón continúa', () => {
    const el = montar({ servidor: true, stack: true, https: false, sitio: false });
    for (const p of ['servidor', 'stack']) {
      expect(paso(el, p).dataset['hecho']).toBe('si');
      expect(paso(el, p).textContent).toContain(textos.primerosPasos.hecho);
      expect(paso(el, p).querySelector('svg')).not.toBeNull();
    }
    expect(paso(el, 'https').classList.contains('siguiente')).toBe(true);
    expect(paso(el, 'sitio').classList.contains('siguiente')).toBe(false);
    expect(el.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('2');
    expect(el.querySelector('[role="status"]')!.textContent).toMatch(/2.*4/);
    expect(el.querySelector('[data-testid="guia-abrir"]')!.textContent).toContain(
      textos.primerosPasos.continuar,
    );
  });
});
