// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import EstadoVacio from '../src/renderer/componentes/EstadoVacio.vue';
import Ia from '../src/renderer/vistas/Ia.vue';
import { diccionarios } from '../src/renderer/i18n';
import { PANTALLAS } from '../src/renderer/rutas';
import { useServicios } from '../src/renderer/stores/servicios';
import { CLAVE_MOTOR_LOCAL, espacioDeModelos } from '../src/renderer/utilidades/iaLocal';
import type { EstadoLmStudioLocal, EstadoServicio } from '../src/shared/api';

/**
 * Q5b: IA › Local en dos subpestañas (Ollama | LM Studio): arriba lo común («Su equipo» y «¿Cuál
 * uso?»), después el control segmentado con el punto de estado de cada motor. Abre por omisión el
 * que está instalado y encendido (con los dos o ninguno, Ollama), recuerda la última elección y la
 * ruta `/ia/local/<motor>` manda sobre todo.
 */
const t = diccionarios.es.q5b.iaLocal;
const montados: { app: App; el: HTMLElement }[] = [];

const lm = (extra: Partial<EstadoLmStudioLocal> = {}): EstadoLmStudioLocal => ({
  estado: 'apagado',
  puerto: 1234,
  modelos: [],
  instalado: true,
  cli: false,
  comando: '',
  ...extra,
});
const ollama = (e: EstadoServicio['estado']): EstadoServicio => ({
  id: 'ollama',
  nombre: 'Ollama',
  version: '0.5',
  estado: e,
  puertos: [11434],
  pid: null,
});

const equipo = {
  cpu: { modelo: 'CPU de prueba', nucleos: 8, hilos: 16 },
  ramBytes: 16 * 1024 ** 3,
  gpu: null,
  disco: { unidad: 'C:', tipo: 'ssd', totalBytes: 500 * 1024 ** 3 },
  libreBytes: 100 * 1024 ** 3,
};

beforeEach(() => {
  window.localStorage.clear();
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 20));
};

async function montar(opciones: {
  ruta?: string;
  ollama?: EstadoServicio | null;
  instaladosOllama?: string[];
  modelosOllama?: { nombre: string; tamanoBytes: number; modificado: string }[];
  espacioUsado?: number | null;
  lm: EstadoLmStudioLocal;
}): Promise<{ el: HTMLElement; router: Router }> {
  const sinNada = vi.fn(async () => undefined);
  const ia = {
    explorarOllama: vi.fn(async () => ({
      entradas: [],
      equipo,
      recomendados: [],
      catalogo: { origen: 'incluido', fecha: '2026-01-01', antiguedadDias: 1 },
    })),
    explorarLmStudio: vi.fn(async () => ({ entradas: [], equipo, recomendados: [] })),
    lmStudioEstado: vi.fn(async () => opciones.lm),
    // Apagado, Ollama no responde: ni el propio ni uno externo.
    modelos: vi.fn(async () => {
      if (opciones.ollama?.estado !== 'encendido') throw new Error('sin conexión');
      return opciones.modelosOllama ?? [];
    }),
    espacioUsado: vi.fn(async () => opciones.espacioUsado ?? null),
    sugeridos: vi.fn(async () => []),
    espacioModelos: vi.fn(async () => null),
    bloqueEnv: vi.fn(async () => ''),
    listarProveedores: vi.fn(async () => []),
    compatibilidad: vi.fn(async () => ({ sugerencia: null, modelos: [] })),
    localesIa: vi.fn(async () => ({
      ollama: { puerto: 11434, autoIniciar: false },
      lmstudio: { puerto: 1234, autoIniciar: false },
    })),
  };
  const apiBase = {
    ia: new Proxy(ia, { get: (o, k) => (o as Record<string, unknown>)[k as string] ?? sinNada }),
    instalador: {
      instalados: vi.fn(async () => opciones.instaladosOllama ?? []),
      listarVersiones: vi.fn(async () => ({ versiones: [], origen: 'vivo', fecha: null })),
    },
    servicios: { iniciar: sinNada },
    config: { leer: vi.fn(async () => ({})) },
    on: () => () => undefined,
  };
  (window as unknown as { entorno: unknown }).entorno = new Proxy(apiBase, {
    get: (o, k) =>
      (o as Record<string, unknown>)[k as string] ?? new Proxy({}, { get: () => sinNada }),
  });
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      ...PANTALLAS.map((p) => ({
        path: p.path,
        name: p.name,
        component: { render: () => null },
      })),
      { path: '/:p(.*)*', component: { render: () => null } },
    ],
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  if (opciones.ollama) useServicios().porId['ollama'] = opciones.ollama;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Ia))),
      ),
  });
  app.component('EstadoVacio', EstadoVacio);
  app.use(pinia);
  app.use(router);
  await router.push(opciones.ruta ?? '/ia/local');
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, router };
}

const marcado = (el: HTMLElement): string | null =>
  el.querySelector('.n-radio-button--checked input')?.getAttribute('value') ??
  el.querySelector('.n-radio-button--checked [data-motor]')?.getAttribute('data-motor') ??
  el.querySelector('[data-motor].n-radio-button--checked')?.getAttribute('data-motor') ??
  null;
const estadoDe = (el: HTMLElement, m: string): string | null =>
  el.querySelector(`[data-motor="${m}"]`)?.getAttribute('data-estado') ?? null;

