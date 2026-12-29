// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RepositorioProyecto from '../src/renderer/componentes/RepositorioProyecto.vue';
import { GEOMETRIA_GRAFO, HALO_CABEZA, MARGEN_GRAFO } from '../src/renderer/utilidades/grafoGit';
import type { Sitio } from '../src/shared/api';

/**
 * P1 (11-dic): en «Ramas e historial» la marca de HEAD salía recortada a la izquierda. Su halo
 * (círculo + trazo grueso) debe caber entero en el dibujo, con aire, y la leyenda debe usar la
 * misma marca (no una sombra que el panel recortaba) alineada con el primer carril.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const commit = (id: string, padres: string[], refs: { tipo: string; nombre: string }[] = []) => ({
  id,
  corto: id.slice(0, 7),
  padres,
  autor: 'Ana',
  fecha: '2026-12-01T10:00:00Z',
  asunto: `Commit ${id}`,
  refs,
});

async function montar() {
  const grafo = {
    commits: [
      commit(
        'c3',
        ['c2', 'b1'],
        [
          { tipo: 'head', nombre: 'HEAD' },
          { tipo: 'local', nombre: 'main' },
          { tipo: 'remota', nombre: 'origin/main' },
        ],
      ),
      commit('b1', ['c1']),
      commit('c2', ['c1']),
      commit('c1', []),
    ],
    ramas: [],
    ramasRemotas: [],
    cabeza: 'c3',
    ramaActual: 'main',
    truncado: false,
  };
  (window as unknown as { entorno: unknown }).entorno = {
    git: {
      grafo: vi.fn(async () => grafo),
      cambios: vi.fn(async () => ({ cambios: [], truncado: false })),
    },
  };
  const show = ref(false);
  const el = document.createElement('div');
  document.body.appendChild(el);
  const sitio = { id: 's1', nombre: 'Demo', dominio: 'demo.test' } as unknown as Sitio;
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, {
        default: () =>
          h(NMessageProvider, null, {
            default: () =>
              h(NDialogProvider, null, {
                default: () =>
                  h(RepositorioProyecto, {
                    sitio,
                    show: show.value,
                    'onUpdate:show': (v: boolean) => (show.value = v),
                  }),
              }),
          }),
      }),
  });
  app.mount(el);
  montados.push({ app, el });
  show.value = true;
  await nextTick();
  await vi.waitFor(() =>
    expect(document.body.querySelector('[data-testid="grafo-repositorio"] svg')).not.toBeNull(),
  );
  return document.body;
}

const num = (e: Element, a: string): number => Number(e.getAttribute(a));

describe('Ramas e historial: la marca de HEAD no se recorta', () => {
  it('el margen del primer carril es mayor o igual que el halo de HEAD (con holgura)', () => {
    expect(HALO_CABEZA).toBe(GEOMETRIA_GRAFO.radioCabeza + GEOMETRIA_GRAFO.trazoCabeza / 2);
    expect(MARGEN_GRAFO).toBeGreaterThanOrEqual(HALO_CABEZA + GEOMETRIA_GRAFO.holgura);
  });

  it('en el dibujo, el círculo de HEAD (con su trazo) cabe entero dentro del viewBox', async () => {
    const raiz = await montar();
    const svg = raiz.querySelector('[data-testid="grafo-repositorio"] svg')!;
    const [vx, vy, vw, vh] = svg.getAttribute('viewBox')!.split(' ').map(Number) as [
      number,
      number,
      number,
      number,
    ];
    expect(vx).toBe(0);
    expect(vy).toBe(0);
    const cabeza = svg.querySelector('circle.cabeza')!;
    const halo = num(cabeza, 'r') + num(cabeza, 'stroke-width') / 2;
    expect(halo).toBe(HALO_CABEZA);
    expect(num(cabeza, 'cx') - halo).toBeGreaterThanOrEqual(GEOMETRIA_GRAFO.holgura);
    expect(num(cabeza, 'cy') - halo).toBeGreaterThanOrEqual(0);
    // Y ningún nodo se sale por la derecha ni por abajo.
    for (const c of svg.querySelectorAll('circle')) {
      const h2 = num(c, 'r') + num(c, 'stroke-width') / 2;
      expect(num(c, 'cx') + h2).toBeLessThanOrEqual(vw);
      expect(num(c, 'cy') + h2).toBeLessThanOrEqual(vh);
    }
  });

  it('la leyenda dibuja la misma marca de HEAD, entera dentro de su caja', async () => {
    const raiz = await montar();
    const marca = raiz.querySelector('[data-testid="leyenda-cabeza"]')!;
    const caja = num(marca, 'width');
    const c = marca.querySelector('circle')!;
    const halo = num(c, 'r') + num(c, 'stroke-width') / 2;
    expect(halo).toBe(HALO_CABEZA);
    expect(num(c, 'cx') - halo).toBeGreaterThanOrEqual(0);
    expect(num(c, 'cx') + halo).toBeLessThanOrEqual(caja);
    // La leyenda empieza alineada con el primer carril.
    const leyenda = raiz.querySelector<HTMLElement>('[data-testid="grafo-leyenda"]')!;
    expect(leyenda.style.getPropertyValue('--margen-grafo')).toBe(`${MARGEN_GRAFO}px`);
  });

  it('HEAD, main y origin/main tienen la misma altura y relleno (una sola regla .ref)', async () => {
    const raiz = await montar();
    const etiquetas = [...raiz.querySelectorAll('.fila .ref')].map((e) => e.textContent);
    expect(etiquetas).toEqual(['HEAD', 'main', 'origin/main']);
    const fuente = readFileSync(
      path.resolve(
        path.dirname(fileURLToPath(import.meta.url)),
        '../src/renderer/componentes/RepositorioProyecto.vue',
      ),
      'utf8',
    );
    const regla = /\n\.ref \{([^}]*)\}/.exec(fuente)![1]!;
    expect(regla).toMatch(/height: 20px/);
    expect(regla).toMatch(/box-sizing: border-box/);
    // Ninguna variante cambia la altura ni el relleno.
    for (const v of ['head', 'local', 'remota', 'etiqueta']) {
      const r = new RegExp(`\\n\\.ref\\.${v} \\{([^}]*)\\}`).exec(fuente)?.[1] ?? '';
      expect(r, v).not.toMatch(/height|padding|line-height/);
    }
    // Sin sombras que el panel recorte.
    expect(fuente).not.toMatch(/box-shadow: 0 0 0 2px/);
  });
});
