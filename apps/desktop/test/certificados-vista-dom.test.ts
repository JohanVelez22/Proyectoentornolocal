// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Certificados from '../src/renderer/vistas/Certificados.vue';

/**
 * Certificados: con la autoridad creada pero sin que el sistema confíe en ella decía «listo» y no
 * ofrecía activarla. El botón va en la misma pantalla y el estado sale de lo que dice el sistema.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 4; i++) await nextTick();
};

async function montar(instalada: boolean, respuesta: Promise<void> = Promise.resolve()) {
  const estado = { caCreada: true, caInstalada: instalada };
  const instalarCA = vi.fn(async () => {
    estado.caInstalada = true;
    return { ok: true };
  });
  const confianza = {
    caCreada: true,
    firefox: [],
    node: { ajena: false, global: false },
  };
  (window as unknown as { entorno: unknown }).entorno = {
    on: () => () => undefined,
    https: { estado: () => respuesta.then(() => ({ ...estado })), instalarCA },
    doctor: { confianza: async () => confianza, estadoConfianza: async () => confianza },
    confianza: { estado: async () => confianza },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Certificados))),
      ),
  });
  const vacia = { template: '<i/>' };
  app.use(createPinia());
  app.use(
    createRouter({ history: createMemoryHistory(), routes: [{ path: '/:x*', component: vacia }] }),
  );
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, instalarCA };
}
const de = (el: HTMLElement, id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`);

describe('Certificados', () => {
  it('mientras se comprueba lo dice, en vez de dejar la pantalla sin estado ni botón', async () => {
    let responder = (): void => undefined;
    const { el } = await montar(false, new Promise((r) => (responder = r)));
    expect(de(el, 'certificados-comprobando')).not.toBeNull();
    responder();
    await esperar();
    expect(de(el, 'certificados-comprobando')).toBeNull();
    expect(de(el, 'certificados-activar')).not.toBeNull();
  });

  it('sin confianza del sistema ofrece activarla y, al hacerlo, dice que está listo', async () => {
    const { el, instalarCA } = await montar(false);
    expect(de(el, 'certificados-lista')).toBeNull();
    de(el, 'certificados-activar')!.click();
    await esperar();
    expect(instalarCA).toHaveBeenCalledOnce();
    expect(de(el, 'certificados-falta')).toBeNull();
    expect(de(el, 'certificados-lista')).not.toBeNull();
  });

  it('ya activa, ofrece quitarla y no activarla', async () => {
    const { el } = await montar(true);
    expect(de(el, 'certificados-activar')).toBeNull();
    expect(de(el, 'certificados-quitar')).not.toBeNull();
  });
});
