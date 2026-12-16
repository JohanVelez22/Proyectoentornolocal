// @vitest-environment happy-dom
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import AvisoPlegable from '../src/renderer/componentes/AvisoPlegable.vue';

// Patrón de prueba DOM del proyecto: se monta con `createApp` sobre un div de `document.body`, sin
// `@vue/test-utils`. `happy-dom` solo está activo en los archivos que lo piden con la primera línea.

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

function montar(render: () => ReturnType<typeof h>): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render });
  app.mount(el);
  montados.push({ app, el });
  return el;
}

const cabeza = (el: HTMLElement, n = 0): HTMLButtonElement =>
  el.querySelectorAll<HTMLButtonElement>('.cabeza')[n]!;
const cuerpo = (el: HTMLElement, n = 0): HTMLElement =>
  el.querySelectorAll<HTMLElement>('.cuerpo')[n]!;
const oculto = (e: HTMLElement): boolean => e.style.display === 'none';

describe('AvisoPlegable en un DOM real', () => {
  it('plegado por omisión: aria-expanded=false y el cuerpo oculto', () => {
    const el = montar(() => h(AvisoPlegable, { titulo: 'Título' }, () => 'Contenido largo'));
    expect(cabeza(el).getAttribute('aria-expanded')).toBe('false');
    expect(oculto(cuerpo(el))).toBe(true);
    expect(cabeza(el).textContent).toContain('Título');
  });

  it('un clic en la cabeza abre y otro cierra; aria-expanded sigue al estado', async () => {
    const el = montar(() => h(AvisoPlegable, { titulo: 'T' }, () => 'Contenido'));
    cabeza(el).click();
    await nextTick();
    expect(cabeza(el).getAttribute('aria-expanded')).toBe('true');
    expect(oculto(cuerpo(el))).toBe(false);
    cabeza(el).click();
    await nextTick();
    expect(cabeza(el).getAttribute('aria-expanded')).toBe('false');
    expect(oculto(cuerpo(el))).toBe(true);
  });

  it('la cabeza es un botón (Enter y Espacio lo activan de serie) que no envía formularios', () => {
    const el = montar(() => h(AvisoPlegable, { titulo: 'T' }, () => 'x'));
    expect(cabeza(el).tagName).toBe('BUTTON');
    expect(cabeza(el).getAttribute('type')).toBe('button');
  });

  it('aria-controls apunta al id del cuerpo y dos avisos tienen ids distintos', () => {
    const el = montar(() =>
      h('div', [
        h(AvisoPlegable, { titulo: 'Uno' }, () => 'a'),
        h(AvisoPlegable, { titulo: 'Dos' }, () => 'b'),
      ]),
    );
    const ids = [0, 1].map((n) => cuerpo(el, n).id);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBeTruthy();
    expect(ids[0]).not.toBe(ids[1]);
    expect(cabeza(el, 0).getAttribute('aria-controls')).toBe(ids[0]);
    expect(cabeza(el, 1).getAttribute('aria-controls')).toBe(ids[1]);
    // Abrir uno no abre el otro.
    cabeza(el, 0).click();
    return nextTick().then(() => {
      expect(cabeza(el, 0).getAttribute('aria-expanded')).toBe('true');
      expect(cabeza(el, 1).getAttribute('aria-expanded')).toBe('false');
    });
  });

  it('contenido dinámico: el slot reactivo se actualiza con el aviso cerrado y con el abierto', async () => {
    const texto = ref('primero');
    const el = montar(() => h(AvisoPlegable, { titulo: 'T' }, () => texto.value));
    expect(cuerpo(el).textContent).toBe('primero');
    texto.value = 'segundo (con el aviso cerrado)';
    await nextTick();
    expect(cuerpo(el).textContent).toBe('segundo (con el aviso cerrado)');
    cabeza(el).click();
    await nextTick();
    expect(oculto(cuerpo(el))).toBe(false);
    expect(cuerpo(el).textContent).toBe('segundo (con el aviso cerrado)');
    texto.value = 'tercero (abierto)';
    await nextTick();
    expect(cuerpo(el).textContent).toBe('tercero (abierto)');
  });

  it('el título también es reactivo', async () => {
    const titulo = ref('Uno');
    const el = montar(() => h(AvisoPlegable, { titulo: titulo.value }, () => 'x'));
    titulo.value = 'Dos';
    await nextTick();
    expect(cabeza(el).textContent).toContain('Dos');
  });

  it('abierto=true parte abierto y un cambio posterior de la prop no cierra lo que el usuario abrió', async () => {
    const abierto = ref(true);
    const el = montar(() => h(AvisoPlegable, { titulo: 'T', abierto: abierto.value }, () => 'x'));
    expect(cabeza(el).getAttribute('aria-expanded')).toBe('true');
    expect(oculto(cuerpo(el))).toBe(false);
    // Documenta el comportamiento actual: la prop solo fija el estado inicial.
    abierto.value = false;
    await nextTick();
    expect(cabeza(el).getAttribute('aria-expanded')).toBe('true');
  });

  it('lleva la clase tipo-<tipo> (los colores del tema oscuro salen de ella)', () => {
    for (const tipo of ['info', 'warning', 'error', 'success'] as const) {
      const el = montar(() => h(AvisoPlegable, { titulo: 'T', tipo }, () => 'x'));
      expect(el.querySelector(`.aviso-plegable.tipo-${tipo}`)).not.toBeNull();
    }
  });

  it('un error fuera del aviso sigue visible con el aviso cerrado', async () => {
    // Regla de uso (Tasks 9 y 10): los errores nunca van dentro de un plegable cerrado.
    const error = ref<string | null>(null);
    const el = montar(() =>
      h('div', [
        h(AvisoPlegable, { titulo: 'Explicación' }, () => 'texto largo'),
        error.value ? h('p', { class: 'error', role: 'alert' }, error.value) : null,
      ]),
    );
    error.value = 'No se pudo crear el túnel';
    await nextTick();
    expect(oculto(cuerpo(el))).toBe(true);
    expect(el.querySelector('.error')?.textContent).toBe('No se pudo crear el túnel');
  });
});