describe('IA › Local en dos subpestañas', () => {
  it('arriba lo común: «Su equipo» y «¿Cuál uso?»; abajo el control con el estado de cada motor', async () => {
    const { el } = await montar({
      ollama: ollama('encendido'),
      instaladosOllama: ['0.5'],
      lm: lm({ instalado: false }),
    });
    expect(el.querySelectorAll('[data-testid="explorador-equipo"]')).toHaveLength(1);
    const cual = el.querySelector('[data-testid="ia-cual-uso"]')!;
    expect(cual.textContent).toContain(t.cualUso);
    expect(cual.textContent).toContain(t.cualUsoOllama);
    expect(cual.textContent).toContain(t.cualUsoLmStudio);
    expect(el.querySelectorAll('[data-testid="ia-motores"] [data-motor]')).toHaveLength(2);
    expect(estadoDe(el, 'ollama')).toBe('encendido');
    expect(estadoDe(el, 'lmstudio')).toBe('noInstalado');
  });

  it('por omisión abre el motor instalado y encendido (aquí, LM Studio)', async () => {
    const { el } = await montar({
      ollama: ollama('apagado'),
      instaladosOllama: ['0.5'],
      lm: lm({ estado: 'encendido', cli: true }),
    });
    await vi.waitFor(() => expect(el.querySelector('[data-testid="ia-lmstudio"]')).not.toBeNull());
    expect(marcado(el)).toBe('lmstudio');
    expect(estadoDe(el, 'lmstudio')).toBe('encendido');
    // La franja del equipo es una sola, no una por motor.
    expect(el.querySelectorAll('[data-testid="explorador-equipo"]')).toHaveLength(1);
  });

  it('con los dos encendidos, o ninguno instalado, abre Ollama', async () => {
    const dos = await montar({
      ollama: ollama('encendido'),
      instaladosOllama: ['0.5'],
      lm: lm({ estado: 'encendido', cli: true }),
    });
    expect(dos.el.querySelector('[data-testid="ia-lmstudio"]')).toBeNull();
    expect(marcado(dos.el)).toBe('ollama');
    const ninguno = await montar({ lm: lm({ instalado: false }) });
    expect(ninguno.el.querySelector('[data-testid="ia-lmstudio"]')).toBeNull();
    expect(marcado(ninguno.el)).toBe('ollama');
  });

  it('elegir una subpestaña cambia la ruta y se recuerda para la próxima vez', async () => {
    const { el, router } = await montar({
      ollama: ollama('encendido'),
      instaladosOllama: ['0.5'],
      lm: lm({ cli: true }),
    });
    expect(marcado(el)).toBe('ollama');
    (el.querySelector('[data-motor="lmstudio"] input') as HTMLElement).click();
    await esperar();
    expect(router.currentRoute.value.path).toBe('/ia/local/lmstudio');
    expect(window.localStorage.getItem(CLAVE_MOTOR_LOCAL)).toBe('lmstudio');
    expect(el.querySelector('[data-testid="ia-lmstudio"]')).not.toBeNull();

    // Otra visita a /ia/local sin motor: abre la última elegida, aunque Ollama esté encendido.
    const otra = await montar({
      ollama: ollama('encendido'),
      instaladosOllama: ['0.5'],
      lm: lm({ cli: true }),
    });
    expect(marcado(otra.el)).toBe('lmstudio');
  });

  it('la ruta /ia/local/ollama manda sobre lo recordado y sobre el estado', async () => {
    window.localStorage.setItem(CLAVE_MOTOR_LOCAL, 'lmstudio');
    const { el } = await montar({
      ruta: '/ia/local/ollama',
      ollama: ollama('apagado'),
      instaladosOllama: ['0.5'],
      lm: lm({ estado: 'encendido', cli: true }),
    });
    expect(marcado(el)).toBe('ollama');
    expect(el.querySelector('[data-testid="ia-lmstudio"]')).toBeNull();
  });
});

describe('IA › Local: título neutral y espacio usado', () => {
  const GB = 1024 ** 3;
  it('el título no nombra a Ollama (también se ve con LM Studio)', async () => {
    const { el } = await montar({ ollama: ollama('encendido'), lm: lm() });
    const h2 = el.querySelector('h2.titulo-local')!;
    expect(h2.textContent).toBe(diccionarios.es.ia.local.titulo);
    expect(h2.textContent).not.toContain('Ollama');
  });

  it('espacioDeModelos: carpeta de datos, o la suma de la lista si el Ollama es externo (0 B)', () => {
    const lista = [{ tamanoBytes: 3.1 * GB }, { tamanoBytes: 4.4 * GB }];
    expect(espacioDeModelos(5 * GB, lista)).toBe(5 * GB);
    expect(espacioDeModelos(0, lista)).toBeCloseTo(7.5 * GB, -3);
    expect(espacioDeModelos(null, lista)).toBeCloseTo(7.5 * GB, -3);
    expect(espacioDeModelos(0, [])).toBe(0);
    expect(espacioDeModelos(0, null)).toBeNull();
    expect(espacioDeModelos(null, null)).toBeNull();
  });

  it('sin dato (ni carpeta ni lista) la línea no se muestra', async () => {
    const { el } = await montar({ ollama: ollama('encendido'), lm: lm(), espacioUsado: null });
    expect(el.querySelector('[data-testid="ia-espacio-usado"]')).toBeNull();
  });
});
