// @vitest-environment happy-dom
import {
  darkTheme,
  NAutoComplete,
  NButton,
  NCascader,
  NColorPicker,
  NConfigProvider,
  NDatePicker,
  NDropdown,
  NPopconfirm,
  NPopover,
  NPopselect,
  NSelect,
  NTimePicker,
  NTooltip,
  NTreeSelect,
} from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { popupDe } from '../src/renderer/popups';
import { resolverTema, temaDe } from '../src/renderer/tema';
import type { IdTema } from '@pel/core';

/**
 * Menús y globos abiertos de verdad (con un tema con nombre, con WolfCore sólido y con el cristal):
 * el color de cada popup en el DOM es el del tema (`--n-color` o `--n-panel-color` de Naive), no el
 * gris casi negro de Naive, y el globo de ayuda lleva el texto del tema.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const m of montados.splice(0)) {
    m.app.unmount();
    m.el.remove();
  }
  document.body.innerHTML = '';
});

const opciones = [
  { label: 'A', value: 'a', key: 'a', children: [{ label: 'A1', value: 'a1', key: 'a1' }] },
  { label: 'B', value: 'b', key: 'b' },
];

async function abrir(id: IdTema, cristal: boolean): Promise<void> {
  const r = resolverTema(id, null);
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(
        NConfigProvider,
        { theme: r.oscuro ? darkTheme : null, themeOverrides: temaDe(id, null, cristal) },
        () => [
          h(NSelect, { options: opciones, show: true, value: 'a' }),
          h(NDropdown, { options: opciones, show: true, trigger: 'manual' }, () =>
            h(NButton, null, () => 'x'),
          ),
          h(NPopselect, { options: opciones, show: true, value: 'a' }, () =>
            h(NButton, null, () => 'y'),
          ),
          h(NAutoComplete, { options: opciones, show: true, value: 'a' }),
          h(
            NPopover,
            { show: true },
            { trigger: () => h(NButton, null, () => 'z'), default: () => 'hola' },
          ),
          h(
            NPopconfirm,
            { show: true },
            { trigger: () => h(NButton, null, () => 'pc'), default: () => 'hola' },
          ),
          h(
            NTooltip,
            { show: true },
            { trigger: () => h(NButton, null, () => 'tt'), default: () => 'hola' },
          ),
          h(NDatePicker, { show: true, type: 'date' }),
          h(NTimePicker, { show: true }),
          h(NCascader, { show: true, options: opciones }),
          h(NTreeSelect, { show: true, options: opciones }),
          h(NColorPicker, { show: true }),
        ],
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await new Promise((resolver) => setTimeout(resolver, 120));
}

/** Valor de una variable `--n-…` en el estilo en línea de cada elemento con esa clase. */
function variables(clase: string, variable: string): string[] {
  return [...document.body.querySelectorAll<HTMLElement>(`.${clase}`)]
    .map((e) => new RegExp(`${variable}: ([^;]+)`).exec(e.getAttribute('style') ?? '')?.[1])
    .filter((v): v is string => v !== undefined);
}

const casos: { id: IdTema; cristal: boolean; nombre: string }[] = [
  { id: 'oscuro', cristal: true, nombre: 'WolfCore oscuro con cristal' },
  { id: 'claro', cristal: true, nombre: 'WolfCore claro con cristal' },
  { id: 'oscuro', cristal: false, nombre: 'WolfCore oscuro sólido' },
  { id: 'oceano', cristal: false, nombre: 'Océano (degradado)' },
  { id: 'dracula', cristal: false, nombre: 'Dracula' },
];

describe.each(casos)('popups abiertos: $nombre', ({ id, cristal }) => {
  it('cada menú y globo pinta el fondo del tema', async () => {
    const p = popupDe(resolverTema(id, null), cristal);
    await abrir(id, cristal);
    const esperado: [string, string][] = [
      ['n-base-select-menu', '--n-color'],
      ['n-dropdown-menu', '--n-color'],
      ['n-popover', '--n-color'],
      ['n-tooltip', '--n-color'],
      ['n-popconfirm', '--n-color'],
      ['n-date-panel', '--n-panel-color'],
      ['n-time-picker-panel', '--n-panel-color'],
      ['n-cascader-menu', '--n-menu-color'],
      ['n-tree-select-menu', '--n-menu-color'],
      ['n-color-picker-panel', '--n-color'],
    ];
    for (const [clase, variable] of esperado) {
      const v = variables(clase, variable);
      expect(v.length, `${clase} no se abrió`).toBeGreaterThan(0);
      for (const x of v) expect(x.toLowerCase(), clase).toBe(p.fondo.toLowerCase());
    }
  });

  it('hover, selección y texto de las opciones son los del tema', async () => {
    const p = popupDe(resolverTema(id, null), cristal);
    await abrir(id, cristal);
    for (const x of variables('n-base-select-menu', '--n-option-color-pending'))
      expect(x.toLowerCase()).toBe(p.hover);
    for (const x of variables('n-base-select-menu', '--n-option-color-active'))
      expect(x.toLowerCase()).toBe(p.seleccion);
    for (const x of variables('n-base-select-menu', '--n-option-text-color-active'))
      expect(x.toLowerCase()).toBe(p.textoSeleccion);
    for (const x of variables('n-dropdown-menu', '--n-option-color-hover'))
      expect(x.toLowerCase()).toBe(p.hover);
    for (const x of variables('n-popover', '--n-text-color')) expect(x.toLowerCase()).toBe(p.texto);
    for (const x of variables('n-tooltip', '--n-text-color')) expect(x.toLowerCase()).toBe(p.texto);
  });
});
