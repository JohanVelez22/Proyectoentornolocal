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

  it('si la ventana se oculta durante la cuenta, se cancela y no captura', async () => {
    vi.useFakeTimers();
    const { el, iniciar } = await montar();
    boton(el, 'pantalla').click();
    await nextTick();
    const oculto = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const estadoVis = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    try {
      document.dispatchEvent(new Event('visibilitychange'));
      await nextTick();
      expect(el.querySelector('[data-cuenta]')).toBeNull();
      await vi.advanceTimersByTimeAsync(5000);
      expect(iniciar).not.toHaveBeenCalled();
    } finally {
      oculto.mockRestore();
      estadoVis.mockRestore();
    }
  });

  it('si la ventana pierde el foco durante la cuenta, se cancela y no captura', async () => {
    vi.useFakeTimers();
    const { el, iniciar } = await montar();
    boton(el, 'pantalla').click();
    await nextTick();
    window.dispatchEvent(new Event('blur'));
    await nextTick();
    expect(el.querySelector('[data-cuenta]')).toBeNull();
    await vi.advanceTimersByTimeAsync(5000);
    expect(iniciar).not.toHaveBeenCalled();
  });

  it('al terminar la cuenta con la ventana sin verse, no captura', async () => {
    vi.useFakeTimers();
    const { el, iniciar } = await montar();
    boton(el, 'pantalla').click();
    await nextTick();
    // Oculta sin que llegue el evento (p. ej. se perdió): la comprobación final lo frena igual.
    const estadoVis = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    try {
      await vi.advanceTimersByTimeAsync(3000);
      await nextTick();
      expect(iniciar).not.toHaveBeenCalled();
      expect(el.querySelector('[data-cuenta]')).toBeNull();
    } finally {
      estadoVis.mockRestore();
    }
  });

  it('al desmontar quita los avisos de ventana', async () => {
    const { el } = await montar();
    const quitarDoc = vi.spyOn(document, 'removeEventListener');
    const quitarWin = vi.spyOn(window, 'removeEventListener');
    const m = montados.find((x) => x.el === el)!;
    m.app.unmount();
    montados.splice(montados.indexOf(m), 1);
    el.remove();
    expect(quitarDoc.mock.calls.some(([e]) => e === 'visibilitychange')).toBe(true);
    expect(quitarWin.mock.calls.some(([e]) => e === 'blur')).toBe(true);
    quitarDoc.mockRestore();
    quitarWin.mockRestore();
  });

  it('Región y Ventana siguen siendo inmediatas (piden elegir en pantalla)', async () => {
    const { el, iniciar } = await montar();
    boton(el, 'region').click();
    await nextTick();
    expect(iniciar).toHaveBeenCalledExactlyOnceWith('region');
    expect(el.querySelector('[data-cuenta]')).toBeNull();
  });
});
