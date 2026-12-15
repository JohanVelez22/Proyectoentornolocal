// @vitest-environment happy-dom
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Tiempo from '../src/renderer/componentes/herramientas/Tiempo.vue';

// Tiempo: cada resultado (segundos, milisegundos, ISO…) se copia con un clic o con el teclado,
// como los hashes de Info de archivo. Antes había que seleccionarlo a mano.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar() {
  const copiar = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = { sistema: { copiar } };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(NNotificationProvider, null, () => h(NMessageProvider, null, () => h(Tiempo))),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return { el, copiar };
}

async function escribirTimestamp(el: HTMLElement, valor: string): Promise<void> {
  const campo = el.querySelector<HTMLInputElement>('input.n-input__input-el')!;
  campo.value = valor;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
}

describe('Tiempo: copiar los resultados', () => {
  it('un clic en un resultado lo copia tal cual', async () => {
    const { el, copiar } = await montar();
    await escribirTimestamp(el, '1700000000');
    const datos = [...el.querySelectorAll<HTMLElement>('[data-testid="tiempo-datos"] dd')];
    expect(datos.map((d) => d.getAttribute('role'))).toEqual(Array(6).fill('button'));
    datos[2]!.click();
    await nextTick();
    expect(copiar).toHaveBeenCalledWith('2023-11-14T22:13:20.000Z');
    datos[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await nextTick();
    expect(copiar).toHaveBeenLastCalledWith('1700000000000');
  });

  it('con la entrada inválida los resultados viejos no se pueden copiar', async () => {
    const { el, copiar } = await montar();
    await escribirTimestamp(el, 'abc');
    const dato = el.querySelector<HTMLElement>('[data-testid="tiempo-datos"] dd')!;
    expect(dato.getAttribute('tabindex')).toBe('-1');
    dato.click();
    await nextTick();
    expect(copiar).not.toHaveBeenCalled();
  });
});
