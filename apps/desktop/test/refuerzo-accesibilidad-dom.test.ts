// @vitest-environment happy-dom
import { NFormItem, NInput, NInputNumber, NSelect } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
    await new Promise((r) => setTimeout(r, 250));
    expect(i.getAttribute('aria-label')).toBe('Buscar');
    baja();
  });

  it('lo que puso el repaso se recalcula (placeholder reutilizado); lo puesto por el código, no', async () => {
    const el = document.createElement('div');
    const auto = document.createElement('input');
    auto.setAttribute('placeholder', 'Buscar');
    const propio = document.createElement('input');
    propio.setAttribute('aria-label', 'Del código');
    propio.setAttribute('placeholder', 'Otro');
    el.append(auto, propio);
    document.body.appendChild(el);
    reforzarAccesibilidad(el, T);
    expect(auto.getAttribute('aria-label')).toBe('Buscar');
    expect(auto.hasAttribute('data-a11y-auto')).toBe(true);
    auto.setAttribute('placeholder', 'Filtrar');
    propio.setAttribute('placeholder', 'Cambiado');
    reforzarAccesibilidad(el, T);
    expect(auto.getAttribute('aria-label')).toBe('Filtrar');
    expect(propio.getAttribute('aria-label')).toBe('Del código');
    expect(propio.hasAttribute('data-a11y-auto')).toBe(false);
    // Sin ningún nombre posible, se quita el que se había puesto (no queda uno viejo).
    auto.removeAttribute('placeholder');
    reforzarAccesibilidad(el, T);
    expect(auto.hasAttribute('aria-label')).toBe(false);
  });

  it('al cambiar el idioma, «+» y «−» toman los textos nuevos', async () => {
    const el = await montar(() => h(NInputNumber, { value: 5, min: 0, max: 10 }));
    let textos = T;
    const baja = vigilarAccesibilidad(el, () => textos, { espera: 5 });
    const nombres = (): (string | null)[] =>
      [...el.querySelectorAll('.n-button')].map((b) => b.getAttribute('aria-label'));
    expect(nombres()).toEqual(['Disminuir', 'Aumentar']);
    textos = { aumentar: 'Increase', disminuir: 'Decrease' };
    const lang = document.documentElement.lang;
    document.documentElement.lang = 'en';
    await new Promise((r) => setTimeout(r, 50));
    expect(nombres()).toEqual(['Decrease', 'Increase']);
    document.documentElement.lang = lang;
    baja();
  });

  it('un hermano con un texto de 1 MB no se lee entero (ni con textContent)', () => {
    const el = document.createElement('div');
    const enorme = document.createElement('pre');
    enorme.appendChild(document.createTextNode('x'.repeat(1024 * 1024)));
    let lecturas = 0;
    const original = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(Object.getPrototypeOf(Object.getPrototypeOf(enorme))),
      'textContent',
    );
    Object.defineProperty(enorme, 'textContent', {
      get() {
        lecturas++;
        return original?.get?.call(enorme) ?? '';
      },
    });
    const campo = document.createElement('textarea');
    el.append(enorme, campo);
    document.body.appendChild(el);
    expect(nombreProbable(campo)).toBe('');
    expect(lecturas).toBe(0);
  });

  it('un hermano con muchos nodos no se recorre entero', () => {
    const el = document.createElement('div');
    const tabla = document.createElement('div');
    for (let i = 0; i < 5000; i++) tabla.appendChild(document.createElement('span'));
    tabla.lastElementChild!.textContent = 'Nombre';
    const campo = document.createElement('textarea');
    el.append(tabla, campo);
    document.body.appendChild(el);
    // Con el tope, el texto del final (tras miles de nodos) no llega a leerse.
    expect(nombreProbable(campo)).toBe('');
  });

  it('1000 nodos añadidos en ráfaga dan un solo repaso, y solo de lo añadido', async () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const repasos: boolean[] = [];
    const baja = vigilarAccesibilidad(el, () => T, {
      espera: 20,
      alRepasar: (completo) => repasos.push(completo),
    });
    expect(repasos).toEqual([true]);
    for (let i = 0; i < 1000; i++) {
      const c = document.createElement('input');
      c.setAttribute('placeholder', `Campo ${i}`);
      el.appendChild(c);
    }
    // Espera al repaso (antirrebote de 20 ms) sin plazo fijo: el runner de macOS es lento.
    await vi.waitFor(() => expect(repasos.length).toBeGreaterThan(1), { timeout: 5_000 });
    // Y un margen para ver que no llega un segundo repaso.
    await new Promise((r) => setTimeout(r, 100));
    expect(repasos).toEqual([true, false]);
    expect(el.lastElementChild!.getAttribute('aria-label')).toBe('Campo 999');
    baja();
  });
});
