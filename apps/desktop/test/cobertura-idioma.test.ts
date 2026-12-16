// @vitest-environment happy-dom
import { createApp, h, nextTick } from 'vue';
import { createPinia } from 'pinia';
import { NNotificationProvider } from 'naive-ui';
import { describe, expect, it } from 'vitest';
import SelectorIdioma from '../src/renderer/componentes/SelectorIdioma.vue';
import { diccionarios, fuentes } from '../src/renderer/i18n';
import { porcentajeTraducido } from '../src/renderer/utilidades/coberturaIdioma';

/** QA 0.2.2, I-02: los idiomas parciales dicen cuánto está traducido y que el resto va en inglés. */
describe('cobertura de un idioma parcial', () => {
  it('cuenta hojas presentes frente a las de referencia', () => {
    const base = { a: 'x', b: { c: 'y', d: 'z' }, e: (n: number) => `${n}` };
    expect(porcentajeTraducido(base, base)).toBe(100);
    expect(porcentajeTraducido(base, { a: 'x', b: { c: 'y' } })).toBe(50);
    expect(porcentajeTraducido(base, {})).toBe(0);
  });

  it('un idioma parcial real queda entre 1 y 99 %', () => {
    const vi = porcentajeTraducido(diccionarios.es, fuentes.vi);
    expect(vi).toBeGreaterThan(0);
    expect(vi).toBeLessThan(100);
  });

  it('el selector lo dice en el title de cada idioma parcial', async () => {
    (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined };
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () => h(NNotificationProvider, null, () => h(SelectorIdioma)),
    });
    app.use(createPinia());
    app.mount(el);
    await nextTick();
    const vi = el.querySelector('[data-testid="idioma-vi"]')!;
    expect(vi.getAttribute('title')).toMatch(
      /Aprox\. \d+\s?% traducido; lo que falte se muestra en inglés\./,
    );
    expect(el.querySelector('[data-testid="idioma-es"]')!.getAttribute('title')).toBeNull();
    app.unmount();
    el.remove();
  });
});
