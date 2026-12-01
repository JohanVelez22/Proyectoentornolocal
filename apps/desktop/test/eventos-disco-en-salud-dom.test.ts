// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SaludDiscos from '../src/renderer/componentes/herramientas/SaludDiscos.vue';

// G2i: «Eventos del disco» es real (no un efecto de la captura) y vive dentro de «Salud de discos»,
// no suelto en «Entorno del sistema» encima del PATH.

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const fuente = (f: string): string =>
  readFileSync(join(__dirname, '../src/renderer/componentes/herramientas', f), 'utf8');

describe('Eventos del disco bajo Salud de discos', () => {
  it('Entorno ya no pinta los eventos ni la salud: solo Salud de discos los trae', () => {
    const entorno = fuente('Entorno.vue');
    expect(entorno).not.toMatch(/SaludDiscos|EventosDisco/);
    expect(fuente('SaludDiscos.vue')).toContain('<EventosDisco />');
  });

  it('en un DOM real los eventos quedan dentro del bloque de Salud de discos', async () => {
    const api = {
      herramientas: {
        saludDiscos: vi.fn(async () => ({ discos: [], leidoEn: '2026-11-30T12:00:00.000Z' })),
        eventosDisco: vi.fn(async () => []),
      },
    };
    vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(SaludDiscos))),
        ),
    });
    app.mount(el);
    montados.push({ app, el });
    await vi.waitFor(() => expect(api.herramientas.eventosDisco).toHaveBeenCalled());
    await nextTick();
    const salud = el.querySelector('[data-testid="salud-discos"]')!;
    expect(salud).not.toBeNull();
    expect(salud.querySelector('[data-testid="eventos-disco"]')).not.toBeNull();
  });
});
