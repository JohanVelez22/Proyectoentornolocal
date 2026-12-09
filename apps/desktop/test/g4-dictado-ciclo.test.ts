// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoDictado } from '../src/shared/api';

/**
 * G4, revisión B1: el dictado no sigue si el botón desaparece o la ventana se oculta. El micrófono
 * es FALSO (el módulo que graba se sustituye): nunca se abre el real.
 */
const microfono = vi.hoisted(() => ({
  abrir: null as null | ((g: unknown) => void),
  terminar: null as null | ((wav: Uint8Array) => void),
  cancelar: vi.fn(),
}));
vi.mock('../src/renderer/utilidades/audioVoz', () => ({
  grabarMicrofono: () =>
    new Promise((resolver) => {
      microfono.abrir = resolver;
    }),
}));
const grabacion = () => ({
  terminar: () =>
    new Promise<Uint8Array>((resolver) => {
      microfono.terminar = resolver;
    }),
  cancelar: microfono.cancelar,
});

const DISPONIBLE: EstadoDictado = {
  config: {
    via: 'local',
    modeloLocal: null,
    proveedorId: null,
    modelo: null,
    idioma: 'app',
    nubeAceptada: null,
  },
  local: { motor: true, modelos: ['base'] },
  proveedores: [],
  sinAudio: [],
  idiomas: ['app'],
  disponible: true,
  motivo: null,
  sale: false,
  quien: 'whisper.cpp · base',
};

// Compilar el componente (con Naive UI) la primera vez tarda: fuera del plazo de cada prueba.
beforeAll(async () => {
  await import('../src/renderer/componentes/BotonDictado.vue');
}, 60_000);

let app: App | null = null;
let el: HTMLElement | null = null;
let visibilidad: DocumentVisibilityState = 'visible';
beforeEach(() => {
  microfono.abrir = null;
  microfono.terminar = null;
  microfono.cancelar.mockReset();
  visibilidad = 'visible';
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => visibilidad,
  });
});
afterEach(() => {
  app?.unmount();
  el?.remove();
  app = null;
});

async function montar() {
  const dictado = {
    estado: vi.fn(async () => DISPONIBLE),
    transcribir: vi.fn(async () => ({ texto: 'hola', via: 'local' as const })),
    guardar: vi.fn(),
    cancelar: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { dictado };
  const { default: BotonDictado } = await import('../src/renderer/componentes/BotonDictado.vue');
  const textos: string[] = [];
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { render: () => null } }],
  });
  el = document.createElement('div');
  document.body.appendChild(el);
  app = createApp({
    render: () => h(BotonDictado, { origen: 'zenpas', onTexto: (t: string) => textos.push(t) }),
  });
  app.use(createPinia()).use(router).mount(el);
  await vi.waitFor(() => expect(dictado.estado).toHaveBeenCalled());
  const boton = el.querySelector<HTMLButtonElement>('[data-testid="dictado-boton"]')!;
  return { dictado, textos, boton };
}

describe('G4 · dictado: ciclo de vida', () => {
  it('ocultar la ventana mientras graba descarta la grabación y no transcribe nada', async () => {
    const { dictado, boton } = await montar();
    boton.click();
    await vi.waitFor(() => expect(microfono.abrir).not.toBeNull());
    microfono.abrir!(grabacion());
    await vi.waitFor(() => expect(boton.dataset['fase']).toBe('grabando'));
    visibilidad = 'hidden';
    document.dispatchEvent(new Event('visibilitychange'));
    await nextTick();
    expect(microfono.cancelar).toHaveBeenCalledTimes(1);
    expect(boton.dataset['fase']).toBe('listo');
    expect(dictado.transcribir).not.toHaveBeenCalled();
  });

  it('si el botón desaparece mientras se abre el micrófono, se suelta sin grabar', async () => {
    await montar();
    document.querySelector<HTMLButtonElement>('[data-testid="dictado-boton"]')!.click();
    await vi.waitFor(() => expect(microfono.abrir).not.toBeNull());
    app!.unmount();
    app = null;
    microfono.abrir!(grabacion());
    await vi.waitFor(() => expect(microfono.cancelar).toHaveBeenCalledTimes(1));
  });

  it('si el botón desaparece al cerrar la grabación, el audio no se envía a transcribir', async () => {
    const { dictado, boton, textos } = await montar();
    boton.click();
    await vi.waitFor(() => expect(microfono.abrir).not.toBeNull());
    microfono.abrir!(grabacion());
    await vi.waitFor(() => expect(boton.dataset['fase']).toBe('grabando'));
    boton.click();
    await vi.waitFor(() => expect(microfono.terminar).not.toBeNull());
    app!.unmount();
    app = null;
    microfono.terminar!(new Uint8Array(100));
    await new Promise((r) => setTimeout(r, 20));
    expect(dictado.transcribir).not.toHaveBeenCalled();
    expect(textos).toEqual([]);
  });
});
