// @vitest-environment happy-dom
import { createApp, defineComponent, h, nextTick, ref, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PaginaPdf from '../src/renderer/componentes/herramientas/pdf/PaginaPdf.vue';
import { PERFIL_INICIAL, type Perfil } from '../src/renderer/utilidades/pdfEditor/fabrica';
import type {
  Anotacion,
  Herramienta,
  PaginaDoc,
  ValorCampo,
} from '../src/renderer/utilidades/pdfEditor/tipos';

/**
 * Editor de PDF, P1 (11-dic): «agrego texto pero no me deja editarlo». Al pulsar una anotación la
 * página captura el puntero (`setPointerCapture` en el plano) y, como en Chromium, el `pointerup`,
 * el `click` y el `dblclick` que siguen van al elemento que capturó (el plano), no a la anotación:
 * el `@dblclick` puesto en la anotación nunca llegaba. happy-dom no hace esa redirección; el arnés
 * la imita igual que el navegador.
 */

const PAGINA: PaginaDoc = {
  id: 'p1',
  fuente: 0,
  indice: 0,
  giro: 0,
  nativa: 0,
  ancho: 600,
  alto: 800,
};
const PERFIL: Perfil = { ...PERFIL_INICIAL, textoSello: () => 'APROBADO' };

const montados: { app: App; el: HTMLElement }[] = [];
/** El elemento que capturó el puntero (como en Chromium, recibe pointerup, click y dblclick). */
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
  Object.assign(Element.prototype, {
    setPointerCapture(this: Element) {
      // eslint-disable-next-line @typescript-eslint/no-this-alias -- se simula la captura del puntero: el captor es el propio elemento
      captor = this;
    },
  });
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.unstubAllGlobals();
});

function montar(herramientaInicial: Herramienta) {
  const anotaciones = ref<Anotacion[]>([]);
  const herramienta = ref<Herramienta>(herramientaInicial);
  const seleccionId = ref<string | null>(null);
  const editandoId = ref<string | null>(null);
  const Arnes = defineComponent({
    setup() {
      return () =>
        h('div', { class: 'visor', tabindex: '0' }, [
          h(PaginaPdf, {
            pagina: PAGINA,
            doc: null,
            zoom: 1,
            anotaciones: anotaciones.value,
            herramienta: herramienta.value,
            seleccionId: seleccionId.value,
            editandoId: editandoId.value,
            valoresCampos: {} as Record<string, ValorCampo>,
            perfil: PERFIL,
            imagenPendiente: null,
            numero: 1,
            onSeleccionar: (id: string | null) => (seleccionId.value = id),
            onEditar: (id: string | null) => (editandoId.value = id),
            onCrear: (a: Anotacion) => {
              anotaciones.value = [...anotaciones.value, a];
              herramienta.value = 'seleccionar';
            },
            onActualizar: (id: string, cambios: Partial<Anotacion>) => {
              anotaciones.value = anotaciones.value.map((a) =>
                a.id === id ? ({ ...a, ...cambios } as Anotacion) : a,
              );
            },
          }),
        ]);
    },
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(Arnes);
  app.mount(el);
  montados.push({ app, el });
  return { el, anotaciones, editandoId, seleccionId, herramienta };
}

const esperar = async (): Promise<void> => {
  await nextTick();
  await nextTick();
};

/**
 * Una pulsación como en Chromium: pointerdown y mousedown (con su acción de foco) en el objetivo;
 * pointerup, mouseup y click en el que capturó el puntero, si alguien lo capturó.
 */
async function pulsar(objetivo: Element, x = 100, y = 120, hasta?: { x: number; y: number }) {
  captor = null;
  const init = { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y };
  objetivo.dispatchEvent(new PointerEvent('pointerdown', { ...init, pointerId: 1 }));
  await esperar();
  const md = new MouseEvent('mousedown', init);
  objetivo.dispatchEvent(md);
  if (!md.defaultPrevented) {
    const enfocable = (objetivo as HTMLElement).closest('[tabindex], input, textarea, select');
    (enfocable as HTMLElement | null)?.focus();
  }
  const destino = captor ?? objetivo;
  const fin = hasta ? { ...init, clientX: hasta.x, clientY: hasta.y } : init;
  if (hasta) destino.dispatchEvent(new PointerEvent('pointermove', { ...fin, pointerId: 1 }));
  destino.dispatchEvent(new PointerEvent('pointerup', { ...fin, pointerId: 1 }));
  destino.dispatchEvent(new MouseEvent('mouseup', fin));
  destino.dispatchEvent(new MouseEvent('click', fin));
  await esperar();
  return destino;
}

async function dobleClic(objetivo: Element): Promise<void> {
  await pulsar(objetivo);
  const destino = await pulsar(objetivo);
  destino.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true, cancelable: true, button: 0, detail: 2 }),
  );
  await esperar();
}

