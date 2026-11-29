// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Lobo from '../src/renderer/componentes/Lobo.vue';

// Los ojos de Lobo siguen al ratón por toda la ventana con UN solo listener en el documento.

const montados: { app: App; el: HTMLElement }[] = [];
let cola: FrameRequestCallback[] = [];
const cuadros = (n = 80): void => {
  for (let i = 0; i < n; i++) {
    const c = cola;
    cola = [];
    c.forEach((f) => f(0));
  }
};

let resolverPregunta: (() => void) | null = null;

async function montar() {
  const lobo = {
    estado: vi.fn(async () => ({ local: { disponible: true, modelo: 'x' }, proveedores: [] })),
    preguntar: vi.fn(
      () =>
        new Promise((r) => {
          resolverPregunta = () => r({ estado: 'rechazada' });
        }),
    ),
    cancelar: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { lobo };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', name: 'inicio', component: { render: () => null } }],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(Lobo);
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await nextTick();
  return el;
}

const svgBoton = (el: HTMLElement): SVGSVGElement => el.querySelector('button.lobito svg')!;
const pupilas = (el: HTMLElement): SVGGElement[] => [
  ...el.querySelectorAll<SVGGElement>('button.lobito .pupila'),
];
const mover = (x: number, y: number): void => {
  const e = new Event('pointermove', { bubbles: true }) as Event & {
    clientX: number;
    clientY: number;
  };
  e.clientX = x;
  e.clientY = y;
  document.dispatchEvent(e);
};

beforeEach(() => {
  cola = [];
  window.innerWidth = 1280;
  window.innerHeight = 800;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => cola.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('cabeza de Lobo (botón)', () => {
  it('en reposo se ve la imagen original: capa de reposo presente y los iris ocultos debajo', async () => {
    const el = await montar();
    const svg = svgBoton(el);
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.classList.contains('mirando')).toBe(false);
    expect(svg.classList.contains('pensando')).toBe(false);
    const hijos = [...svg.children].filter((n) => n.tagName.toLowerCase() === 'image');
    // fondo, y la imagen original al final (encima de los iris): la última es la de reposo.
    expect(hijos[hijos.length - 1]!.classList.contains('reposo')).toBe(true);
    expect(pupilas(el)).toHaveLength(2);
    expect(svg.querySelector('.brillo-frente')!.getAttribute('opacity')).toBe('0');
  });

  it('al mover el ratón por la ventana los iris se desplazan y se oculta la capa de reposo', async () => {
    const el = await montar();
    mover(20, 20);
    cuadros();
    await nextTick();
    expect(svgBoton(el).classList.contains('mirando')).toBe(true);
    const t = pupilas(el)[0]!.getAttribute('transform')!;
    expect(t).toMatch(/^translate\(/);
    expect(t).not.toBe('translate(0.00 0.00)');
  });

  it('si el ratón sale de la ventana, vuelven al centro y se ve otra vez la imagen original', async () => {
    const el = await montar();
    mover(20, 20);
    cuadros();
    await nextTick();
    expect(svgBoton(el).classList.contains('mirando')).toBe(true);
    document.documentElement.dispatchEvent(new Event('pointerleave'));
    cuadros();
    await nextTick();
    expect(svgBoton(el).classList.contains('mirando')).toBe(false);
    expect(pupilas(el)[0]!.getAttribute('transform')).toBe('translate(0.00 0.00)');
  });

  it('con «reducir movimiento» los ojos no se mueven', async () => {
    const mq = {
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal('matchMedia', () => mq);
    const el = await montar();
    mover(20, 20);
    cuadros();
    expect(svgBoton(el).classList.contains('mirando')).toBe(false);
  });

  it('usa un único listener de pointermove en el documento y lo quita al desmontar', async () => {
    const alta = vi.spyOn(document, 'addEventListener');
    const baja = vi.spyOn(document, 'removeEventListener');
    await montar();
    expect(alta.mock.calls.filter(([t]) => t === 'pointermove')).toHaveLength(1);
    const m = montados.pop()!;
    m.app.unmount();
    m.el.remove();
    expect(baja.mock.calls.filter(([t]) => t === 'pointermove')).toHaveLength(1);
  });

  it('«pensando»: la cabeza pasa a .pensando mientras hay una pregunta en curso', async () => {
    const el = await montar();
    el.querySelector<HTMLButtonElement>('button.lobito')!.click();
    await nextTick();
    const area = el.querySelector('textarea')!;
    area.value = 'hola';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    area.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await vi.waitFor(() => expect(svgBoton(el).classList.contains('pensando')).toBe(true));
    expect(el.querySelector('button.lobito')!.classList.contains('pensando')).toBe(true);
    resolverPregunta?.();
    await vi.waitFor(() => expect(svgBoton(el).classList.contains('pensando')).toBe(false));
  });

  it('el avatar de 30 px del panel usa la misma cabeza, sin ojos móviles', async () => {
    const el = await montar();
    el.querySelector<HTMLButtonElement>('button.lobito')!.click();
    await nextTick();
    const avatar = el.querySelector<SVGSVGElement>('.panel svg.avatar')!;
    expect(avatar.getAttribute('width')).toBe('30');
    expect(avatar.querySelector('.pupila')).toBeNull();
    expect(avatar.querySelector('image.reposo')).not.toBeNull();
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
  });
});
