// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CapturaPantalla from '../src/renderer/componentes/herramientas/CapturaPantalla.vue';

// F54: «Pantalla completa» capturaba el escritorio al instante, sin que se viera qué se captaba.
vi.mock('../src/renderer/componentes/herramientas/PanelGrabacion.vue', () => ({
  __esModule: true,
  default: { render: () => null },
}));

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  vi.useRealTimers();
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar() {
  const iniciar = vi.fn(async () => ({ ok: true }));
  (window as unknown as { entorno: unknown }).entorno = {
    captura: {
      leer: vi.fn(async () => ({
        sistema: { disponible: true },
        config: { atajo: null },
        atajoActivo: false,
      })),
      iniciar,
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(CapturaPantalla))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await nextTick();
  return { el, iniciar };
}

const boton = (el: HTMLElement, modo: string): HTMLElement =>
  el.querySelector(`[data-modo="${modo}"]`) as HTMLElement;

describe('captura de pantalla completa con cuenta atrás', () => {
  it('avisa con una cuenta atrás visible y solo captura al terminar', async () => {
    vi.useFakeTimers();
    const { el, iniciar } = await montar();
    boton(el, 'pantalla').click();
    await nextTick();
    expect(iniciar).not.toHaveBeenCalled();
    const aviso = el.querySelector('[data-cuenta]');
    expect(aviso?.textContent).toContain('TODA la pantalla en 3 s');
    await vi.advanceTimersByTimeAsync(1000);
    await nextTick();
    expect(el.querySelector('[data-cuenta]')?.textContent).toContain('en 2 s');
    expect(iniciar).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2000);
    await nextTick();
    expect(iniciar).toHaveBeenCalledExactlyOnceWith('pantalla');
    expect(el.querySelector('[data-cuenta]')).toBeNull();
  });

  it('Cancelar detiene la cuenta y no captura nada', async () => {
    vi.useFakeTimers();
    const { el, iniciar } = await montar();
    boton(el, 'pantalla').click();
    await nextTick();
    (el.querySelector('[data-cancelar-cuenta]') as HTMLElement).click();
    await nextTick();
    expect(el.querySelector('[data-cuenta]')).toBeNull();
    await vi.advanceTimersByTimeAsync(5000);
    expect(iniciar).not.toHaveBeenCalled();
  });

  it('Región y Ventana siguen siendo inmediatas (piden elegir en pantalla)', async () => {
    const { el, iniciar } = await montar();
    boton(el, 'region').click();
    await nextTick();
    expect(iniciar).toHaveBeenCalledExactlyOnceWith('region');
    expect(el.querySelector('[data-cuenta]')).toBeNull();
  });
});
