// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProgresoInstalacion from '../src/renderer/componentes/ProgresoInstalacion.vue';
import SeccionLmStudio from '../src/renderer/componentes/SeccionLmStudio.vue';
import TarjetaModelo from '../src/renderer/componentes/TarjetaModelo.vue';
import { DESCRIPCIONES_FAMILIA } from '../src/renderer/i18n/descripcionesModelos';
import { idioma } from '../src/renderer/i18n';
import type { EntradaExplorador } from '../src/shared/api';

/** Progreso de instalación, «Abrir LM Studio» con su espera y descripciones localizadas (puente simulado). */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  idioma.value = 'es';
  vi.useRealTimers();
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 12; i++) {
    await Promise.resolve();
    await nextTick();
  }
};

function montar(
  componente: Component,
  props: Record<string, unknown>,
  entorno: object,
): HTMLElement {
  (window as unknown as { entorno: unknown }).entorno = entorno;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:p(.*)*', component: { render: () => null } }],
  });
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(componente as never, props)),
        ),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return el;
}

const q = (id: string): HTMLElement | null => document.body.querySelector(`[data-testid="${id}"]`);

describe('ProgresoInstalacion', () => {
  it('sin avance: barra indeterminada; con porcentaje: barra con % y bytes; ignora otras claves', async () => {
    let escucha: ((p: unknown) => void) | null = null;
    montar(
      ProgresoInstalacion,
      { clave: 'winget:git', testid: 'p', segundos: 4 },
      {
        on: (canal: string, f: (p: unknown) => void) => {
          if (canal === 'herramienta:progreso') escucha = f;
          return () => undefined;
        },
      },
    );
    await esperar();
    expect(q('progreso-indeterminada')).not.toBeNull();
    expect(q('progreso-barra')).toBeNull();
    escucha!({
      clave: 'winget:otra',
      fase: 'descargando',
      porcentaje: 90,
      hecho: null,
      total: null,
    });
    await esperar();
    expect(q('progreso-barra')).toBeNull();
    escucha!({
      clave: 'winget:git',
      fase: 'descargando',
      porcentaje: 45,
      hecho: 30e6,
      total: 65e6,
    });
    await esperar();
    expect(q('p')!.getAttribute('data-fase')).toBe('descargando');
    expect(q('progreso-barra')).not.toBeNull();
    expect(q('progreso-indeterminada')).toBeNull();
    expect(q('progreso-detalle')!.textContent).toContain('45');
    escucha!({
      clave: 'winget:git',
      fase: 'instalando',
      porcentaje: null,
      hecho: null,
      total: null,
    });
    await esperar();
    expect(q('p')!.getAttribute('data-fase')).toBe('instalando');
    expect(q('progreso-indeterminada')).not.toBeNull();
  });
});

