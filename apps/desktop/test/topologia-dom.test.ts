// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoServicio, Sitio } from '../src/shared/api';
import DiagramaTopologia from '../src/renderer/componentes/DiagramaTopologia.vue';
import { useServicios } from '../src/renderer/stores/servicios';
import { useSitios } from '../src/renderer/stores/sitios';
import { useTopologia } from '../src/renderer/stores/topologia';

/**
 * Sección «Topología» de un proyecto (`DiagramaTopologia` con `soloSitio`): el mismo bloque por
 * sitio de la vista «Diagrama», con un puente FALSO. Sin `soloSitio` pinta un bloque por proyecto.
 */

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

beforeEach(() => {
  const api = {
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
): Promise<{ el: HTMLElement; router: Router; abiertos: string[] }> {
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
  await vi.waitFor(() => expect(useTopologia().cargado).toBe(true));
  await nextTick();
  return { el, router, abiertos };
}

const nodo = (el: HTMLElement, id: string): HTMLElement =>
  el.querySelector(`[data-nodo="${id}"]`) as HTMLElement;

const servicios = [
  estado('nginx', 'encendido', [80]),
  estado('php-8.3', 'encendido', [9830]),
  estado('mysql', 'encendido', [3306]),
];

describe('DiagramaTopologia (sección «Topología» de un proyecto)', () => {
  it('solo el bloque de ese proyecto: su camino, sin los de los demás', async () => {
    const { el } = await montar(servicios, { soloSitio: 'a' });
    expect(el.querySelectorAll('[data-testid="bloque-sitio"]')).toHaveLength(1);
    expect(nodo(el, 'web:nginx')).not.toBeNull();
    expect(nodo(el, 'php:8.3').textContent).toContain(':9830');
    expect(nodo(el, 'dato:mysql')).not.toBeNull();
    expect(nodo(el, 'dato:mariadb')).toBeNull();
    expect(el.querySelectorAll('path.conector').length).toBe(3);
    // Ni banda de atención ni selector de PHP: eso es de la vista «Diagrama».
    expect(el.querySelector('[data-testid="topologia-atencion"]')).toBeNull();
    expect(el.querySelector('.php-defecto')).toBeNull();
  });

  it('la rama de PHP por defecto lleva la estrella y el camino se lee en texto', async () => {
    const { el } = await montar(servicios, { soloSitio: 'a' });
    await vi.waitFor(() =>
      expect(nodo(el, 'php:8.3').querySelector('[data-testid="php-por-defecto"]')).not.toBeNull(),
    );
    expect(el.querySelector('[data-testid="bloque-camino"]')!.textContent).toContain(
      'a.test: Nginx 1, En marcha, puerto 80 → PHP 1, por defecto, En marcha, puerto 9830 → mysql 1',
    );
    // Todos los nodos con acción son botones con nombre accesible (alcanzables con Tab).
    for (const b of el.querySelectorAll<HTMLButtonElement>('button.nodo')) {
      expect(b.getAttribute('aria-label')).toBeTruthy();
      expect(b.tabIndex).not.toBe(-1);
    }
  });

  it('sin soloSitio, un bloque por proyecto, cada uno con su base de datos', async () => {
    const { el } = await montar([...servicios, estado('mariadb', 'apagado', [3307])]);
    const bloques = [...el.querySelectorAll('[data-testid="bloque-sitio"]')];
    expect(bloques.map((b) => b.getAttribute('data-sitio'))).toEqual(['a', 'b']);
    expect(bloques[0]!.querySelector('[data-nodo="dato:mysql"]')).not.toBeNull();
    expect(bloques[0]!.querySelector('[data-nodo="dato:mariadb"]')).toBeNull();
    expect(bloques[1]!.querySelector('[data-nodo="dato:mariadb"]')).not.toBeNull();
    expect(bloques[1]!.querySelector('[data-nodo="dato:mysql"]')).toBeNull();
  });

  it('clic en el encabezado abre el proyecto; en un servicio, su tarjeta de Servicios', async () => {
    const { el, router, abiertos } = await montar(servicios, { soloSitio: 'b' });
    (el.querySelector('.cabeza-sitio') as HTMLElement).click();
    expect(abiertos).toEqual(['b']);
    nodo(el, 'web:nginx').click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('servicios'));
    expect(router.currentRoute.value.query).toEqual({ foco: 'servicio:nginx' });
  });

  it('MariaDB sin instalar: ámbar y también lleva a Servicios para instalarla', async () => {
    const { el, router } = await montar(servicios, { soloSitio: 'b' });
    expect(nodo(el, 'dato:mariadb').classList.contains('estado-noInstalado')).toBe(true);
    expect(el.querySelector('[data-arista="php:8.3>dato:mariadb"]')!.classList).toContain(
      'conector-aviso',
    );
    nodo(el, 'dato:mariadb').click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('servicios'));
    expect(router.currentRoute.value.query).toEqual({ foco: 'servicio:mariadb' });
  });

  it('un servicio con error pinta su conector en rojo', async () => {
    const { el } = await montar([...servicios.slice(0, 2), estado('mysql', 'error', [3306])], {
      soloSitio: 'a',
    });
    expect(el.querySelector('[data-arista="php:8.3>dato:mysql"]')!.classList).toContain(
      'conector-error',
    );
  });
});
