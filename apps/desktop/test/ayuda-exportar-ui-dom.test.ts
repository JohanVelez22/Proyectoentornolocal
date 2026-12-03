// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Ayuda from '../src/renderer/vistas/Ayuda.vue';
import { diccionarios } from '../src/renderer/i18n';

/** Ayuda › Exportar (P4): el botón ofrece el capítulo y el manual completo, en PDF y Word. */
const t = diccionarios.es.ayuda.exportar;
const montados: { app: App; el: HTMLElement }[] = [];
let exportar: ReturnType<typeof vi.fn>;

beforeEach(() => {
  exportar = vi.fn(async () => ({ ruta: 'C:/Salida/manual.pdf' }));
  vi.stubGlobal(
    'window',
    Object.assign(globalThis.window, {
      entorno: { ayuda: { exportar }, on: vi.fn(() => () => undefined) },
    }),
  );
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

async function montar(ruta: string): Promise<HTMLElement> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/ayuda/:capitulo?', name: 'ayuda', component: { render: () => null } }],
  });
  await router.push(ruta);
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Ayuda))),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return el;
}

async function elegir(el: HTMLElement, texto: string): Promise<boolean> {
  (el.querySelector('[data-testid="ayuda-exportar"]') as HTMLElement).click();
  await vi.waitFor(() => expect(document.body.textContent).toContain(t.completoPdf));
  const opcion = [...document.body.querySelectorAll('.n-dropdown-option')].find((o) =>
    o.textContent?.includes(texto),
  ) as HTMLElement | undefined;
  if (!opcion) throw new Error(`Sin opción «${texto}»`);
  const desactivada = opcion.querySelector('.n-dropdown-option-body--disabled') !== null;
  opcion.querySelector<HTMLElement>('.n-dropdown-option-body')!.click();
  return !desactivada;
}

describe('Ayuda › Exportar', () => {
  it('con un capítulo a la vista exporta ese capítulo a Word', async () => {
    const el = await montar('/ayuda/05-bases-de-datos');
    expect(el.querySelector('[data-testid="ayuda-exportar"]')?.textContent).toContain(t.boton);
    await elegir(el, t.capituloWord);
    await vi.waitFor(() =>
      expect(exportar).toHaveBeenCalledWith({ tipo: 'capitulo', id: '05-bases-de-datos' }, 'docx'),
    );
  });

  it('el manual completo a PDF funciona desde cualquier pantalla de la Ayuda', async () => {
    const el = await montar('/ayuda');
    await elegir(el, t.completoPdf);
    await vi.waitFor(() => expect(exportar).toHaveBeenCalledWith({ tipo: 'completo' }, 'pdf'));
  });

  it('con el índice a la vista, «este capítulo» está desactivado', async () => {
    const el = await montar('/ayuda');
    const activa = await elegir(el, t.capituloPdf);
    expect(activa).toBe(false);
    await new Promise((r) => setTimeout(r, 30));
    expect(exportar).not.toHaveBeenCalled();
  });
});
