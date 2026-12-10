// @vitest-environment happy-dom
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoServicio, RelacionBaseProyecto, Sitio } from '../src/shared/api';
import SeccionBaseProyecto from '../src/renderer/componentes/SeccionBaseProyecto.vue';
import BasesDeDatos from '../src/renderer/vistas/BasesDeDatos.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useServicios } from '../src/renderer/stores/servicios';
import { useSitios } from '../src/renderer/stores/sitios';

/**
 * P10 en un DOM real con un puente FALSO: la sección «Base de datos» de un proyecto (qué base usa,
 * dónde, cuánto ocupa, si existe, y la acción que toca) y la columna «Proyecto» de Bases de datos.
 */
const t = diccionarios.es.p10.base;

const montados: { app: App; el: HTMLElement }[] = [];
let relacion: RelacionBaseProyecto[];
let llamadas: { ns: string; fn: string; args: unknown[] }[];
let llamadasRouter: unknown[];
let propias: Record<string, Record<string, (...a: unknown[]) => unknown>>;

/** Puente falso: lo que no se define responde `[]` (listas vacías) y queda registrado. */
function puente(): unknown {
  return new Proxy(
    {},
    {
      get(_d, ns: string) {
        if (ns === 'on') return () => () => undefined;
        return new Proxy(
          {},
          {
            get(_d2, fn: string) {
              return async (...args: unknown[]) => {
                llamadas.push({ ns, fn, args });
                const propia = propias[ns]?.[fn];
                return propia ? propia(...args) : [];
              };
            },
          },
        );
      },
    },
  );
}

const sitio = (id: string, nombre: string): Sitio =>
  ({
    id,
    nombre,
    dominio: `${id}.test`,
    alias: [],
    carpeta: `C:/Proyectos/${id}`,
    tipo: 'laravel',
    php: '8.3',
    https: true,
  }) as unknown as Sitio;

const fila = (
  sitioId: string,
  extra: Partial<RelacionBaseProyecto> = {},
): RelacionBaseProyecto => ({
  sitioId,
  base: { motor: 'mysql', nombre: 'tienda', host: '127.0.0.1', puerto: 3306, origen: '.env' },
  instancia: { id: 'mysql@8.4', servicio: 'mysql', puerto: 3306, predeterminada: true },
  estado: 'existe',
  tamanoBytes: 3 * 1024 * 1024,
  ...extra,
});

beforeEach(() => {
  llamadas = [];
  llamadasRouter = [];
  relacion = [];
  propias = {
    adminer: {
      relacion: () => relacion,
      disponibilidad: () => ({ disponible: true, motivo: '' }),
    },
    bd: {
      listar: () => [
        { nombre: 'tienda', tamanoBytes: 2048 },
        { nombre: 'huerfana', tamanoBytes: 10 },
      ],
    },
    instalador: { instalados: (s: unknown) => (s === 'mysql' ? ['8.4'] : []) },
  };
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: puente() }));
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

function montar(c: Component, props: Record<string, unknown> = {}, antes?: (p: Pinia) => void) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => null } },
      { path: '/proyectos', name: 'proyectos', component: { render: () => null } },
      { path: '/bases', name: 'basesDeDatos', component: { render: () => null } },
      { path: '/ayuda/:capitulo', name: 'ayuda', component: { render: () => null } },
    ],
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  antes?.(pinia);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(c, props))),
      ),
  });
  app.use(pinia);
  const push = router.push.bind(router);
  router.push = (to) => {
    llamadasRouter.push(to);
    return push(to);
  };
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return { el, router };
}

const texto = (el: HTMLElement, id: string): string =>
  el.querySelector(`[data-testid="${id}"]`)?.textContent?.trim() ?? '';

