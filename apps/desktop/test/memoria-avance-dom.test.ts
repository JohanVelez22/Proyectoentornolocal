// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import BotonMemoria from '../src/renderer/componentes/BotonMemoria.vue';
import { textos } from '../src/renderer/i18n';

let montado: { app: App; el: HTMLElement } | null = null;
afterEach(() => {
  montado?.app.unmount();
  document.body.replaceChildren();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
};

it('mientras libera memoria enseña el paso en el que va, aunque se cierre y se vuelva a abrir', async () => {
  let emitir: (p: unknown) => void = () => undefined;
  let acabar: (r: unknown) => void = () => undefined;
  const nivel = { bytes: 1000, tipo: 'privada', procesos: 2, requiereAdmin: false };
  const estimar = vi.fn(async () => ({
    niveles: { liviano: nivel, moderado: nivel, profundo: nivel },
    sistema: null,
    listaEspera: null,
    pantalla: 'libre',
  }));
  (window as unknown as { entorno: unknown }).entorno = {
    memoria: { estimar, liberar: vi.fn(() => new Promise((r) => (acabar = r))) },
    on: (n: string, f: (p: unknown) => void) => {
      if (n === 'memoria:progreso') emitir = f;
      return () => undefined;
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(BotonMemoria))),
      ),
  });
  app.mount(el);
  montado = { app, el };
  const boton = (): HTMLButtonElement => el.querySelector('button')!;
  const avance = (): Element | null => document.querySelector('[data-testid="memoria-avance"]');
  boton().click();
  await vi.waitFor(() => expect(document.querySelector('[data-nivel="moderado"]')).not.toBeNull());
  document.querySelector<HTMLElement>('[data-nivel="moderado"]')!.click();
  await esperar();
  expect(avance()).not.toBeNull();
  emitir({ fase: 'vaciar', paso: 3, total: 4, procesos: 12 });
  await esperar();
  expect(avance()!.textContent).toContain(textos.r19.avance.paso(3, 4));
  expect(avance()!.textContent).toContain(textos.r19.avance.memoria.vaciar(12));
  // No se vuelve a estimar mientras trabaja.
  boton().click();
  await esperar();
  boton().click();
  await esperar();
  expect(estimar).toHaveBeenCalledTimes(1);
  expect(avance()).not.toBeNull();
  acabar({
    nivel: 'moderado',
    antes: null,
    despues: null,
    aumentoDisponible: 5,
    aumentoLibre: 5,
    recortado: 5,
    procesosVaciados: 12,
    procesosSaltados: 0,
    purga: 'no-aplica',
    detallePurga: null,
  });
  await vi.waitFor(() => expect(document.body.textContent).toContain(textos.memoria.aumentoTitulo));
});
