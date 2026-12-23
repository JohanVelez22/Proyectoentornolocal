// @vitest-environment happy-dom
import { Open } from '@vicons/ionicons5';
import { createApp, h, nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import BotonIcono from '../src/renderer/componentes/BotonIcono.vue';

/**
 * El tooltip de un botón de ícono dice su ayuda (o su nombre). Antes, una variable interna con el
 * mismo nombre que la prop `ayuda` hacía que se viera el objeto del control («eventos: {}»).
 */
afterEach(() => {
  document.body.replaceChildren();
});
async function tooltipDe(props: {
  icono: typeof Open;
  etiqueta: string;
  ayuda?: string;
}): Promise<string> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  createApp({ render: () => h(BotonIcono, props) }).mount(el);
  await nextTick();
  el.querySelector('button')!.dispatchEvent(new MouseEvent('mouseenter'));
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 50));
  return document.querySelector('.ayuda')?.textContent?.trim() ?? '';
}

describe('BotonIcono', () => {
  it('el tooltip muestra la ayuda, o el nombre si no hay ayuda; nunca el objeto interno', async () => {
    expect(await tooltipDe({ icono: Open, etiqueta: 'Abrir', ayuda: 'Abrir https://a.test' })).toBe(
      'Abrir https://a.test',
    );
    document.body.replaceChildren();
    const solo = await tooltipDe({ icono: Open, etiqueta: 'Reparar todo' });
    expect(solo).toBe('Reparar todo');
    expect(solo).not.toContain('eventos');
  });
});
