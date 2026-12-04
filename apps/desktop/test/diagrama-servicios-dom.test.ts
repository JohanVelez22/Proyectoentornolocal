// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoServicio, Sitio } from '../src/shared/api';
import DiagramaServicios from '../src/renderer/componentes/DiagramaServicios.vue';
import { diccionarios } from '../src/renderer/i18n';
import { usePreferencias } from '../src/renderer/stores/preferencias';
import { useServicios } from '../src/renderer/stores/servicios';
import { useSitios } from '../src/renderer/stores/sitios';

/**
 * Vista «Diagrama» rediseñada (P8): cabecera de estado, nodo central, filas de runtimes y
 * servicios con chips de frameworks, pie «También en este equipo» y conectores que solo se animan
 * cuando el destino está en marcha y el movimiento no está reducido.
 */
const t = diccionarios.es.topologia;

const sitio = (id: string, extra: Partial<Sitio> = {}): Sitio =>
  ({
    id,
    nombre: id,
    dominio: `${id}.test`,
    alias: [],
    carpeta: `C:/p/${id}`,
    tipo: 'laravel',
    php: '8.3',
    https: false,
    puertoProxy: null,
    runtimes: {},
    procesos: [],
    ...extra,
  }) as unknown as Sitio;

const estado = (id: string, e: EstadoServicio['estado'], puertos: number[]): EstadoServicio => ({
  id,
  nombre: id === 'nginx' ? 'Nginx' : id,
  version: '1',
  estado: e,
  puertos,
  pid: null,
});

const montados: { app: App; el: HTMLElement }[] = [];

beforeEach(() => {
  const api = {
    topologia: { servicios: vi.fn(async () => ({ a: ['mysql'], b: ['redis'] })) },
    config: { leer: vi.fn(async () => ({ herramientas: { phpPorDefecto: null } })) },
    instalador: { instalados: vi.fn(async () => ['8.3']) },
    composer: { cambiarPhpPorDefecto: vi.fn(async () => undefined) },
    herramientas: {
      entorno: vi.fn(async () => ({
        path: [],
        variables: [],
        herramientas: [
          { nombre: 'PHP', versiones: ['8.3'] },
          { nombre: 'Composer', versiones: ['2.8.1'] },
          { nombre: 'git', versiones: ['2.47'] },
          { nombre: 'gh', versiones: [] },
        ],
      })),
    },
    https: { estado: vi.fn(async () => null) },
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

async function montar(
  servicios: EstadoServicio[],
  opciones: { reducido?: boolean; forzadas?: boolean } = {},
): Promise<HTMLElement> {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((q: string) => ({
      matches: q.includes('reduced-motion') && opciones.reducido === true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })),
  );
  const el = document.createElement('div');
  document.body.appendChild(el);
  const vacia = { render: () => null };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['/', '/servicios', '/registros', '/servicios/versiones/:servicio?'].map((path) => ({
      path,
      name:
        path === '/'
          ? 'inicio'
          : path.startsWith('/servicios/v')
            ? 'servicios.versiones'
            : path.slice(1),
      component: vacia,
    })),
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  useSitios().aplicar([sitio('a'), sitio('b', { https: true }), sitio('c', { tipo: 'wordpress' })]);
  usePreferencias().animacionesForzadas = opciones.forzadas === true;
  const s = useServicios();
  for (const x of servicios) s.porId[x.id] = x;
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () => h(NDialogProvider, null, () => h(DiagramaServicios))),
      ),
  });
  app.use(pinia);
  app.use(router);
  await router.push('/');
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('[data-nodo="dato:mysql"]')).not.toBeNull());
  await vi.waitFor(() =>
    expect(el.querySelector('[data-testid="diagrama-tambien"]')).not.toBeNull(),
  );
  await nextTick();
  return el;
}

const todosOn = [
  estado('nginx', 'encendido', [80]),
  estado('php-8.3', 'encendido', [9830]),
  estado('mysql', 'encendido', [3306]),
  estado('redis', 'apagado', [6379]),
];

