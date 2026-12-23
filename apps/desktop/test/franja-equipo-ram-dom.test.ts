// @vitest-environment happy-dom
import { createApp, h, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import FranjaEquipoIa from '../src/renderer/componentes/FranjaEquipoIa.vue';

const equipo = {
  ramBytes: 32 * 1024 ** 3,
  gpu: null,
  libreBytes: null,
  cpu: { modelo: 'CPU', nucleos: 8, hilos: 12 },
  disco: null,
};

async function montar(extra: Record<string, unknown>): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  createApp({ render: () => h(FranjaEquipoIa, { equipo: { ...equipo, ...extra } }) }).mount(el);
  await nextTick();
  return el;
}

describe('Su equipo › Memoria RAM', () => {
  it('debajo de la cantidad dice el tipo y la frecuencia', async () => {
    const el = await montar({ ramTipo: 'DDR5', ramMhz: 5200 });
    expect(el.querySelector('[data-testid="equipo-ram-detalle"]')?.textContent).toBe(
      'DDR5 · 5200 MHz',
    );
  });
  it('sin esos datos no deja una línea vacía', async () => {
    const el = await montar({});
    expect(el.querySelector('[data-testid="equipo-ram-detalle"]')).toBeNull();
  });
});
