// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MiRed from '../src/renderer/componentes/herramientas/MiRed.vue';
import type { EquipoRed, LecturaRed } from '../src/shared/api';

/**
 * Acciones por equipo en «Mi red»: un posible intruso muestra TODAS sus acciones (copiar, ping,
 * ver carpetas, «Es mío» y «Bloquear») y van dentro del contenedor `.acc .herr-fila`, que baja de
 * línea cuando no caben (en vez de salirse del panel). Red simulada: nunca se leen datos reales.
 */

const INTRUSO: EquipoRed = {
  ip: '192.168.1.45',
  mac: '00:00:5e:00:53:45',
  nombre: null,
  origenNombre: null,
  fabricante: 'Espressif',
  ms: 20,
  estado: 'en_linea',
  esteEquipo: false,
  puerta: false,
  conocido: false,
  etiqueta: null,
};
const CONOCIDO: EquipoRed = {
  ip: '192.168.1.30',
  mac: '00:00:5e:00:53:30',
  nombre: 'Telefono demo',
  origenNombre: 'dns',
  fabricante: 'Apple',
  ms: 8,
  estado: 'en_linea',
  esteEquipo: false,
  puerta: false,
  conocido: true,
  etiqueta: 'Teléfono',
};
const LECTURA: LecturaRed = {
  adaptadores: [],
  equipos: [INTRUSO, CONOCIDO],
  escaneo: { permitido: true, motivo: null, red: '192.168.1.0/24', equipos: 254 },
};

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function montar() {
  setActivePinia(createPinia());
  const api = {
    on: vi.fn(() => () => {}),
    miRed: {
      lectura: vi.fn(async () => LECTURA),
      carpetas: vi.fn(async () => []),
      conexion: vi.fn(async () => ({ enUso: null })),
      ipPublica: vi.fn(async () => ({ ip: '203.0.113.7', version: 4 })),
    },
    sistema: { copiar: vi.fn(async () => undefined) },
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(MiRed))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  const flush = async () => {
    for (let i = 0; i < 6; i++) {
      await Promise.resolve();
      await nextTick();
    }
  };
  await flush();
  // La tabla se llena al pulsar «Leer la red» (no se lee sola al abrir la herramienta).
  el.querySelector<HTMLElement>('[data-testid="mi-red-leer"]')?.click();
  await flush();
  return el;
}

/** Fila de la tabla de equipos cuya primera celda es la IP dada. */
function fila(el: HTMLElement, ip: string): HTMLElement {
  const filas = Array.from(
    el.querySelectorAll<HTMLElement>('[data-testid="mi-red-tabla-equipos"] tbody tr'),
  );
  const f = filas.find((tr) => tr.querySelector('td')?.textContent?.trim() === ip);
  if (!f) throw new Error(`No se encontró la fila del equipo ${ip}`);
  return f;
}

describe('Mi red: acciones por equipo', () => {
  it('un posible intruso muestra copiar, ping, ver carpetas, «Es mío» y «Bloquear»', async () => {
    const el = await montar();
    const f = fila(el, '192.168.1.45');
    for (const id of [
      'mi-red-copiar-ip',
      'mi-red-ping',
      'mi-red-ver-carpetas',
      'mi-red-es-mio',
      'mi-red-bloquear',
    ]) {
      expect(f.querySelector(`[data-testid="${id}"]`), id).not.toBeNull();
    }
    // El intruso no ofrece «Quitar de conocidos».
    expect(f.querySelector('[data-testid="mi-red-quitar-conocido"]')).toBeNull();
  });

  it('las acciones van en el contenedor .acc .herr-fila, que puede bajar de línea', async () => {
    const el = await montar();
    const f = fila(el, '192.168.1.45');
    const cont = f.querySelector<HTMLElement>('td.acc .herr-fila');
    expect(cont, 'contenedor de acciones').not.toBeNull();
    // Todos los botones de la fila cuelgan de ese contenedor que envuelve.
    for (const id of ['mi-red-copiar-ip', 'mi-red-ping', 'mi-red-es-mio', 'mi-red-bloquear']) {
      expect(cont?.querySelector(`[data-testid="${id}"]`), id).not.toBeNull();
    }
  });

  it('un equipo de confianza ofrece «Quitar de conocidos», no «Es mío» ni «Bloquear»', async () => {
    const el = await montar();
    const f = fila(el, '192.168.1.30');
    expect(f.querySelector('[data-testid="mi-red-quitar-conocido"]')).not.toBeNull();
    expect(f.querySelector('[data-testid="mi-red-es-mio"]')).toBeNull();
    expect(f.querySelector('[data-testid="mi-red-bloquear"]')).toBeNull();
  });
});
