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
 * Editor de PDF: «no deja escribir». Al pulsar con la herramienta Texto (o Nota) se crea la
 * anotación y su cuadro de edición toma el foco; pero el `mousedown` que sigue al `pointerdown`
 * tiene como acción por defecto llevar el foco al ancestro enfocable (el visor, `tabindex="0"`),
 * el cuadro pierde el foco, su `blur` cierra la edición y lo tecleado no va a ninguna parte.
 * happy-dom no hace esa acción por defecto: la prueba la imita igual que el navegador.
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

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
  if (!('setPointerCapture' in Element.prototype)) {
    Object.assign(Element.prototype, { setPointerCapture: () => undefined });
  }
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
  const campos = ref<Record<string, ValorCampo>>({});
  const herramienta = ref<Herramienta>(herramientaInicial);
  const seleccionId = ref<string | null>(null);
  const editandoId = ref<string | null>(null);
  // Lo mismo que hace EditorPdf con los eventos de la página.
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
            valoresCampos: campos.value,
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
            onCampo: (n: string, v: ValorCampo) => (campos.value = { ...campos.value, [n]: v }),
          }),
        ]);
    },
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(Arnes);
  app.mount(el);
  montados.push({ app, el });
  return { el, anotaciones, editandoId };
}

/** Pulsación del ratón como en Chromium: pointerdown, microtareas, mousedown y su acción. */
async function pulsar(objetivo: Element): Promise<void> {
  const init = { bubbles: true, cancelable: true, button: 0, clientX: 100, clientY: 120 };
  objetivo.dispatchEvent(new PointerEvent('pointerdown', { ...init, pointerId: 1 }));
  await nextTick();
  await nextTick();
  const md = new MouseEvent('mousedown', init);
  objetivo.dispatchEvent(md);
  // Acción por defecto del navegador: el foco va al ancestro enfocable más cercano.
  if (!md.defaultPrevented) {
    const enfocable = (objetivo as HTMLElement).closest('[tabindex], input, textarea, select');
    (enfocable as HTMLElement | null)?.focus();
    if (!enfocable) (document.activeElement as HTMLElement | null)?.blur();
  }
  objetivo.dispatchEvent(new PointerEvent('pointerup', { ...init, pointerId: 1 }));
  objetivo.dispatchEvent(new MouseEvent('mouseup', init));
  await nextTick();
  await nextTick();
}

describe('Editor de PDF: escribir en la página', () => {
  for (const herramienta of ['texto', 'nota'] as const) {
    it(`con la herramienta ${herramienta}, un clic crea el cuadro y lo tecleado llega al documento`, async () => {
      const { el, anotaciones, editandoId } = montar(herramienta);
      const plano = el.querySelector('.plano')!;
      await pulsar(plano);

      expect(anotaciones.value).toHaveLength(1);
      const ta = el.querySelector<HTMLTextAreaElement>('textarea.edicion');
      expect(ta, 'el cuadro de edición sigue abierto tras soltar el ratón').not.toBeNull();
      expect(document.activeElement).toBe(ta);
      expect(editandoId.value).toBe(anotaciones.value[0]!.id);

      ta!.value = 'Hola mundo';
      ta!.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
      expect((anotaciones.value[0] as Anotacion & { texto: string }).texto).toBe('Hola mundo');

      // Pulsar fuera de la anotación cierra la edición y el texto queda.
      await pulsar(plano);
      expect(el.querySelector('textarea.edicion')).toBeNull();
      expect(el.querySelector('.anot')!.textContent).toContain('Hola mundo');
    });
  }

  it('un clic normal en la página sí deja el foco en el visor (atajos de teclado)', async () => {
    const { el } = montar('seleccionar');
    await pulsar(el.querySelector('.plano')!);
    expect(document.activeElement).toBe(el.querySelector('.visor'));
  });
});
