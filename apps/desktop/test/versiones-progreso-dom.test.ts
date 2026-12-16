// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiEntorno } from '../src/shared/api';
import FilaVersion from '../src/renderer/componentes/FilaVersion.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useServicios } from '../src/renderer/stores/servicios';
import type { FilaVersion as TipoFila } from '../src/renderer/stores/versiones';

/**
 * Ronda del usuario: al instalar desde la pestaña «Versiones» se ve una barra con el porcentaje y
 * la fase (como en Servicios), y no solo los botones desactivados.
 */
const tx = diccionarios.es;

const fila = {
  version: '8.4.1',
  instalada: false,
  encendida: false,
  predeterminada: false,
  bloqueada: false,
  huella: 'firmada',
  instancia: null,
  puerto: null,
  actualizacion: null,
} as unknown as TipoFila;

let montada: { app: App; el: HTMLElement } | null = null;

beforeEach(() => {
  setActivePinia(createPinia());
  vi.stubGlobal('entorno', {
    instalador: { instalados: vi.fn(async () => []) },
    on: vi.fn(() => () => undefined),
  } as unknown as ApiEntorno);
});
afterEach(() => {
  montada?.app.unmount();
  montada?.el.remove();
  montada = null;
  vi.unstubAllGlobals();
});

async function montar(): Promise<{ el: HTMLElement; servicios: ReturnType<typeof useServicios> }> {
  const pinia = createPinia();
  setActivePinia(pinia);
  const servicios = useServicios();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(FilaVersion, {
        fila,
        servicio: 'php',
        interruptor: 'unica',
        conInterruptor: false,
        instanciaDeRama: null,
        resaltada: false,
        ocupada: true,
        instalable: true,
      }),
  });
  app.use(pinia);
  app.mount(el);
  montada = { app, el };
  await nextTick();
  return { el, servicios };
}

const progreso = (
  fase: 'descargando' | 'verificando' | 'extrayendo' | 'listo' | 'error',
  porcentaje: number,
  mensaje?: string,
) => ({ servicio: 'php', version: '8.4.1', fase, porcentaje, ...(mensaje ? { mensaje } : {}) });

describe('barra de progreso en la pestaña Versiones', () => {
  it('sin instalación en curso no hay barra', async () => {
    const { el } = await montar();
    expect(el.querySelector('[data-testid="avance-instalacion"]')).toBeNull();
  });

  it('muestra la fase y el porcentaje mientras descarga', async () => {
    const { el, servicios } = await montar();
    servicios.progreso['php@8.4.1'] = progreso('descargando', 42.6);
    await nextTick();
    const barra = el.querySelector('[data-testid="avance-instalacion"]');
    expect(barra?.textContent).toContain(tx.instalar.fases.descargando);
    expect(barra?.textContent).toContain('43%');
    expect(barra?.querySelector('.n-progress')).not.toBeNull();
  });

  it('al terminar se oculta; si falla queda el motivo sin porcentaje', async () => {
    const { el, servicios } = await montar();
    servicios.progreso['php@8.4.1'] = progreso('listo', 100);
    await nextTick();
    expect(el.querySelector('[data-testid="avance-instalacion"]')).toBeNull();
    servicios.progreso['php@8.4.1'] = progreso('error', 30, 'La huella no coincide.');
    await nextTick();
    const barra = el.querySelector('[data-testid="avance-instalacion"]');
    expect(barra?.textContent).toContain('La huella no coincide.');
    expect(barra?.textContent).not.toContain('%');
  });

  it('el progreso de otra versión no aparece en esta fila', async () => {
    const { el, servicios } = await montar();
    servicios.progreso['php@8.3.9'] = { ...progreso('descargando', 10), version: '8.3.9' };
    await nextTick();
    expect(el.querySelector('[data-testid="avance-instalacion"]')).toBeNull();
  });
});
