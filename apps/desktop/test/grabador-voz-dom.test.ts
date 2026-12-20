// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GrabadorVoz from '../src/renderer/componentes/herramientas/GrabadorVoz.vue';
import { textos } from '../src/renderer/i18n';

/** Grabador de voz: el micrófono no se queda abierto y cada fallo se explica. Micrófono simulado. */
let montado: { app: App; el: HTMLElement } | null = null;
function desmontar(): void {
  montado?.app.unmount();
  montado?.el.remove();
  montado = null;
}
afterEach(() => {
  desmontar();
  vi.unstubAllGlobals();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montar(getUserMedia: () => Promise<unknown>): Promise<HTMLElement> {
  vi.stubGlobal('navigator', {
    ...navigator,
    userAgent: 'prueba',
    mediaDevices: { getUserMedia, enumerateDevices: async () => [] },
  });
  (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(GrabadorVoz))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montado = { app, el };
  await esperar();
  return el;
}
const pulsar = (el: HTMLElement): void =>
  el.querySelector<HTMLButtonElement>('[data-testid="gv-grabar"]')!.click();

describe('Grabador de voz', () => {
  it('cerrar el panel mientras el sistema pide permiso apaga el micrófono al llegar', async () => {
    const parar = vi.fn();
    let conceder!: (v: unknown) => void;
    const pedir = vi.fn(() => new Promise((r) => (conceder = r)));
    const el = await montar(pedir);
    pulsar(el);
    pulsar(el);
    await esperar();
    expect(pedir).toHaveBeenCalledTimes(1);
    desmontar();
    conceder({ getTracks: () => [{ stop: parar }] });
    await esperar();
    expect(parar).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['NotAllowedError', textos.r21.voz.sinPermiso],
    ['NotFoundError', textos.r21.voz.sinMicrofono],
    ['NotReadableError', textos.r21.voz.falloMicrofono],
  ])('%s se explica y se puede volver a intentar', async (name, texto) => {
    const pedir = vi.fn(() => Promise.reject(Object.assign(new Error('x'), { name })));
    const el = await montar(pedir);
    pulsar(el);
    await esperar();
    expect(el.querySelector('[data-testid="gv-error"]')!.textContent).toContain(texto);
    pulsar(el);
    await esperar();
    expect(pedir).toHaveBeenCalledTimes(2);
  });
});
