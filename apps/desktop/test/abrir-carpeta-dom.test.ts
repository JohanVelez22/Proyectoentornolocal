// @vitest-environment happy-dom
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, defineComponent, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BotonAbrirCarpeta from '../src/renderer/componentes/BotonAbrirCarpeta.vue';
import { useAvisoGuardado } from '../src/renderer/composables/useAvisoGuardado';
import { textos } from '../src/renderer/i18n';

/** «Abrir carpeta» después de guardar un archivo: el botón en línea y el de la notificación. */
const RUTA = 'C:\\Users\\prueba\\Documents\\salida.png';
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
  }
}

function montar(componente: Component, props: Record<string, unknown> = {}) {
  const mostrar = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = {
    on: vi.fn(() => () => undefined),
    sistema: { mostrarEnCarpeta: mostrar },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () => h(NMessageProvider, null, () => h(componente, props))),
  });
  app.mount(el);
  montados.push({ app, el });
  return { mostrar };
}

const pulsar = (): void => (document.querySelector('[data-abrir-carpeta]') as HTMLElement).click();

describe('Abrir carpeta', () => {
  it('el botón en línea muestra el archivo en su carpeta', async () => {
    const { mostrar } = montar(BotonAbrirCarpeta, { ruta: RUTA });
    await asentar();
    expect(document.body.textContent).toContain(textos.acciones.abrirCarpeta);
    pulsar();
    expect(mostrar).toHaveBeenCalledWith(RUTA);
  });

  it('el aviso de guardado ofrece abrir la carpeta', async () => {
    const Guarda = defineComponent({
      setup() {
        const { avisarGuardado } = useAvisoGuardado();
        avisarGuardado(RUTA, 'Guardado');
        return () => null;
      },
    });
    const { mostrar } = montar(Guarda);
    await asentar();
    expect(document.body.textContent).toContain('Guardado');
    pulsar();
    expect(mostrar).toHaveBeenCalledWith(RUTA);
  });
});
