// @vitest-environment happy-dom
import { createApp, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import VistaPrevia from '../src/renderer/grabadora/VistaPrevia.vue';
import { diccionarios } from '../src/renderer/i18n';
import type { DatosVistaPrevia } from '../src/shared/grabacion';

/**
 * Vista previa de una grabación terminada con un puente FALSO (ningún vídeo real ni pantalla): el
 * reproductor recibe la URL del esquema propio con controles, y si el vídeo no carga se dice en
 * vez de dejar un recuadro negro sin explicación.
 */
const tv = diccionarios.es.grabadora.vista;

const DATOS: DatosVistaPrevia = {
  idioma: 'es',
  url: 'wolf-grab://grabacion/grabacion-20261210-101010-abcd.webm',
  resultado: {
    id: 'grabacion-20261210-101010-abcd.webm',
    bytes: 2048,
    segundos: 4,
    motivo: 'usuario',
    guardadoEn: null,
    recuperada: false,
  },
};

const montados: { app: App; el: HTMLElement }[] = [];

beforeEach(() => {
  const ok = async () => ({ ok: true as const, valor: undefined });
  vi.stubGlobal(
    'window',
    Object.assign(globalThis.window, {
      grabadora: {
        datos: vi.fn(async () => DATOS),
        alEstado: vi.fn(() => () => undefined),
        guardar: vi.fn(ok),
        copiarRuta: vi.fn(ok),
        abrirCarpeta: vi.fn(ok),
        descartar: vi.fn(ok),
        cerrar: vi.fn(ok),
      },
    }),
  );
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.unstubAllGlobals();
});

async function montar(): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(VistaPrevia);
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('video')).not.toBeNull());
  return el;
}

describe('vista previa de la grabación', () => {
  it('el reproductor recibe el vídeo de la grabación, con controles y sin reproducirse solo', async () => {
    const el = await montar();
    const v = el.querySelector('video')!;
    expect(v.getAttribute('src')).toBe(DATOS.url);
    expect(v.hasAttribute('controls')).toBe(true);
    expect(v.hasAttribute('autoplay')).toBe(false);
    // Guardar y Descartar a mano.
    const botones = [...el.querySelectorAll('button')].map((b) => b.textContent?.trim());
    expect(botones).toContain(tv.guardar);
    expect(botones).toContain(tv.descartar);
  });

  it('si el vídeo no se puede cargar lo dice en la ventana', async () => {
    const el = await montar();
    el.querySelector('video')!.dispatchEvent(new Event('error'));
    await nextTick();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(tv.sinVideo);
  });
});
