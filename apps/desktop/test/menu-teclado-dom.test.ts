// @vitest-environment happy-dom
import { NMenu, type MenuOption } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { propsTeclado } from '../src/renderer/utilidades/menuTeclado';

// F42: el menú lateral no recibía foco con Tab (role=menuitem sin tabindex).
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const OPCIONES: MenuOption[] = [
  {
    type: 'group',
    key: 'g1',
    label: 'Grupo',
    children: [
      { key: 'inicio', label: 'Inicio' },
      { key: 'proyectos', label: 'Proyectos' },
      { key: 'servicios', label: 'Servicios' },
    ],
  },
];

async function montar(alElegir: (k: string) => void): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NMenu, {
        options: OPCIONES,
        value: 'inicio',
        nodeProps: (o: MenuOption) =>
          typeof o.key === 'string' && o.key !== 'g1' ? propsTeclado(`Ir a ${o.key}`) : {},
        'onUpdate:value': alElegir,
      }),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

const tecla = (el: Element, key: string): void => {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
};

describe('menú lateral con teclado', () => {
  it('cada entrada se alcanza con Tab (tabindex 0) y lleva su nombre accesible', async () => {
    const el = await montar(() => undefined);
    const entradas = [...el.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(entradas).toHaveLength(3);
    for (const e of entradas) expect(e.getAttribute('tabindex')).toBe('0');
    expect(entradas[1]!.getAttribute('aria-label')).toBe('Ir a proyectos');
  });

  it('las flechas, Inicio y Fin mueven el foco sin salir del menú', async () => {
    const el = await montar(() => undefined);
    const e = [...el.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    e[0]!.focus();
    tecla(e[0]!, 'ArrowDown');
    expect(document.activeElement).toBe(e[1]);
    tecla(e[1]!, 'End');
    expect(document.activeElement).toBe(e[2]);
    tecla(e[2]!, 'ArrowDown');
    expect(document.activeElement).toBe(e[2]);
    tecla(e[2]!, 'ArrowUp');
    expect(document.activeElement).toBe(e[1]);
    tecla(e[1]!, 'Home');
    expect(document.activeElement).toBe(e[0]);
  });

  it('Intro y Espacio eligen la entrada enfocada', async () => {
    const elegir = vi.fn();
    const el = await montar(elegir);
    const e = [...el.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    e[1]!.focus();
    tecla(e[1]!, 'Enter');
    expect(elegir).toHaveBeenLastCalledWith('proyectos', expect.anything());
    tecla(e[2]!, ' ');
    expect(elegir).toHaveBeenLastCalledWith('servicios', expect.anything());
  });
});