describe('Proyectos › sección «Base de datos»', () => {
  it('base que existe: motor, nombre, servidor, tamaño y acciones; nunca la contraseña', async () => {
    relacion = [fila('tienda')];
    const { el } = montar(SeccionBaseProyecto, { sitio: sitio('tienda', 'Tienda') });
    await vi.waitFor(() => expect(texto(el, 'base-nombre')).toBe('tienda'));
    expect(texto(el, 'base-estado')).toBe(t.estados.existe);
    const todo = el.textContent ?? '';
    expect(todo).toContain('MySQL');
    expect(todo).toContain(t.servidor('127.0.0.1', '3306'));
    expect(todo).toContain(t.origen('.env'));
    expect(todo).toMatch(/3(,|\.)0 MB|3 MB/);
    expect(el.querySelector('[data-testid="base-abrir"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="base-respaldar"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="base-ver"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="base-crear"]')).toBeNull();
    expect(todo.toLowerCase()).not.toContain('password');
  });

  it('la base del .env no existe: lo dice y «Crear la base» la crea en la instancia del proyecto', async () => {
    relacion = [fila('tienda', { estado: 'no_existe', tamanoBytes: null })];
    const { el } = montar(SeccionBaseProyecto, { sitio: sitio('tienda', 'Tienda') });
    await vi.waitFor(() => expect(texto(el, 'base-estado')).toBe(t.estados.noExiste));
    expect(texto(el, 'base-explicacion')).toBe(t.explicaciones.noExiste('tienda'));
    (el.querySelector('[data-testid="base-crear"]') as HTMLButtonElement).click();
    await vi.waitFor(() =>
      expect(llamadas.find((l) => l.ns === 'bd' && l.fn === 'crear')?.args).toEqual([
        'mysql@8.4',
        'tienda',
      ]),
    );
    // Después vuelve a preguntar la relación (la etiqueta pasa a «Existe»).
    await vi.waitFor(() =>
      expect(llamadas.filter((l) => l.fn === 'relacion').length).toBeGreaterThan(1),
    );
  });

  it('servidor apagado: lo explica y ofrece encenderlo', async () => {
    relacion = [fila('tienda', { estado: 'apagado', tamanoBytes: null })];
    const { el } = montar(SeccionBaseProyecto, { sitio: sitio('tienda', 'Tienda') });
    await vi.waitFor(() => expect(texto(el, 'base-explicacion')).toBe(t.explicaciones.apagado));
    (el.querySelector('[data-testid="base-encender"]') as HTMLButtonElement).click();
    await vi.waitFor(() =>
      expect(llamadas.find((l) => l.ns === 'servicios' && l.fn === 'iniciar')?.args).toEqual([
        'mysql@8.4',
      ]),
    );
  });

  it('sin base: lo dice claramente y no ofrece acciones', async () => {
    relacion = [
      fila('web', { base: null, instancia: null, estado: 'sin_base', tamanoBytes: null }),
    ];
    const { el } = montar(SeccionBaseProyecto, { sitio: sitio('web', 'Web') });
    await vi.waitFor(() => expect(texto(el, 'base-explicacion')).toBe(t.explicaciones.sinBase));
    expect(el.querySelector('button')).toBeNull();
  });
});

describe('Bases de datos › columna «Proyecto»', () => {
  it('cada base dice qué proyecto la usa (enlace) o «Sin proyecto»', async () => {
    relacion = [fila('tienda'), fila('web', { base: null, instancia: null, estado: 'sin_base' })];
    const mysql = {
      id: 'mysql',
      nombre: 'MySQL',
      categoria: 'datos',
      version: '8.4.0',
      estado: 'encendido',
      puertos: [3306],
      pid: 1,
    } as unknown as EstadoServicio;
    const { el, router } = montar(BasesDeDatos, {}, () => {
      useServicios().hidratar([mysql]);
      useSitios().hidratar([sitio('tienda', 'Tienda Online'), sitio('web', 'Web')]);
    });
    await vi.waitFor(() =>
      expect(el.querySelectorAll('[data-testid="base-proyecto"]').length).toBe(2),
    );
    await vi.waitFor(() => expect(el.textContent).toContain('Tienda Online'));
    const celdas = [...el.querySelectorAll('[data-testid="base-proyecto"]')];
    const deTienda = celdas.find((c) => c.closest('tr')?.textContent?.includes('tienda'))!;
    const deHuerfana = celdas.find((c) => c.closest('tr')?.textContent?.includes('huerfana'))!;
    expect(deHuerfana.textContent?.trim()).toBe(t.sinProyecto);
    const enlace = deTienda.querySelector('button') as HTMLButtonElement;
    expect(enlace.getAttribute('aria-label')).toBe(t.irAlProyecto('Tienda Online'));
    enlace.click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('proyectos'));
    // El destino lleva el foco del proyecto (la vista de Bases lo retira al leerlo: está montada
    // fuera de un router-view en esta prueba).
    expect(llamadasRouter[0]).toMatchObject({ name: 'proyectos', query: { foco: 'sitio:tienda' } });
  });
});
