// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TraducirExplicar from '../src/renderer/componentes/comun/TraducirExplicar.vue';
import { cambiarIdioma } from '../src/renderer/i18n';

// «Traducir y explicar» con una API simulada: no llega texto a ningún modelo real.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
  vi.restoreAllMocks();
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 6; i++) await nextTick();
}

function q(testid: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
}

async function montar(texto: string, respuesta = 'Error: el servidor rechazó la conexión.') {
  const traducir = vi.fn(
    async (p: { id: string; motor: unknown; idioma: string; texto: string }) => {
      void p;
      return { texto: respuesta, local: true, motor: 'mini' };
    },
  );
  const copiar = vi.fn(async (t: string) => void t);
  (window as unknown as { entorno: unknown }).entorno = {
    agente: { traducir, detener: vi.fn(async () => undefined) },
    sistema: { copiar },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(NMessageProvider, null, () => h(TraducirExplicar, { texto })),
  });
  setActivePinia(createPinia());
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { traducir, copiar };
}

describe('Traducir y explicar (componente compartido)', () => {
  it('traduce el texto seleccionado y lo muestra, y copia el resultado', async () => {
    const { traducir, copiar } = await montar('Error: connection refused');
    q('traducir-accion')!.click();
    await vi.waitFor(() => expect(traducir).toHaveBeenCalled());
    await vi.waitFor(() => expect(q('traducir-texto')).not.toBeNull());
    expect(q('traducir-texto')!.textContent).toContain('rechazó la conexión');
    const enviado = traducir.mock.calls[0]![0];
    expect(enviado.texto).toBe('Error: connection refused');
    expect(enviado.idioma).toBe('es');
    q('traducir-copiar')!.click();
    await vi.waitFor(() =>
      expect(copiar).toHaveBeenCalledWith('Error: el servidor rechazó la conexión.'),
    );
  });

  it('avisa cuando el modelo no devuelve nada', async () => {
    const { traducir } = await montar('algo', '   ');
    q('traducir-accion')!.click();
    await vi.waitFor(() => expect(traducir).toHaveBeenCalled());
    await vi.waitFor(() => expect(q('traducir-error')).not.toBeNull());
  });
});
