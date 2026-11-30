// @vitest-environment happy-dom
import { createApp, h, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import IconoArchivo from '../src/renderer/componentes/IconoArchivo.vue';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

function montar(props: Record<string, unknown>): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(IconoArchivo, props as never) });
  app.mount(el);
  montados.push({ app, el });
  return el;
}

describe('IconoArchivo (G1b)', () => {
  it('pinta la ficha del tipo con la extensión en mayúsculas y es decorativa', () => {
    const el = montar({ categoria: 'excel', extension: 'xlsx' });
    const ficha = el.querySelector('.icono-archivo')!;
    expect(ficha.classList.contains('tipo-excel')).toBe(true);
    expect(ficha.getAttribute('aria-hidden')).toBe('true');
    expect(ficha.textContent).toContain('XLSX');
  });

  it('sin extensión no escribe etiqueta y respeta el tamaño pedido', () => {
    const el = montar({ categoria: 'carpeta', tamano: 56 });
    const ficha = el.querySelector<HTMLElement>('.icono-archivo')!;
    expect(ficha.querySelector('small')).toBeNull();
    expect(ficha.style.getPropertyValue('--ia-lado')).toBe('56px');
  });
});
