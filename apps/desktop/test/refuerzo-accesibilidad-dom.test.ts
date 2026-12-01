// @vitest-environment happy-dom
import { NFormItem, NInput, NInputNumber, NSelect } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import {
  nombreProbable,
  reforzarAccesibilidad,
  vigilarAccesibilidad,
} from '../src/renderer/utilidades/refuerzoAccesibilidad';

// F43: botones «+»/«−» sin nombre y campos con solo placeholder (o nada) se leían como «botón».
const T = { aumentar: 'Aumentar', disminuir: 'Disminuir' };
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(render: () => unknown): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: render as never });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

describe('refuerzo de accesibilidad', () => {
  it('«−» y «+» de un campo numérico llevan nombre y el «−» es el primero', async () => {
    const el = await montar(() => h(NInputNumber, { value: 0, min: 0, max: 10 }));
    reforzarAccesibilidad(el, T);
    const botones = [...el.querySelectorAll<HTMLElement>('.n-button')];
    expect(botones).toHaveLength(2);
    // Con el valor en el mínimo, el desactivado es el de restar.
    const deshabilitado = botones.find(
      (b) => b.hasAttribute('disabled') || b.classList.contains('n-button--disabled'),
    );
    expect(deshabilitado?.getAttribute('aria-label')).toBe('Disminuir');
    expect(botones.find((b) => b !== deshabilitado)?.getAttribute('aria-label')).toBe('Aumentar');
  });

  it('un campo con solo placeholder toma ese nombre; uno con etiqueta de formulario, la etiqueta', async () => {
    const el = await montar(() =>
      h('div', [
        h(NInput, { placeholder: 'Texto original' }),
        h(NFormItem, { label: 'Puerto' }, () => h(NInput, { value: '1' })),
      ]),
    );
    reforzarAccesibilidad(el, T);
    const campos = [...el.querySelectorAll('input')];
    expect(campos[0]!.getAttribute('aria-label')).toBe('Texto original');
    expect(campos[1]!.getAttribute('aria-label')).toBe('Puerto');
  });

  it('un cuadro sin placeholder toma el texto corto que lo antecede', async () => {
    const el = await montar(() =>
      h('div', [h('strong', 'Modificado'), h(NInput, { type: 'textarea' })]),
    );
    reforzarAccesibilidad(el, T);
    expect(el.querySelector('textarea')!.getAttribute('aria-label')).toBe('Modificado');
    expect(nombreProbable(el.querySelector('textarea')!)).toBe('Modificado');
  });

  it('no pisa un nombre ya puesto', async () => {
    const el = await montar(() =>
      h(NInput, { placeholder: 'x', inputProps: { 'aria-label': 'Mi nombre' } }),
    );
    reforzarAccesibilidad(el, T);
    expect(el.querySelector('input')!.getAttribute('aria-label')).toBe('Mi nombre');
  });

  it('el selector se declara combobox y recibe el nombre de su etiqueta', async () => {
    const el = await montar(() =>
      h(NFormItem, { label: 'Proveedor' }, () => h(NSelect, { options: [], value: null })),
    );
    reforzarAccesibilidad(el, T);
    const s = el.querySelector('.n-base-selection')!;
    expect(s.getAttribute('role')).toBe('combobox');
    expect(s.getAttribute('aria-label')).toBe('Proveedor');
  });

  it('al vigilar, lo que aparece después también se completa', async () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const baja = vigilarAccesibilidad(el, () => T);
    const i = document.createElement('input');
    i.setAttribute('placeholder', 'Buscar');
    el.appendChild(i);
    await new Promise((r) => setTimeout(r, 50));
    expect(i.getAttribute('aria-label')).toBe('Buscar');
    baja();
  });
});