describe('LM Studio: «Abrir LM Studio» y la espera de lms', () => {
  const sinCli = {
    estado: 'apagado',
    puerto: 1234,
    modelos: [],
    instalado: true,
    cli: false,
    comando: 'lms server start --bind 127.0.0.1',
  };
  const entornoCon = (
    lmStudioEstado: unknown,
    lmStudioAbrir: unknown = vi.fn(async () => undefined),
  ) => ({
    ia: { lmStudioEstado, lmStudioAbrir, proveedores: vi.fn(async () => []) },
    on: () => () => undefined,
  });

  it('abre solo al pulsar, vuelve a mirar cada pocos segundos y se detiene al aparecer lms', async () => {
    vi.useFakeTimers();
    let cli = false;
    const lmStudioAbrir = vi.fn(async () => undefined);
    const lmStudioEstado = vi.fn(async () => ({ ...sinCli, cli }));
    montar(SeccionLmStudio, {}, entornoCon(lmStudioEstado, lmStudioAbrir));
    await esperar();
    expect(lmStudioAbrir).not.toHaveBeenCalled();
    expect(lmStudioEstado).toHaveBeenCalledTimes(1);
    (q('ia-lmstudio-abrir') as HTMLButtonElement).click();
    await esperar();
    expect(lmStudioAbrir).toHaveBeenCalledTimes(1);
    expect(q('ia-lmstudio-esperando')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(3000);
    await esperar();
    expect(lmStudioEstado).toHaveBeenCalledTimes(2);
    expect(q('ia-lmstudio-esperando')).not.toBeNull();
    cli = true;
    await vi.advanceTimersByTimeAsync(3000);
    await esperar();
    expect(q('ia-lmstudio-esperando')).toBeNull();
    expect(q('ia-lmstudio-iniciar')).not.toBeNull();
    const llamadas = lmStudioEstado.mock.calls.length;
    await vi.advanceTimersByTimeAsync(30000);
    expect(lmStudioEstado).toHaveBeenCalledTimes(llamadas);
  });

  it('si lms no aparece en ~60 s deja de mirar y lo explica', async () => {
    vi.useFakeTimers();
    const lmStudioEstado = vi.fn(async () => sinCli);
    montar(SeccionLmStudio, {}, entornoCon(lmStudioEstado));
    await esperar();
    (q('ia-lmstudio-abrir') as HTMLButtonElement).click();
    await esperar();
    for (let i = 0; i < 21; i++) {
      await vi.advanceTimersByTimeAsync(3000);
      await esperar();
    }
    expect(q('ia-lmstudio-no-aparecio')).not.toBeNull();
    expect(q('ia-lmstudio-abrir')).not.toBeNull();
    const llamadas = lmStudioEstado.mock.calls.length;
    await vi.advanceTimersByTimeAsync(30000);
    expect(lmStudioEstado).toHaveBeenCalledTimes(llamadas);
  });

  it('al salir de la pantalla deja de mirar', async () => {
    vi.useFakeTimers();
    const lmStudioEstado = vi.fn(async () => sinCli);
    montar(SeccionLmStudio, {}, entornoCon(lmStudioEstado));
    await esperar();
    (q('ia-lmstudio-abrir') as HTMLButtonElement).click();
    await esperar();
    const m = montados.pop()!;
    m.app.unmount();
    m.el.remove();
    const llamadas = lmStudioEstado.mock.calls.length;
    await vi.advanceTimersByTimeAsync(30000);
    expect(lmStudioEstado).toHaveBeenCalledTimes(llamadas);
  });

  it('con lms y el servidor apagado ofrece «Encender servidor» (sin abrir la aplicación)', async () => {
    montar(SeccionLmStudio, {}, entornoCon(vi.fn(async () => ({ ...sinCli, cli: true }))));
    await esperar();
    expect(q('ia-lmstudio-iniciar')).not.toBeNull();
    expect(q('ia-lmstudio-abrir')).toBeNull();
  });
});

describe('TarjetaModelo: descripción en el idioma de la interfaz', () => {
  const entrada = {
    nombre: 'llama3.2:3b',
    familia: 'llama3.2',
    descripcion: "Meta's Llama 3.2 goes small with 1B and 3B models.",
    categoria: 'general',
    capacidades: [],
    bytes: 2e9,
    estimado: false,
    memoriaBytes: 4e9,
    popularidad: 1,
    veredicto: {
      nivel: 'fluido',
      motivo: 'cabe-vram',
      memoria: 'vram',
      necesarioBytes: 3e9,
      disponibleBytes: 8e9,
    },
  } as unknown as EntradaExplorador;
  const props = {
    entrada,
    instalado: false,
    libreBytes: 100e9,
    puedeDescargar: true,
    tamanosFamilia: 2,
  };
  const entorno = { ia: {}, sistema: {}, on: () => () => undefined };

  it('en español: la descripción escrita a mano y el original en un desplegable', async () => {
    montar(TarjetaModelo, props, entorno);
    await esperar();
    expect(q('descripcion')!.textContent!.trim()).toBe(DESCRIPCIONES_FAMILIA['llama3.2']![0]);
    expect(q('descripcion-original')!.textContent).toContain('Llama 3.2 goes small');
  });

  it('en inglés: la escrita en inglés y sin desplegable', async () => {
    idioma.value = 'en';
    montar(TarjetaModelo, props, entorno);
    await esperar();
    expect(q('descripcion')!.textContent!.trim()).toBe(DESCRIPCIONES_FAMILIA['llama3.2']![1]);
    expect(q('descripcion-original')).toBeNull();
  });

  it('en japonés: resumen traducido y el original disponible', async () => {
    idioma.value = 'ja';
    montar(TarjetaModelo, props, entorno);
    await esperar();
    expect(q('descripcion-original')).not.toBeNull();
    expect(q('descripcion')?.textContent ?? '').not.toMatch(/Llama 3\.2 goes small/);
  });
});