describe('DiagramaServicios', () => {
  it('cabecera con el recuento, un punto por servicio, nodo central, filas, chips y pie', async () => {
    const el = await montar(todosOn);
    expect(el.querySelector('[data-testid="diagrama-estado"]')!.textContent).toContain(
      t.resumen.algunos(3, 4),
    );
    const puntos = [...el.querySelectorAll('[data-testid="diagrama-punto"]')];
    expect(puntos).toHaveLength(4);
    expect(puntos.every((p) => p.getAttribute('title'))).toBe(true);
    const hub = el.querySelector('[data-testid="diagrama-hub"]')!;
    expect(hub.textContent).toContain(t.totalSitios(3));
    expect(hub.textContent).toContain('https://*.test');
    expect(hub.querySelector('[data-servidor="nginx"]')!.classList).toContain('activo');
    expect(hub.querySelector('[data-servidor="apache"]')!.classList).not.toContain('activo');
    expect(hub.textContent).toContain(':80');
    const php = el.querySelector('[data-nodo="php:8.3"]')!;
    expect(php.textContent).toContain(t.totalSitios(3));
    expect(php.textContent).toContain(':9830');
    expect(
      [...php.querySelectorAll('[data-testid="diagrama-chip"]')].map((c) => c.textContent?.trim()),
    ).toEqual(['Laravel2', 'WP']);
    const pie = el.querySelector('[data-testid="diagrama-tambien"]')!;
    expect(pie.textContent).toContain('Composer');
    expect(pie.textContent).toContain('2.8.1');
    expect(pie.textContent).toContain('git');
    expect(pie.textContent).not.toContain('PHP');
    expect(el.querySelectorAll('path.conector')).toHaveLength(3);
  });

  it('resume «todos encendidos» y «todo apagado»', async () => {
    const on = await montar([
      estado('nginx', 'encendido', [80]),
      estado('php-8.3', 'encendido', [9830]),
      estado('mysql', 'encendido', [3306]),
      estado('redis', 'encendido', [6379]),
    ]);
    expect(on.querySelector('.resumen')!.textContent).toBe(t.resumen.todos);
    const off = await montar([
      estado('nginx', 'apagado', [80]),
      estado('php-8.3', 'apagado', [9830]),
      estado('mysql', 'apagado', [3306]),
      estado('redis', 'apagado', [6379]),
    ]);
    expect(off.querySelector('.resumen')!.textContent).toBe(t.resumen.ninguno);
  });

  it('solo los destinos en marcha llevan flujo animado; los apagados quedan quietos', async () => {
    const el = await montar(todosOn);
    const flujos = [...el.querySelectorAll('path.flujo')].map((p) => p.getAttribute('data-flujo'));
    expect(flujos.sort()).toEqual(['dato:mysql', 'php:8.3']);
    expect(el.querySelector('[data-arista="hub>dato:redis"]')!.classList).toContain(
      'conector-aviso',
    );
    expect(el.querySelector('[data-arista="hub>dato:mysql"]')!.classList).toContain('vivo');
  });

  it('con movimiento reducido no hay animación, salvo que se fuerce en Ajustes', async () => {
    const quieto = await montar(todosOn, { reducido: true });
    expect(quieto.querySelectorAll('path.flujo')).toHaveLength(0);
    expect(quieto.querySelector('[data-arista="hub>dato:mysql"]')!.classList).toContain('vivo');
    const forzado = await montar(todosOn, { reducido: true, forzadas: true });
    expect(forzado.querySelectorAll('path.flujo').length).toBeGreaterThan(0);
  });

  it('«N sitios» despliega la lista de sitios de la fila', async () => {
    const el = await montar(todosOn);
    (el.querySelector('[data-nodo="php:8.3"] .sitios-boton') as HTMLElement).click();
    await nextTick();
    expect(el.querySelectorAll('[data-nodo="php:8.3"] .sitio-enlace')).toHaveLength(3);
  });

  it('no usa v-html', () => {
    const f = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'componentes', 'DiagramaServicios.vue'),
      'utf8',
    );
    expect(f).not.toContain('v-html');
  });
});
