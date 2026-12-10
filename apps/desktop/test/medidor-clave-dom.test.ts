// @vitest-environment happy-dom
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import MedidorClave from '../src/renderer/componentes/herramientas/MedidorClave.vue';
import { diccionarios } from '../src/renderer/i18n';

/**
 * QA 0.2.2, H-07: «Fortaleza» explica por qué una contraseña es débil, cómo mejorarla y cuánto
 * tardaría en descifrarse. Antes la prop `avisos` (booleana, sin valor) llegaba como `false` y
 * solo se veía la barra con «Débil».
 */
const es = diccionarios.es;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

async function montar(props: { clave: string; avisos?: boolean }): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(MedidorClave, props) });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

describe('MedidorClave (H-07)', () => {
  it('Password123: dice por qué es débil, cómo mejorarla y el tiempo estimado', async () => {
    const el = await montar({ clave: 'Password123' });
    const f = es.herramientas.contrasenas.fortaleza;
    expect(el.querySelector('[data-testid="fortaleza-motivo"]')!.textContent).toContain(
      f.avisos.common,
    );
    expect(el.querySelector('[data-testid="fortaleza-mejorar"]')!.textContent).toContain(
      f.avisos.anotherWord,
    );
    expect(el.querySelector('[data-testid="fortaleza-tiempo"]')!.textContent).toContain(
      es.qa022.fortaleza.menosDeUnSegundo,
    );
  });

  it('con :avisos="false" (el generador) solo la barra y el nivel', async () => {
    const el = await montar({ clave: 'Password123', avisos: false });
    expect(el.querySelector('[role="meter"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="fortaleza-motivo"]')).toBeNull();
    expect(el.querySelector('[data-testid="fortaleza-tiempo"]')).toBeNull();
  });
});