/** Crea una anotación con la herramienta, escribe y sale pulsando fuera. */
async function crearYSalir(
  m: ReturnType<typeof montar>,
  texto: string,
): Promise<{ anot: HTMLElement; id: string }> {
  const plano = m.el.querySelector('.plano')!;
  await pulsar(plano);
  const ta = m.el.querySelector<HTMLTextAreaElement>('textarea.edicion')!;
  ta.value = texto;
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  await esperar();
  // Fuera de la anotación (lejos de ella).
  await pulsar(plano, 500, 700);
  expect(m.el.querySelector('textarea.edicion')).toBeNull();
  expect(m.seleccionId.value).toBeNull();
  return { anot: m.el.querySelector<HTMLElement>('.anot')!, id: m.anotaciones.value[0]!.id };
}

describe('Editor de PDF: volver a editar un texto o una nota', () => {
  for (const herramienta of ['texto', 'nota'] as const) {
    it(`${herramienta}: doble clic vuelve a abrir el cuadro con el foco y lo escrito`, async () => {
      const m = montar(herramienta);
      const { anot, id } = await crearYSalir(m, 'Primero');
      await dobleClic(anot.firstElementChild ?? anot);
      expect(m.editandoId.value).toBe(id);
      const ta = m.el.querySelector<HTMLTextAreaElement>('textarea.edicion');
      expect(ta).not.toBeNull();
      expect(document.activeElement).toBe(ta);
      expect(ta!.value).toBe('Primero');
      ta!.value = 'Primero y segundo';
      ta!.dispatchEvent(new Event('input', { bubbles: true }));
      await esperar();
      expect((m.anotaciones.value[0] as Anotacion & { texto: string }).texto).toBe(
        'Primero y segundo',
      );
    });

    it(`${herramienta}: un clic sobre el que ya está elegido entra a editar; el primero solo elige`, async () => {
      const m = montar(herramienta);
      const { anot, id } = await crearYSalir(m, 'Hola');
      await pulsar(anot.firstElementChild ?? anot);
      expect(m.seleccionId.value).toBe(id);
      expect(m.editandoId.value).toBeNull();
      await pulsar(m.el.querySelector('.anot')!.firstElementChild ?? anot);
      expect(m.editandoId.value).toBe(id);
      expect(document.activeElement).toBe(m.el.querySelector('textarea.edicion'));
    });
  }

  it('arrastrar un texto elegido lo mueve y no abre la edición', async () => {
    const m = montar('texto');
    const { anot, id } = await crearYSalir(m, 'Mover');
    await pulsar(anot);
    const x0 = m.anotaciones.value[0]!.x;
    await pulsar(m.el.querySelector('.anot')!, 100, 120, { x: 160, y: 150 });
    expect(m.editandoId.value).toBeNull();
    expect(m.seleccionId.value).toBe(id);
    expect(m.anotaciones.value[0]!.x).toBe(x0 + 60);
  });

  it('Esc cierra la edición y devuelve el foco al visor (para los atajos)', async () => {
    const m = montar('texto');
    const { anot } = await crearYSalir(m, 'Esc');
    await dobleClic(anot);
    const ta = m.el.querySelector<HTMLTextAreaElement>('textarea.edicion')!;
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await esperar();
    expect(m.editandoId.value).toBeNull();
    expect(document.activeElement).toBe(m.el.querySelector('.visor'));
  });

  it('un cambio de las anotaciones mientras se escribe no cierra la edición', async () => {
    const m = montar('texto');
    const { anot, id } = await crearYSalir(m, 'A');
    await dobleClic(anot);
    // Otro cambio del documento (p. ej. el color desde la barra) vuelve a pintar la página.
    m.anotaciones.value = m.anotaciones.value.map((a) =>
      a.id === id ? ({ ...a, color: '#ff0000' } as Anotacion) : a,
    );
    await esperar();
    const ta = m.el.querySelector<HTMLTextAreaElement>('textarea.edicion');
    expect(ta).not.toBeNull();
    expect(document.activeElement).toBe(ta);
    expect(m.editandoId.value).toBe(id);
  });

  it('el texto y la nota muestran el cursor de texto y una pista de doble clic', async () => {
    const m = montar('texto');
    const { anot } = await crearYSalir(m, 'Cursor');
    expect(anot.classList.contains('editable')).toBe(true);
    expect(anot.getAttribute('title')).toBeTruthy();
  });
});
