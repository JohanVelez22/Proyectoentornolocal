// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { GrabacionConfigSchema, type CambiosGrabacion, type GrabacionConfig } from '@pel/core';
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PanelGrabacion from '../src/renderer/componentes/herramientas/PanelGrabacion.vue';
import { diccionarios } from '../src/renderer/i18n';
import type { EstadoGrabacionUi, FuenteGrabable } from '../src/shared/grabacion';

/**
 * Pestaña Grabación (ronda usuario) con un puente FALSO: fuentes simuladas (nunca la pantalla
 * real), opciones nuevas (resolución, formato, cámara), tamaño estimado por minuto, lo que es solo
 * de Windows marcado, y la grabadora del sistema como nota pequeña al final.
 */
const te = diccionarios.es.grabacionExtra;

const FUENTES: FuenteGrabable[] = [
  {
    id: 'screen:1:0',
    tipo: 'pantalla',
    nombre: 'Pantalla simulada',
    ancho: 1920,
    alto: 1080,
    miniatura: new Uint8Array([137, 80, 78, 71]),
    displayId: '1',
  },
];

let config: GrabacionConfig;
let guardarConfig: ReturnType<typeof vi.fn>;
const montados: { app: App; el: HTMLElement }[] = [];

beforeEach(() => {
  config = GrabacionConfigSchema.parse({});
  guardarConfig = vi.fn(async (c: CambiosGrabacion) => {
    config = { ...config, ...c };
    return config;
  });
  const ui = (): EstadoGrabacionUi => ({
    config,
    estado: {
      fase: 'inactiva',
      segundos: 0,
      bytes: 0,
      origen: null,
      audioSistema: false,
      microfono: false,
      avisoTope: null,
      atajoDetener: null,
      resultado: null,
      area: null,
      error: null,
    },
    disponible: true,
    audioSistemaDisponible: false,
  });
  const api = {
    grabacion: {
      leer: vi.fn(async () => ui()),
      fuentes: vi.fn(async () => FUENTES),
      guardarConfig,
      microfonos: vi.fn(async () => []),
      iniciar: vi.fn(),
    },
    sistema: { abrirGrabadora: vi.fn(async () => ({ abierta: true })) },
    on: vi.fn(() => () => undefined),
  };
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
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
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () => h(NDialogProvider, null, () => h(PanelGrabacion))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('[data-estimacion]')).not.toBeNull());
  await vi.waitFor(() => expect(el.querySelector('.fuente.elegida')).not.toBeNull());
  await nextTick();
  return el;
}

describe('PanelGrabacion: opciones de la ronda', () => {
  it('estima el tamaño por minuto de la fuente elegida y lo recalcula con la resolución', async () => {
    const el = await montar();
    const est = (): string => el.querySelector('[data-estimacion]')!.textContent ?? '';
    expect(est()).toContain('1920×1080');
    expect(est()).toContain('30 fps');
    expect(el.querySelector('[data-resolucion]')).not.toBeNull();
    // Con 720p la salida y el peso bajan (sin agrandar nunca por encima del origen).
    const mb1080 = est();
    for (const { app, el: e } of montados.splice(0)) {
      app.unmount();
      e.remove();
    }
    config = { ...config, resolucion: '720' };
    const el720 = await montar();
    const est720 = el720.querySelector('[data-estimacion]')!.textContent ?? '';
    expect(est720).toContain('1280×720');
    expect(est720).not.toBe(mb1080);
  });

  it('la cámara se activa con su interruptor y muestra esquina y tamaño', async () => {
    const el = await montar();
    el.querySelector<HTMLElement>('[data-camara]')!.click();
    await vi.waitFor(() => expect(guardarConfig).toHaveBeenCalledWith({ camara: true }));
    await vi.waitFor(() => expect(el.textContent).toContain(te.camaraAyuda));
  });

  it('sin códec MP4 en el motor, MP4 queda desactivado y se explica', async () => {
    const el = await montar();
    const mp4 = el.querySelector('[data-formato-mp4]')!;
    expect(mp4.className).toMatch(/disabled/);
    expect(el.textContent).toContain(te.mp4NoDisponible);
  });

  it('marca lo que es solo de Windows y deja la grabadora del sistema como nota al final', async () => {
    const el = await montar();
    expect(el.querySelector('[data-solo-windows]')?.textContent).toContain(te.soloWindows);
    expect(el.querySelector('[data-formato-nota]')?.textContent).toContain(te.formatoNota);
    // La nota de la grabadora del sistema va después de todo lo propio.
    const html = el.innerHTML;
    expect(html.indexOf('data-formato-nota')).toBeLessThan(html.indexOf('alternativa'));
    expect(el.textContent).not.toContain('no tiene grabadora propia');
  });

  it('la vista previa ofrece recortar y exportar GIF (worker propio, sin ffmpeg)', () => {
    const vista = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'grabadora', 'VistaPrevia.vue'),
      'utf8',
    );
    expect(vista).toContain('data-recortar');
    expect(vista).toContain('data-exportar-gif');
    expect(vista).toContain("new URL('./gif.worker.ts', import.meta.url)");
    expect(vista).not.toMatch(/ffmpeg/i);
  });
});
