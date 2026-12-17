// @vitest-environment happy-dom
import { createApp, defineComponent, h, nextTick, ref, type App, type Ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTemaSuave } from '../src/renderer/composables/useTemaSuave';

/** Cambio de tema (17 dic): un fundido de toda la ventana, nunca a medias ni al abrir. */
type Doc = { startViewTransition?: unknown };
let app: App | null = null;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  app?.unmount();
  app = null;
  delete (document as unknown as Doc).startViewTransition;
  vi.useRealTimers();
});

function montar(elegido: Ref<string>, acento: Ref<string | null>) {
  let pintado!: ReturnType<typeof useTemaSuave<string>>;
  app = createApp(
    defineComponent({
      setup() {
        pintado = useTemaSuave(elegido, acento);
        return () => h('i', pintado.tema.value);
      },
    }),
  );
  app.mount(document.createElement('div'));
  return pintado;
}

const transicion = () =>
  vi.fn((cambio: () => Promise<void>) => {
    const p = cambio();
    return { ready: Promise.reject(new Error('cortada')), finished: p };
  });

describe('useTemaSuave', () => {
  it('al abrir aplica el tema sin fundido y, ya asentada la ventana, con fundido', async () => {
    const inicio = transicion();
    (document as unknown as Doc).startViewTransition = inicio;
    const elegido = ref('claro');
    const p = montar(elegido, ref(null));
    elegido.value = 'oscuro';
    await nextTick();
    expect(p.tema.value).toBe('oscuro');
    expect(inicio).not.toHaveBeenCalled();

    vi.advanceTimersByTime(2000);
    elegido.value = 'nord';
    await nextTick();
    expect(inicio).toHaveBeenCalledTimes(1);
    expect(p.tema.value).toBe('nord');
  });

  it('solo el acento: al instante; y sin soporte del motor, el tema cambia igual', async () => {
    const inicio = transicion();
    (document as unknown as Doc).startViewTransition = inicio;
    const elegido = ref('claro');
    const acento = ref<string | null>(null);
    const p = montar(elegido, acento);
    vi.advanceTimersByTime(2000);
    acento.value = '#ff0000';
    await nextTick();
    expect(p.acento.value).toBe('#ff0000');
    expect(inicio).not.toHaveBeenCalled();

    delete (document as unknown as Doc).startViewTransition;
    elegido.value = 'oscuro';
    await nextTick();
    expect(p.tema.value).toBe('oscuro');
  });
});
