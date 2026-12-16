// @vitest-environment happy-dom
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MapaDisco from '../src/renderer/componentes/herramientas/MapaDisco.vue';
import type { AnalisisDisco, NodoUsoUi } from '../src/shared/api';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

const nodo = (
  id: number,
  nombre: string,
  tamano: number,
  tipo: NodoUsoUi['tipo'] = 'archivo',
  hijos?: NodoUsoUi[],
): NodoUsoUi =>
  ({
    id,
    nombre,
    ruta: `C:\\datos\\${nombre}`,
    tipo,
    tamano,
    archivos: 1,
    ...(hijos ? { hijos } : {}),
  }) as NodoUsoUi;

const ANALISIS = {
  id: 'a1',
  raiz: 'C:\\datos',
  total: 100,
  arbol: nodo(1, 'datos', 100, 'carpeta', [
    nodo(2, 'videos', 70, 'carpeta', [nodo(3, 'peli.mp4', 50), nodo(4, 'clip.mkv', 20)]),
    nodo(5, 'notas.txt', 30),
  ]),
} as unknown as AnalisisDisco;

function montar(modo: 'mapa' | 'barras', alAbrir = vi.fn()): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(MapaDisco, { analisis: ANALISIS, modo, onAbrir: alAbrir } as never),
  });
  app.mount(el);
  montados.push({ app, el });
  return el;
}

const bloques = (el: HTMLElement): HTMLButtonElement[] => [
  ...el.querySelectorAll<HTMLButtonElement>('.bloque.n0'),
];

describe('MapaDisco en un DOM real (G1b)', () => {
  it('dibuja un bloque por hijo y, dentro de la carpeta, los suyos', () => {
    const el = montar('mapa');
    expect(bloques(el)).toHaveLength(2);
    expect(el.querySelectorAll('.bloque.n1')).toHaveLength(2);
    expect(el.querySelector('[data-testid="mapa-subir"]')!.hasAttribute('disabled')).toBe(true);
  });

  it('pulsar una carpeta entra en ella y «Subir» vuelve; la ruta de arriba lo refleja', async () => {
    const el = montar('mapa');
    const carpeta = bloques(el).find((b) => b.getAttribute('aria-label')!.startsWith('videos'))!;
    carpeta.click();
    await nextTick();
    expect(el.querySelectorAll('.miga')).toHaveLength(2);
    expect(bloques(el).map((b) => b.getAttribute('aria-label')!.split(',')[0])).toEqual([
      'peli.mp4',
      'clip.mkv',
    ]);
    (el.querySelector('[data-testid="mapa-subir"]') as HTMLButtonElement).click();
    await nextTick();
    expect(el.querySelectorAll('.miga')).toHaveLength(1);
    expect(bloques(el)).toHaveLength(2);
  });

  it('pulsar un archivo no entra: lo selecciona y ofrece abrirlo en el Explorador', async () => {
    const alAbrir = vi.fn();
    const el = montar('mapa', alAbrir);
    const archivo = bloques(el).find((b) => b.getAttribute('aria-label')!.startsWith('notas.txt'))!;
    archivo.click();
    await nextTick();
    expect(el.querySelectorAll('.miga')).toHaveLength(1);
    expect(el.querySelector('.seleccion')!.textContent).toContain('notas.txt');
    (el.querySelector('.seleccion button:last-of-type') as HTMLButtonElement).click();
    expect(alAbrir).toHaveBeenCalledWith(5);
  });

  it('«Abrir en el Explorador» de la cabecera abre la carpeta que se está viendo', () => {
    const alAbrir = vi.fn();
    const el = montar('mapa', alAbrir);
    (el.querySelector('[data-testid="mapa-abrir"]') as HTMLButtonElement).click();
    expect(alAbrir).toHaveBeenCalledWith(1);
  });

  it('las barras van de mayor a menor, con % y tamaño, y pulsar una carpeta entra en ella', async () => {
    const el = montar('barras');
    const filas = [...el.querySelectorAll<HTMLButtonElement>('.barra-boton')];
    expect(filas.map((b) => b.querySelector('.barra-nombre')!.textContent)).toEqual([
      'videos',
      'notas.txt',
    ]);
    expect(filas[0]!.querySelector('.barra-relleno')!.getAttribute('style')).toContain(
      'width: 70%',
    );
    expect(filas[0]!.hasAttribute('data-entrable')).toBe(true);
    expect(filas[1]!.hasAttribute('data-entrable')).toBe(false);
    filas[0]!.click();
    await nextTick();
    expect(el.querySelectorAll('.miga')).toHaveLength(2);
    expect([...el.querySelectorAll('.barra-nombre')].map((n) => n.textContent)).toEqual([
      'peli.mp4',
      'clip.mkv',
    ]);
  });

  it('la dona solo resume: es decorativa, sin foco ni botones', () => {
    const el = montar('barras');
    const dona = el.querySelector('.dona')!;
    expect(dona.getAttribute('aria-hidden')).toBe('true');
    expect(dona.querySelectorAll('path').length).toBeGreaterThanOrEqual(2);
    expect(dona.querySelector('[tabindex], [role="button"]')).toBeNull();
  });

  it('el botón de carpeta de cada barra abre esa entrada en el Explorador', () => {
    const alAbrir = vi.fn();
    const el = montar('barras', alAbrir);
    (el.querySelectorAll('.barra-abrir')[1] as HTMLButtonElement).click();
    expect(alAbrir).toHaveBeenCalledWith(5);
  });
});
