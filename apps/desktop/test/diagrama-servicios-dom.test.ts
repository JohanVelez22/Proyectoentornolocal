// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoServicio, Sitio } from '../src/shared/api';
import DiagramaServicios from '../src/renderer/componentes/DiagramaServicios.vue';
import { diccionarios } from '../src/renderer/i18n';
import { usePreferencias } from '../src/renderer/stores/preferencias';
import { useServicios } from '../src/renderer/stores/servicios';
import { useSitios } from '../src/renderer/stores/sitios';
import { useTopologia } from '../src/renderer/stores/topologia';

/**
 * Vista «Diagrama» (Q2): un bloque independiente por sitio con su servidor web, su runtime y los
 * servicios de su .env; lo compartido se repite en cada sitio; los conectores solo se animan cuando
 * el destino está en marcha y el movimiento no está reducido; buscador con muchos sitios y leyenda.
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
let usados: Record<string, string[]> = {};

beforeEach(() => {
  usados = { a: ['mysql'], b: ['redis'] };
  const api = {
    topologia: { servicios: vi.fn(async () => usados) },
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
  opciones: {
    reducido?: boolean;
    forzadas?: boolean;
    usados?: Record<string, string[]>;
    sitios?: Sitio[];
  } = {},
): Promise<{ el: HTMLElement; abiertos: string[]; router: Router }> {
  if (opciones.usados) usados = opciones.usados;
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
  useSitios().aplicar(
    opciones.sitios ?? [sitio('a'), sitio('b', { https: true }), sitio('c', { tipo: 'wordpress' })],
  );
  usePreferencias().animacionesForzadas = opciones.forzadas === true;
  const s = useServicios();
  for (const x of servicios) s.porId[x.id] = x;
  const abiertos: string[] = [];
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(DiagramaServicios, { onAbrirSitio: (id: string) => abiertos.push(id) }),
          ),
        ),
      ),
  });
  app.use(pinia);
  app.use(router);
  await router.push('/');
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(useTopologia().cargado).toBe(true));
  await vi.waitFor(() =>
    expect(el.querySelector('[data-testid="diagrama-tambien"]')).not.toBeNull(),
  );
  await nextTick();
  return { el, abiertos, router };
}

const bloque = (el: HTMLElement, id: string): HTMLElement =>
  el.querySelector(`[data-testid="bloque-sitio"][data-sitio="${id}"]`) as HTMLElement;
const nodosDe = (b: HTMLElement): string[] =>
  [...b.querySelectorAll('[data-nodo]')]
    .map((n) => n.getAttribute('data-nodo')!)
    .filter((id) => !id.startsWith('sitio:'));

const todosOn = [
  estado('nginx', 'encendido', [80]),
  estado('php-8.3', 'encendido', [9830]),
  estado('mysql', 'encendido', [3306]),
  estado('redis', 'apagado', [6379]),
];

describe('DiagramaServicios', () => {
  it('cabecera con el recuento y un punto por servicio; pie con las herramientas del equipo', async () => {
    const { el } = await montar(todosOn);
    expect(el.querySelector('[data-testid="diagrama-estado"]')!.textContent).toContain(
      t.resumen.algunos(3, 4),
    );
    const puntos = [...el.querySelectorAll('[data-testid="diagrama-punto"]')];
    expect(puntos).toHaveLength(4);
    expect(puntos.every((p) => p.getAttribute('title'))).toBe(true);
    const pie = el.querySelector('[data-testid="diagrama-tambien"]')!;
    expect(pie.textContent).toContain('Composer');
    expect(pie.textContent).toContain('2.8.1');
    expect(pie.textContent).toContain('git');
    expect(pie.textContent).not.toContain('PHP');
  });

  it('un bloque independiente por sitio, cada uno con SUS servicios y ninguno más', async () => {
    const { el } = await montar(todosOn);
    expect(el.querySelectorAll('[data-testid="bloque-sitio"]')).toHaveLength(3);
    // Sin el nodo central que agrupaba todo.
    expect(el.querySelector('[data-testid="diagrama-hub"]')).toBeNull();
    expect(nodosDe(bloque(el, 'a'))).toEqual(['web:nginx', 'php:8.3', 'dato:mysql']);
    expect(nodosDe(bloque(el, 'b'))).toEqual(['web:nginx', 'php:8.3', 'dato:redis']);
    expect(nodosDe(bloque(el, 'c'))).toEqual(['web:nginx', 'php:8.3']);
    expect(bloque(el, 'c').textContent).toContain(t.sinDatosSitio);
    const a = bloque(el, 'a');
    expect(a.textContent).toContain('http://a.test');
    expect(a.querySelector('[data-testid="bloque-servidor"]')!.textContent).toContain('Nginx');
    expect(a.querySelector('[data-testid="bloque-servidor"]')!.textContent).toContain(':80');
    expect(a.querySelector('[data-nodo="php:8.3"]')!.textContent).toContain(':9830');
    const b = bloque(el, 'b');
    expect(b.textContent).toContain('https://b.test');
    expect(b.querySelector('[data-testid="bloque-servidor"]')!.textContent).toContain(':443');
  });

  it('dos sitios que comparten MySQL lo muestran cada uno, con la etiqueta «Compartido»', async () => {
    const { el } = await montar(todosOn, { usados: { a: ['mysql'], b: ['mysql', 'redis'] } });
    expect(nodosDe(bloque(el, 'a'))).toContain('dato:mysql');
    expect(nodosDe(bloque(el, 'b'))).toContain('dato:mysql');
    for (const id of ['a', 'b']) {
      expect(
        bloque(el, id).querySelector('[data-nodo="dato:mysql"] .etiqueta-compartido')!.textContent,
      ).toBe(t.compartido);
    }
    expect(
      bloque(el, 'b').querySelector('[data-nodo="dato:redis"] .etiqueta-compartido'),
    ).toBeNull();
  });

  it('resume «todos encendidos» y «todo apagado»', async () => {
    const on = await montar([
      estado('nginx', 'encendido', [80]),
      estado('php-8.3', 'encendido', [9830]),
      estado('mysql', 'encendido', [3306]),
      estado('redis', 'encendido', [6379]),
    ]);
    expect(on.el.querySelector('.resumen')!.textContent).toBe(t.resumen.todos);
    const off = await montar([
      estado('nginx', 'apagado', [80]),
      estado('php-8.3', 'apagado', [9830]),
      estado('mysql', 'apagado', [3306]),
      estado('redis', 'apagado', [6379]),
    ]);
    expect(off.el.querySelector('.resumen')!.textContent).toBe(t.resumen.ninguno);
  });

  it('solo los destinos en marcha llevan flujo animado; los apagados quedan quietos', async () => {
    const { el } = await montar(todosOn);
    const flujos = (id: string): (string | null)[] =>
      [...bloque(el, id).querySelectorAll('path.trazo-flujo')]
        .map((p) => p.getAttribute('data-flujo'))
        .sort();
    expect(flujos('a')).toEqual(['dato:mysql', 'entrada', 'php:8.3']);
    // Redis está apagado: su línea queda quieta, tenue y discontinua.
    expect(flujos('b')).toEqual(['entrada', 'php:8.3']);
    const redis = bloque(el, 'b').querySelector('[data-arista="php:8.3>dato:redis"]')!;
    expect(redis.classList).toContain('conector-aviso');
    expect(redis.classList).not.toContain('vivo');
    expect(
      bloque(el, 'a').querySelector('[data-arista="php:8.3>dato:mysql"]')!.classList,
    ).toContain('vivo');
  });

  it('un servicio con error pinta su línea en rojo y no la anima', async () => {
    const { el } = await montar([
      estado('nginx', 'encendido', [80]),
      estado('php-8.3', 'encendido', [9830]),
      estado('mysql', 'error', [3306]),
      estado('redis', 'apagado', [6379]),
    ]);
    const linea = bloque(el, 'a').querySelector('[data-arista="php:8.3>dato:mysql"]')!;
    expect(linea.classList).toContain('conector-error');
    expect(bloque(el, 'a').querySelector('path[data-flujo="dato:mysql"]')).toBeNull();
  });

  it('con movimiento reducido no hay animación, salvo que se fuerce en Ajustes', async () => {
    const { el: quieto } = await montar(todosOn, { reducido: true });
    expect(quieto.querySelectorAll('path.trazo-flujo')).toHaveLength(0);
    expect(
      bloque(quieto, 'a').querySelector('[data-arista="php:8.3>dato:mysql"]')!.classList,
    ).toContain('vivo');
    const { el: forzado } = await montar(todosOn, { reducido: true, forzadas: true });
    expect(forzado.querySelectorAll('path.trazo-flujo').length).toBeGreaterThan(0);
  });

  it('clic en el encabezado de un sitio abre su proyecto; todo nodo con acción es un botón con nombre', async () => {
    const { el, abiertos } = await montar(todosOn);
    (bloque(el, 'b').querySelector('.cabeza-sitio') as HTMLElement).click();
    expect(abiertos).toEqual(['b']);
    for (const b of el.querySelectorAll<HTMLButtonElement>('button.nodo, button.cabeza-sitio')) {
      expect(b.getAttribute('aria-label') ?? b.title).toBeTruthy();
      expect(b.tabIndex).not.toBe(-1);
    }
  });

  it('banda «Requiere atención» con los servicios en error: abre su registro y su servicio', async () => {
    const { el, router } = await montar([
      estado('nginx', 'error', [80]),
      estado('php-8.3', 'encendido', [9830]),
      estado('mysql', 'encendido', [3306]),
      estado('redis', 'apagado', [6379]),
    ]);
    const banda = el.querySelector('[data-testid="topologia-atencion"]')!;
    expect(banda.textContent).toContain(t.atencion);
    expect(banda.textContent).toContain('Nginx');
    (banda.querySelector('[data-accion="registro"]') as HTMLElement).click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('registros'));
    expect(router.currentRoute.value.query).toEqual({ fuente: 'nginx' });
    (banda.querySelector('[data-accion="servicio"]') as HTMLElement).click();
    await vi.waitFor(() =>
      expect(router.currentRoute.value.query).toEqual({ foco: 'servicio:nginx' }),
    );
  });

  it('clic en un servicio de un bloque lleva a su tarjeta de Servicios', async () => {
    const { el, router } = await montar(todosOn);
    (bloque(el, 'a').querySelector('[data-nodo="dato:mysql"]') as HTMLElement).click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('servicios'));
    expect(router.currentRoute.value.query).toEqual({ foco: 'servicio:mysql' });
  });

  it('la leyenda explica los trazos y que los enlaces salen del .env (solo nombres)', async () => {
    const { el } = await montar(todosOn);
    const leyenda = el.querySelector('[data-testid="diagrama-leyenda"]')!;
    expect(leyenda.textContent).toContain(t.leyenda.enMarcha);
    expect(leyenda.textContent).toContain(t.leyenda.apagado);
    expect(leyenda.textContent).toContain(t.leyenda.error);
    expect(leyenda.textContent).toContain(t.leyenda.env);
    expect(t.leyenda.env).toContain('.env');
  });

  it('con muchos sitios aparece el buscador y filtra los bloques', async () => {
    const muchos = ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis'].map((id) => sitio(id));
    const { el } = await montar(todosOn, { sitios: muchos, usados: {} });
    expect(el.querySelectorAll('[data-testid="bloque-sitio"]')).toHaveLength(6);
    const campo = el.querySelector('[data-testid="diagrama-buscador"] input') as HTMLInputElement;
    expect(campo).not.toBeNull();
    campo.value = 'tre';
    campo.dispatchEvent(new Event('input'));
    await nextTick();
    expect(
      [...el.querySelectorAll('[data-testid="bloque-sitio"]')].map((b) =>
        b.getAttribute('data-sitio'),
      ),
    ).toEqual(['tres']);
    campo.value = 'zzz';
    campo.dispatchEvent(new Event('input'));
    await nextTick();
    expect(el.querySelector('[data-testid="diagrama-sin-resultados"]')).not.toBeNull();
  });

  it('con pocos sitios no hay buscador', async () => {
    const { el } = await montar(todosOn);
    expect(el.querySelector('[data-testid="diagrama-buscador"]')).toBeNull();
  });

  it('no usa v-html', () => {
    for (const nombre of ['DiagramaServicios.vue', 'BloqueSitio.vue', 'DiagramaTopologia.vue']) {
      const f = readFileSync(
        join(__dirname, '..', 'src', 'renderer', 'componentes', nombre),
        'utf8',
      );
      expect(f).not.toContain('v-html');
    }
  });
});
