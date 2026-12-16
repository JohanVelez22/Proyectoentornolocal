// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LimpiezaDisco from '../src/renderer/componentes/herramientas/LimpiezaDisco.vue';
import { es } from '../src/renderer/i18n/es';

// Una limpieza en marcha borra de verdad: la pantalla no puede perder el botón «Detener» ni el
// resultado, ni al pulsar «Analizar» ni al salir de la herramienta y volver.
const t = es.limpiezaDisco;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const categoria = {
  categoria: 'temp',
  archivos: 3,
  bytes: 2048,
  bloqueada: null,
  marcada: true,
  borrado: 'definitivo',
  carpetas: [],
  truncado: false,
  ilegibles: 0,
};
const resultado = {
  liberados: 2048,
  enPapelera: 0,
  saltados: 0,
  categorias: [{ categoria: 'temp', archivos: 3, bytes: 2048, bloqueada: null, motivos: {} }],
  cancelado: false,
  truncado: false,
  registroFallido: false,
  registro: 'C:\\datos\\registros\\limpieza.log',
};

function montar(api: Record<string, unknown>): { el: HTMLElement; desmontar: () => void } {
  (window as unknown as { entorno: unknown }).entorno = {
    limpiezaDisco: api,
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(LimpiezaDisco))),
      ),
  });
  app.mount(el);
  const fila = { app, el };
  montados.push(fila);
  return {
    el,
    desmontar: () => {
      app.unmount();
      el.remove();
      montados.splice(montados.indexOf(fila), 1);
    },
  };
}

const boton = (el: HTMLElement, texto: string): HTMLButtonElement | undefined =>
  [...el.querySelectorAll<HTMLButtonElement>('button')].find(
    (b) => b.textContent?.trim() === texto,
  );

/** Analiza y confirma la limpieza; devuelve cómo terminarla. */
async function empezarLimpieza(el: HTMLElement): Promise<void> {
  boton(el, t.analizar)!.click();
  await vi.waitFor(() => expect(boton(el, t.limpiar)).toBeDefined());
  boton(el, t.limpiar)!.click();
  await nextTick();
  boton(el, t.confirmar)!.click();
  await vi.waitFor(() =>
    expect(el.querySelector('[data-testid="limpieza-detener"]')).not.toBeNull(),
  );
}

describe('Limpieza de disco: una limpieza en marcha', () => {
  it('«Analizar» no se puede pulsar mientras limpia: el avance y «Detener» siguen a la vista', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const analizar = vi.fn(async () => [categoria]);
    const { el } = montar({
      analizar,
      limpiar: () => new Promise((r) => (terminar = r)),
      cancelar: vi.fn(),
    });
    await empezarLimpieza(el);
    const analizarBtn = el.querySelector('.acciones button') as HTMLButtonElement;
    expect(analizarBtn.disabled).toBe(true);
    analizarBtn.click();
    await nextTick();
    expect(analizar).toHaveBeenCalledTimes(1);
    expect(el.querySelector('[data-testid="limpieza-detener"]')).not.toBeNull();
    terminar(resultado);
    await vi.waitFor(() => expect(el.textContent).toContain(t.resultadoTitulo));
  });

  it('al salir de la herramienta y volver se ve el avance, «Detener» y, al acabar, el resultado', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const cancelar = vi.fn(async () => undefined);
    const api = {
      analizar: async () => [categoria],
      limpiar: () => new Promise((r) => (terminar = r)),
      cancelar,
    };
    const primera = montar(api);
    await empezarLimpieza(primera.el);
    primera.desmontar();

    const { el } = montar(api);
    await nextTick();
    const detener = el.querySelector<HTMLButtonElement>('[data-testid="limpieza-detener"]');
    expect(detener).not.toBeNull();
    detener!.click();
    await nextTick();
    expect(cancelar).toHaveBeenCalledTimes(1);
    terminar(resultado);
    await vi.waitFor(() => expect(el.textContent).toContain(t.resultadoTitulo));
  });

  it('si la limpieza acabó mientras se estaba en otra pantalla, al volver se ve el resultado', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const api = {
      analizar: async () => [categoria],
      limpiar: () => new Promise((r) => (terminar = r)),
      cancelar: vi.fn(),
    };
    const primera = montar(api);
    await empezarLimpieza(primera.el);
    primera.desmontar();
    terminar(resultado);
    await new Promise((r) => setTimeout(r, 0));

    const { el } = montar(api);
    await nextTick();
    expect(el.textContent).toContain(t.resultadoTitulo);
    expect(el.textContent).toContain(resultado.registro);
  });
});
