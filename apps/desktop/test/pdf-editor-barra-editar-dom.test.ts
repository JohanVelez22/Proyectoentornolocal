// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Editor de PDF, P1 (11-dic): una forma obvia de volver a escribir en un texto. Con un texto o una
 * nota elegidos, la barra muestra «Editar texto» y Enter (o F2) en el visor abre el cuadro; Supr
 * borra; Esc dentro del cuadro sale sin borrar. pdf.js no se carga: el documento es falso.
 */
vi.mock('../src/renderer/utilidades/pdfEditor/pdfjs', () => ({ pdfjsModulo: async () => ({}) }));
vi.mock('../src/renderer/utilidades/pdfEditor/carga', () => ({
  cargarPdf: async () => ({
    doc: { numPages: 1 },
    destruir: async () => undefined,
    paginas: 1,
    tieneJavascript: false,
    adjuntos: 0,
  }),
}));
vi.mock('../src/renderer/utilidades/pdfEditor/render', async (original) => ({
  ...(await original<typeof import('../src/renderer/utilidades/pdfEditor/render')>()),
  infoDeTodas: async () => [{ ancho: 600, alto: 800, nativa: 0 }],
}));
vi.mock('../src/renderer/componentes/herramientas/pdf/MiniaturasPdf.vue', () => ({
  default: { name: 'MiniaturasPdf', render: () => h('div') },
}));

const { textos } = await import('../src/renderer/i18n');
const { default: EditorPdf } =
  await import('../src/renderer/componentes/herramientas/EditorPdf.vue');

const montados: { app: App; el: HTMLElement }[] = [];
let captor: Element | null = null;

beforeEach(() => {
  captor = null;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
  Object.assign(Element.prototype, {
    setPointerCapture(this: Element) {
      // eslint-disable-next-line @typescript-eslint/no-this-alias -- se simula la captura del puntero: el captor es el propio elemento
      captor = this;
    },
  });
  (window as unknown as { entorno: unknown }).entorno = {
    editorCodigo: { avisarCambios: async () => undefined },
    editorPdf: {
      elegir: async () => 'C:\\pruebas\\doc.pdf',
      abrir: async () => ({
        bytes: new Uint8Array([1]),
        nombre: 'doc.pdf',
        ruta: 'C:\\pruebas\\doc.pdf',
        avisos: [],
      }),
    },
  };
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const esperar = async (n = 4): Promise<void> => {
  for (let i = 0; i < n; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};

async function montar(): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const router = createRouter({ history: createMemoryHistory(), routes: [] });
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(EditorPdf))),
      ),
  });
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  const abrir = [...el.querySelectorAll('button')].find((b) => b.textContent?.trim().length);
  abrir!.click();
  await esperar(8);
  expect(el.querySelector('.plano'), 'el documento falso se abrió').not.toBeNull();
  return el;
}

async function pulsar(objetivo: Element, x: number, y: number): Promise<void> {
  captor = null;
  const init = { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y };
  objetivo.dispatchEvent(new PointerEvent('pointerdown', { ...init, pointerId: 1 }));
  await esperar(1);
  const md = new MouseEvent('mousedown', init);
  objetivo.dispatchEvent(md);
  if (!md.defaultPrevented) {
    (objetivo as HTMLElement).closest<HTMLElement>('[tabindex], textarea, input')?.focus();
  }
  const d = captor ?? objetivo;
  d.dispatchEvent(new PointerEvent('pointerup', { ...init, pointerId: 1 }));
  d.dispatchEvent(new MouseEvent('click', init));
  await esperar(2);
}

const herramienta = (el: HTMLElement, id: 'texto' | 'nota'): HTMLElement =>
  el.querySelector<HTMLElement>(`button[aria-label="${textos.editorPdf.herramientas[id]}"]`)!;

async function crearTextoYSalir(el: HTMLElement, tipo: 'texto' | 'nota'): Promise<void> {
  herramienta(el, tipo).click();
  await esperar(1);
  const plano = el.querySelector('.plano')!;
  await pulsar(plano, 100, 120);
  const ta = el.querySelector<HTMLTextAreaElement>('textarea.edicion')!;
  expect(ta).not.toBeNull();
  ta.value = 'Hola';
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  await esperar(1);
  ta.dispatchEvent(new Event('blur'));
  await esperar(1);
  expect(el.querySelector('textarea.edicion')).toBeNull();
}

describe('Editor de PDF: barra y teclado para volver a editar', () => {
  for (const tipo of ['texto', 'nota'] as const) {
    it(`${tipo} elegido: «Editar texto» en la barra abre el cuadro con el foco`, async () => {
      const el = await montar();
      expect(el.querySelector('[data-testid="pdf-editar-texto"]')).toBeNull();
      await crearTextoYSalir(el, tipo);
      // Sigue elegido tras salir de la edición: la barra ofrece editarlo.
      const boton = el.querySelector<HTMLButtonElement>('[data-testid="pdf-editar-texto"]');
      expect(boton).not.toBeNull();
      boton!.click();
      await esperar();
      const ta = el.querySelector<HTMLTextAreaElement>('textarea.edicion');
      expect(ta).not.toBeNull();
      expect(document.activeElement).toBe(ta);
      expect(ta!.value).toBe('Hola');
      // Mientras se edita, el botón no se muestra (ya se está editando).
      expect(el.querySelector('[data-testid="pdf-editar-texto"]')).toBeNull();
    });
  }

  it('Enter en el visor edita el texto elegido; Supr dentro del cuadro no lo borra', async () => {
    const el = await montar();
    await crearTextoYSalir(el, 'texto');
    const visor = el.querySelector<HTMLElement>('.visor')!;
    visor.focus();
    visor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await esperar();
    const ta = el.querySelector<HTMLTextAreaElement>('textarea.edicion')!;
    expect(ta).not.toBeNull();
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    await esperar(1);
    expect(el.querySelectorAll('.anot')).toHaveLength(1);
    // Esc sale y deja el foco en el visor: Supr ya borra la anotación elegida.
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await esperar();
    expect(el.querySelector('textarea.edicion')).toBeNull();
    expect(document.activeElement).toBe(visor);
    visor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
    await esperar(1);
    expect(el.querySelectorAll('.anot')).toHaveLength(0);
  });

  it('cambiar el color o el tamaño desde la barra se aplica al texto elegido', async () => {
    const el = await montar();
    await crearTextoYSalir(el, 'texto');
    const colores = [...el.querySelectorAll<HTMLButtonElement>('.colores .color')];
    const otro = colores.find((c) => c.getAttribute('aria-pressed') === 'false')!;
    otro.click();
    await esperar(1);
    expect(otro.getAttribute('aria-pressed')).toBe('true');
    const estilo = el.querySelector<HTMLElement>('.anot .texto')!.getAttribute('style') ?? '';
    expect(estilo).toContain('color');
  });
});
