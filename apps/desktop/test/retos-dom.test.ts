// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import RetosCodigo from '../src/renderer/componentes/herramientas/RetosCodigo.vue';
import { RETOS } from '../src/renderer/i18n/retos';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  localStorage.clear();
});

async function montar(): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(NMessageProvider, null, () => h(RetosCodigo)) });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

const actual = (el: HTMLElement) =>
  RETOS.find((r) => r.id === el.querySelector('[data-reto]')!.getAttribute('data-reto'))!;

describe('Retos de aprendizaje en un DOM real', () => {
  it('acertar suma puntos y racha, explica y guarda el récord; fallar corta la racha', async () => {
    const el = await montar();
    const r = actual(el);
    expect(r.lenguaje).toBe('javascript');
    (el.querySelector(`[data-opcion="${r.correcta}"]`) as HTMLButtonElement).click();
    await nextTick();
    expect(el.querySelector('[data-testid="retos-resultado"]')!.textContent).toContain(
      r.explicacion.es.slice(0, 20),
    );
    const marcador = el.querySelector('[data-testid="retos-marcador"]')!.textContent!;
    expect(marcador).toMatch(/Puntos(10|20|30)Racha1/);
    expect(JSON.parse(localStorage.getItem('wolfcore.retos.record')!)).toMatchObject({ racha: 1 });
    // Las opciones quedan bloqueadas tras responder.
    expect((el.querySelector('[data-opcion="0"]') as HTMLButtonElement).disabled).toBe(true);

    (el.querySelector('[data-testid="retos-siguiente"]') as HTMLButtonElement).click();
    await nextTick();
    const r2 = actual(el);
    const mala = r2.correcta === 0 ? 1 : 0;
    (el.querySelector(`[data-opcion="${mala}"]`) as HTMLButtonElement).click();
    await nextTick();
    expect(el.querySelector('.opcion.fallada')).not.toBeNull();
    expect(el.querySelector('.opcion.correcta')).not.toBeNull();
    // Racha a 0, pero el récord (racha 1) se conserva.
    expect(JSON.parse(localStorage.getItem('wolfcore.retos.record')!)).toMatchObject({ racha: 1 });
  });

  it('se puede elegir otro lenguaje (Git) y nivel; SQL enseña su tabla', async () => {
    const el = await montar();
    (el.querySelector('[data-reto-lenguaje="git"] input') as HTMLInputElement).click();
    await nextTick();
    expect(actual(el).lenguaje).toBe('git');
    (el.querySelector('[data-reto-lenguaje="sql"] input') as HTMLInputElement).click();
    await nextTick();
    expect(actual(el).lenguaje).toBe('sql');
    expect(el.querySelector('.tabla-reto table')).not.toBeNull();
  });
});
