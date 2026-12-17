// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EstadoDictado, EstadoLecturaNube } from '../src/shared/api';
import PestanaVoz from '../src/renderer/componentes/PestanaVoz.vue';
import { es } from '../src/renderer/i18n/es';

/**
 * IA › Voz: los proveedores se ven y se agregan como en IA › Nube (el mismo alta), los que no
 * transcriben o no tienen voces se dicen, y la voz de un proveedor pide su propio aviso de nube.
 */
const t = es.multimedia.ajustes;

const DICTADO: EstadoDictado = {
  config: {
    via: 'proveedor',
    modeloLocal: null,
    proveedorId: 'openai',
    modelo: null,
    idioma: 'app',
    nubeAceptada: null,
  },
  local: { motor: false, modelos: [] },
  proveedores: [
    { id: 'openai', nombre: 'OpenAI', tipo: 'openai', sale: true, modeloSugerido: 'whisper-1' },
  ],
  sinAudio: [{ id: 'claude', nombre: 'Claude' }],
  idiomas: ['app', 'auto'],
  disponible: false,
  motivo: 'nubeSinAceptar',
  sale: true,
  quien: 'OpenAI',
};

const LECTURA: EstadoLecturaNube = {
  config: { proveedorId: null, modelo: null, voz: null, nubeAceptada: null },
  proveedores: [
    {
      id: 'openai',
      nombre: 'OpenAI',
      tipo: 'openai',
      sale: true,
      modeloSugerido: 'gpt-4o-mini-tts',
      vozSugerida: 'alloy',
      voces: ['alloy', 'nova'],
    },
  ],
  sinVoz: [{ id: 'claude', nombre: 'Claude' }],
  vocesOpenAi: ['alloy', 'nova'],
  disponible: false,
  motivo: 'sinConfigurar',
  sale: false,
  quien: null,
};

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(dictado: EstadoDictado = DICTADO) {
  const lecturaNube = {
    estado: vi.fn(async () => LECTURA),
    guardar: vi.fn(async (c: unknown) => c),
    sintetizar: vi.fn(),
    cancelar: vi.fn(async () => undefined),
  };
  const entorno = {
    dictado: { estado: vi.fn(async () => dictado), guardar: vi.fn() },
    lecturaNube,
    ia: { proveedores: vi.fn(async () => []) },
    herramientas: { vozEstado: vi.fn(async () => ({ motor: { instalado: false }, voces: [] })) },
    telegram: { configurar: vi.fn(async () => undefined) },
    on: () => () => undefined,
  };
  (window as unknown as { entorno: unknown }).entorno = entorno;
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', name: 'inicio', component: { render: () => null } }],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(PestanaVoz))),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() =>
    expect(el.querySelector('[data-testid="voz-lectura-proveedor"]')).not.toBeNull(),
  );
  await nextTick();
  return { el, entorno, lecturaNube };
}

describe('IA › Voz: proveedores como en IA › Nube', () => {
  it('el dictado dice cómo se transcribe, qué proveedores no transcriben y ofrece «Agregar proveedor»', async () => {
    const { el } = await montar();
    expect(el.textContent).toContain(t.comoTranscribe);
    expect(el.querySelector('[data-testid="voz-sin-audio"]')!.textContent).toContain('Claude');
    expect(el.querySelector('[data-testid="voz-agregar-proveedor"]')!.textContent).toContain(
      t.agregarProveedor,
    );
    // El aviso de la nube del dictado sigue ahí.
    expect(el.querySelector('[data-testid="voz-aviso-nube"]')).not.toBeNull();
  });

  it('«Agregar proveedor» abre el mismo alta que IA › Nube', async () => {
    const { el } = await montar();
    el.querySelector<HTMLButtonElement>('[data-testid="voz-agregar-proveedor"]')!.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain(es.ia.dialogo.nuevo));
    expect(document.body.textContent).toContain(es.ia.dialogo.tipo);
  });

  it('la voz de un proveedor pide su aviso (el texto sale) antes de poder guardarla', async () => {
    const { el, lecturaNube } = await montar();
    expect(el.querySelector('[data-testid="voz-lectura-sin-voz"]')!.textContent).toContain(
      'Claude',
    );
    const aviso = el.querySelector('[data-testid="voz-lectura-aviso-nube"]')!;
    expect(aviso.textContent).toContain(t.avisoNubeLectura.replace('{proveedor}', 'OpenAI'));
    const guardar = el.querySelector<HTMLButtonElement>('[data-testid="voz-lectura-guardar"]')!;
    expect(guardar.disabled).toBe(true);
    aviso.querySelector<HTMLElement>('.n-checkbox')!.click();
    await nextTick();
    expect(guardar.disabled).toBe(false);
    guardar.click();
    await vi.waitFor(() => expect(lecturaNube.guardar).toHaveBeenCalled());
    expect(lecturaNube.guardar).toHaveBeenCalledWith(
      { proveedorId: 'openai', modelo: null, voz: null },
      true,
    );
    // Por omisión no hay voz de proveedor: no se ofrece quitarla.
    expect(el.querySelector('[data-testid="voz-lectura-quitar"]')).toBeNull();
  });
});

describe('IA › Voz: un solo aviso y el motivo de «Guardar»', () => {
  const LOCAL_SIN_MOTOR: EstadoDictado = {
    ...DICTADO,
    config: { ...DICTADO.config, via: 'local', proveedorId: null },
    proveedores: [],
    disponible: false,
    motivo: 'sinMotor',
    sale: false,
    quien: null,
  };

  it('«falta whisper.cpp» se dice una sola vez: en el cuadro, no también junto a Guardar', async () => {
    const { el } = await montar(LOCAL_SIN_MOTOR);
    expect(el.querySelector('[data-testid="voz-falta-local"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="voz-estado"]')).toBeNull();
  });

  it('con «Con un proveedor» y ninguno agregado, junto a «Guardar» se dice qué falta', async () => {
    const { el } = await montar(LOCAL_SIN_MOTOR);
    el.querySelector<HTMLElement>('[data-testid="voz-via-proveedor"]')!.click();
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="voz-estado"]')?.textContent).toContain(
        t.guardarSinProveedor,
      ),
    );
    expect(el.querySelector('[data-testid="voz-estado"]')!.textContent).toContain(t.sinGuardar);
    expect(el.querySelector<HTMLButtonElement>('[data-testid="voz-guardar"]')!.disabled).toBe(true);
  });
});
