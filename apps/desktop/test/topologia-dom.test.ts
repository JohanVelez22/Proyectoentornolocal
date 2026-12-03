// @vitest-environment happy-dom
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoServicio, Sitio } from '../src/shared/api';
import DiagramaTopologia from '../src/renderer/componentes/DiagramaTopologia.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useServicios } from '../src/renderer/stores/servicios';
import { useSitios } from '../src/renderer/stores/sitios';

/**
 * Vista «Diagrama» de Proyectos con un puente FALSO: resaltado del camino al pasar el ratón o con
 * el foco, clic en un sitio y en un servicio, y la banda «Requiere atención» con sus botones.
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
  nombre: id === 'nginx' ? 'Nginx' : id === 'mariadb' ? 'MariaDB' : id,
  version: '1',
  estado: e,
  puertos,
  pid: null,
});

const montados: { app: App; el: HTMLElement }[] = [];
let api: Record<string, unknown>;

beforeEach(() => {
  api = {
    topologia: { servicios: vi.fn(async () => ({ a: ['mysql'], b: ['mariadb'] })) },
    config: { leer: vi.fn(async () => ({ herramientas: { phpPorDefecto: null } })) },
    instalador: { instalados: vi.fn(async () => ['8.3']) },
    composer: { cambiarPhpPorDefecto: vi.fn(async () => undefined) },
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
  props: Record<string, unknown> = {},
): Promise<{ el: HTMLElement; router: Router; pinia: Pinia; abiertos: string[] }> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const vacia = { render: () => null };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['/', '/servicios', '/registros', '/proyectos', '/servicios/versiones/:servicio?'].map(
      (path) => ({
        path,
        name:
          path === '/'
            ? 'inicio'
            : path.startsWith('/servicios/versiones')
              ? 'servicios.versiones'
              : path.slice(1),
        component: vacia,
      }),
    ),
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  useSitios().aplicar([sitio('a'), sitio('b', { https: true })]);
  const s = useServicios();
  for (const x of servicios) s.porId[x.id] = x;
  const abiertos: string[] = [];
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(DiagramaTopologia, { ...props, onAbrirSitio: (id: string) => abiertos.push(id) }),
          ),
        ),
      ),
  });
  app.use(pinia);
  app.use(router);
  await router.push('/proyectos');
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('[data-nodo="dato:mysql"]')).not.toBeNull());
  await nextTick();
  return { el, router, pinia, abiertos };
}

const nodo = (el: HTMLElement, id: string): HTMLElement =>
  el.querySelector(`[data-nodo="${id}"]`) as HTMLElement;

describe('DiagramaTopologia', () => {
  it('pinta las cuatro columnas, los conectores y la lista equivalente para lectores de pantalla', async () => {
    const { el } = await montar([
      estado('nginx', 'encendido', [80]),
      estado('php-8.3', 'encendido', [9830]),
      estado('mysql', 'encendido', [3306]),
      estado('mariadb', 'encendido', [3307]),
    ]);
    expect([...el.querySelectorAll('.titulo-columna')].map((x) => x.textContent?.trim())).toEqual([
      `${t.columnas.sitios} ${t.totalSitios(2)}`,
      t.columnas.web,
      t.columnas.runtimes,
      t.columnas.datos,
    ]);
    expect(el.querySelectorAll('path.conector')).toHaveLength(5);
    expect(nodo(el, 'php:8.3').textContent).toContain(':9830');
    // La rama de PHP por defecto (la más reciente instalada) lleva la estrella, como en Versiones.
    await vi.waitFor(() =>
      expect(nodo(el, 'php:8.3').querySelector('[data-testid="php-por-defecto"]')).not.toBeNull(),
    );
    const lista = el.querySelector('[data-testid="topologia-lista"]')!;
    expect(lista.textContent).toContain(
      'a.test: Nginx 1, En marcha, puerto 80, puerto 443 → PHP 1, por defecto, En marcha, puerto 9830 → mysql 1',
    );
    // Todos los nodos con acción son botones con nombre accesible (alcanzables con Tab).
    for (const b of el.querySelectorAll<HTMLButtonElement>('button.nodo')) {
      expect(b.getAttribute('aria-label')).toBeTruthy();
      expect(b.tabIndex).not.toBe(-1);
    }
    expect(el.querySelector('[data-testid="topologia-atencion"]')).toBeNull();
  });

  it('pasar el ratón por un sitio resalta su camino y atenúa el resto; el foco hace lo mismo', async () => {
    const { el } = await montar([
      estado('nginx', 'encendido', [80]),
      estado('php-8.3', 'encendido', [9830]),
      estado('mysql', 'encendido', [3306]),
      estado('mariadb', 'encendido', [3307]),
    ]);
    nodo(el, 'sitio:a').dispatchEvent(new MouseEvent('mouseenter'));
    await nextTick();
    expect(nodo(el, 'dato:mysql').classList.contains('resaltado')).toBe(true);
    expect(nodo(el, 'dato:mariadb').classList.contains('atenuado')).toBe(true);
    expect(nodo(el, 'sitio:b').classList.contains('atenuado')).toBe(true);
    const arista = (id: string): Element => el.querySelector(`[data-arista="${id}"]`)!;
    expect(arista('php:8.3>dato:mysql').classList.contains('resaltado')).toBe(true);
    expect(arista('php:8.3>dato:mariadb').classList.contains('atenuado')).toBe(true);
    el.querySelector('.lienzo')!.dispatchEvent(new MouseEvent('mouseleave'));
    await nextTick();
    expect(el.querySelectorAll('.atenuado')).toHaveLength(0);
    nodo(el, 'dato:mariadb').dispatchEvent(new FocusEvent('focus'));
    await nextTick();
    expect(nodo(el, 'sitio:b').classList.contains('resaltado')).toBe(true);
    expect(nodo(el, 'sitio:a').classList.contains('atenuado')).toBe(true);
  });

  it('clic en un sitio abre su tarjeta; en un servicio, su tarjeta de Servicios', async () => {
    const { el, router, abiertos } = await montar([
      estado('nginx', 'encendido', [80]),
      estado('php-8.3', 'encendido', [9830]),
      estado('mysql', 'encendido', [3306]),
    ]);
    nodo(el, 'sitio:b').click();
    expect(abiertos).toEqual(['b']);
    nodo(el, 'dato:mysql').click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('servicios'));
    expect(router.currentRoute.value.query).toEqual({ foco: 'servicio:mysql' });
    // MariaDB sin instalar: también lleva a Servicios (para instalarla), en ámbar.
    expect(nodo(el, 'dato:mariadb').classList.contains('estado-noInstalado')).toBe(true);
    expect(el.querySelector('[data-arista="php:8.3>dato:mariadb"]')!.classList).toContain(
      'conector-aviso',
    );
  });

  it('banda «Requiere atención» con los nodos en error: abre su registro y su servicio', async () => {
    const { el, router } = await montar([
      estado('nginx', 'error', [80]),
      estado('php-8.3', 'encendido', [9830]),
      estado('mysql', 'encendido', [3306]),
      estado('mariadb', 'error', [3307]),
    ]);
    const banda = el.querySelector('[data-testid="topologia-atencion"]')!;
    expect(banda.textContent).toContain(t.atencion);
    expect(banda.textContent).toContain('Nginx');
    expect(banda.textContent).toContain('MariaDB');
    expect(el.querySelector('[data-arista="php:8.3>dato:mariadb"]')!.classList).toContain(
      'conector-error',
    );
    (banda.querySelector('[data-accion="registro"]') as HTMLElement).click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('registros'));
    expect(router.currentRoute.value.query).toEqual({ fuente: 'nginx' });
    (banda.querySelectorAll('[data-accion="servicio"]')[1] as HTMLElement).click();
    await vi.waitFor(() =>
      expect(router.currentRoute.value.query).toEqual({ foco: 'servicio:mariadb' }),
    );
  });

  it('soloSitio: solo el camino de ese proyecto y sin banda ni selector de PHP', async () => {
    const { el } = await montar(
      [
        estado('nginx', 'error', [80]),
        estado('php-8.3', 'encendido', [9830]),
        estado('mysql', 'encendido', [3306]),
      ],
      { soloSitio: 'a' },
    );
    expect(nodo(el, 'sitio:b')).toBeNull();
    expect(nodo(el, 'dato:mariadb')).toBeNull();
    expect(el.querySelector('[data-testid="topologia-atencion"]')).toBeNull();
    expect(el.querySelector('.php-defecto')).toBeNull();
  });
});
