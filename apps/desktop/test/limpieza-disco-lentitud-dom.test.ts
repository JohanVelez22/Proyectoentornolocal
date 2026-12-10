// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LimpiezaDisco from '../src/renderer/componentes/herramientas/LimpiezaDisco.vue';
import { diccionarios } from '../src/renderer/i18n';

// «Limpiar disco se queda pensando»: avance de la categoría en curso, lo ilegible contado y un
// análisis cancelado que no se presenta como «no hay nada que limpiar».
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const es = diccionarios.es.limpiezaDisco;

const resumen = (extra: Record<string, unknown> = {}) => ({
  categoria: 'temp',
  archivos: 3,
  bytes: 3072,
  bloqueada: null,
  marcada: true,
  borrado: 'definitivo',
  carpetas: [],
  truncado: false,
  ilegibles: 0,
  ...extra,
});

async function montar(analizar: () => Promise<unknown>) {
  const oyentes = new Map<string, (p: unknown) => void>();
  const cancelar = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = {
    limpiezaDisco: { analizar: vi.fn(analizar), limpiar: vi.fn(), cancelar },
    on: (nombre: string, f: (p: unknown) => void) => {
      oyentes.set(nombre, f);
      return () => undefined;
    },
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
  montados.push({ app, el });
  await nextTick();
  return { el, emitir: (n: string, p: unknown) => oyentes.get(n)?.(p), cancelar };
}

const boton = (el: HTMLElement, texto: string): HTMLButtonElement =>
  [...el.querySelectorAll('button')].find((b) =>
    b.textContent?.includes(texto),
  ) as HTMLButtonElement;

describe('Limpieza de disco: avance, ilegibles y cancelación', () => {
  it('una categoría en curso se ve con lo contado hasta ahora y se reemplaza al terminar', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const { el, emitir } = await montar(() => new Promise((r) => (terminar = r)));
    boton(el, es.analizar).click();
    await vi.waitFor(() => expect(el.querySelector('[data-analizando]')).not.toBeNull());
    emitir('limpieza:analisis', {
      resumen: resumen({ archivos: 1, bytes: 1024 }),
      hechas: 0,
      total: 2,
      enCurso: true,
    });
    await nextTick();
    const parciales = el.querySelector('[data-testid="limpieza-parciales"]')!;
    expect(parciales.querySelectorAll('li')).toHaveLength(1);
    expect(parciales.querySelector('[data-en-curso]')!.textContent).toContain(es.analizando);
    // La misma categoría, ya terminada: una sola fila, sin la marca de «en curso».
    emitir('limpieza:analisis', { resumen: resumen(), hechas: 1, total: 2 });
    await nextTick();
    expect(parciales.querySelectorAll('li')).toHaveLength(1);
    expect(parciales.querySelector('[data-en-curso]')).toBeNull();
    expect(parciales.textContent).toContain(es.archivos(3));
    terminar([resumen()]);
    await vi.waitFor(() => expect(el.querySelector('[data-analizando]')).toBeNull());
  });

  it('lo que no se pudo leer (sin permiso o en uso) se cuenta en la categoría', async () => {
    const { el } = await montar(async () => [resumen({ ilegibles: 4 })]);
    boton(el, es.analizar).click();
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="limpieza-ilegibles"]')).not.toBeNull(),
    );
    expect(el.querySelector('[data-testid="limpieza-ilegibles"]')!.textContent).toContain(
      es.ilegibles(4),
    );
  });

  it('un análisis cancelado lo dice y no se presenta como «no hay nada que limpiar»', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const { el, cancelar } = await montar(() => new Promise((r) => (terminar = r)));
    boton(el, es.analizar).click();
    await vi.waitFor(() => expect(boton(el, es.cancelarAnalisis)).toBeTruthy());
    boton(el, es.cancelarAnalisis).click();
    await vi.waitFor(() => expect(cancelar).toHaveBeenCalled());
    terminar([]);
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="limpieza-analisis-cancelado"]')).not.toBeNull(),
    );
    expect(el.textContent).not.toContain(es.vacio);
  });

  it('un análisis completo sin nada sigue diciendo que no hay nada que limpiar', async () => {
    const { el } = await montar(async () => []);
    boton(el, es.analizar).click();
    await vi.waitFor(() => expect(el.textContent).toContain(es.vacio));
    expect(el.querySelector('[data-testid="limpieza-analisis-cancelado"]')).toBeNull();
  });
});
