// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LimpiezaDisco from '../src/renderer/componentes/herramientas/LimpiezaDisco.vue';
import { diccionarios } from '../src/renderer/i18n';
import {
  porcentajeAnalisis,
  porcentajeLimpieza,
  restanteMs,
  textoRestante,
  totalDeMarcadas,
} from '../src/renderer/utilidades/progresoLimpieza';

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
  archivos: 10,
  bytes: 4096,
  bloqueada: null,
  marcada: true,
  borrado: 'definitivo',
  carpetas: [],
  truncado: false,
};
const final = {
  liberados: 4096,
  enPapelera: 0,
  archivos: 10,
  saltados: 0,
  categorias: [],
  cancelado: false,
  truncado: false,
  registro: 'C:/registro.log',
  registroFallido: false,
  sinAnotar: [],
  aislado: false,
  denegado: false,
};

describe('Limpieza de disco: barra de progreso con porcentaje', () => {
  it('muestra el avance real que llega por limpieza:progreso y lo quita al terminar', async () => {
    let emitir: (p: unknown) => void = () => undefined;
    let terminar: (v: unknown) => void = () => undefined;
    (window as unknown as { entorno: unknown }).entorno = {
      limpiezaDisco: {
        analizar: vi.fn(async () => [categoria]),
        limpiar: vi.fn(() => new Promise((r) => (terminar = r))),
        cancelar: vi.fn(),
      },
      on: (nombre: string, f: (p: unknown) => void) => {
        if (nombre === 'limpieza:progreso') emitir = f;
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
    const boton = (texto: string): HTMLButtonElement =>
      [...el.querySelectorAll('button')].find((b) =>
        b.textContent?.includes(texto),
      ) as HTMLButtonElement;
    const progreso = (): Element | null => el.querySelector('[data-testid="limpieza-progreso"]');

    (el.querySelector('.acciones button') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(boton('Limpiar lo marcado')).toBeTruthy());
    expect(progreso()).toBeNull();
    // Un solo clic: la confirmación en firme la pide un diálogo nativo (aquí el IPC está simulado).
    boton('Limpiar lo marcado').click();
    await vi.waitFor(() => expect(progreso()).not.toBeNull());

    emitir({ archivos: 4, saltados: 1, bytes: 2048, categoria: 'temp' });
    await vi.waitFor(() =>
      expect(progreso()!.textContent).toContain('Procesados 5 de 10 archivos'),
    );
    expect(progreso()!.querySelector('[data-testid="limpieza-porcentaje"]')!.textContent).toBe(
      '50 %',
    );
    expect(progreso()!.textContent).toContain('Liberados');
    expect(el.querySelector('[data-testid="limpieza-detener"]')).not.toBeNull();

    terminar(final);
    await vi.waitFor(() => expect(progreso()).toBeNull());
  });

  it('lo que falta sale del ritmo medido; sin ritmo no se inventa', () => {
    const d = { hora: 1000, hechos: 10 };
    expect(restanteMs(d, { hora: 2000, hechos: 50 }, 100)).toBeNull();
    expect(restanteMs(d, { hora: 9000, hechos: 10 }, 100)).toBeNull();
    expect(restanteMs(d, { hora: 5000, hechos: 50 }, 100)).toBe(5000);
    expect(restanteMs(d, { hora: 5000, hechos: 120 }, 100)).toBe(0);
    expect(textoRestante(21_000)).toMatch(/^25\s/);
    expect(textoRestante(150_000)).toMatch(/^3\s/);
  });

  it('el porcentaje no pasa de 99 mientras corre y no falla sin total', () => {
    const total = totalDeMarcadas([categoria, { ...categoria, archivos: 10 }] as never);
    expect(total).toEqual({ archivos: 20, bytes: 8192 });
    const p = (archivos: number, saltados = 0) => ({
      archivos,
      saltados,
      bytes: 0,
      categoria: 'temp' as const,
    });
    expect(porcentajeLimpieza(null, total)).toBe(0);
    expect(porcentajeLimpieza(p(5), total)).toBe(25);
    expect(porcentajeLimpieza(p(20), total)).toBe(99);
    expect(porcentajeLimpieza(p(30, 5), total)).toBe(99);
    expect(porcentajeLimpieza(p(3), { archivos: 0, bytes: 0 })).toBe(0);
  });

  it('los textos del avance existen en los 16 idiomas', () => {
    const ids = [
      'es',
      'en',
      'pt',
      'fr',
      'de',
      'it',
      'ru',
      'zh',
      'ja',
      'ko',
      'hi',
      'tr',
      'id',
      'pl',
      'nl',
      'uk',
    ] as const;
    for (const id of ids) {
      const t = diccionarios[id].limpiezaDisco;
      expect(t.limpiando.length, id).toBeGreaterThan(2);
      expect(t.progresoArchivos(3, 9), id).toMatch(/3.*9|9.*3/);
      expect(t.progresoBytes('1 KB', '2 KB'), id).toContain('1 KB');
    }
  });
});

describe('Limpieza de disco: el análisis muestra cada categoría según termina', () => {
  it('las categorías llegan por limpieza:analisis con su tamaño y la barra cuenta las terminadas', async () => {
    let emitir: (p: unknown) => void = () => undefined;
    let terminar: (v: unknown) => void = () => undefined;
    (window as unknown as { entorno: unknown }).entorno = {
      limpiezaDisco: {
        analizar: vi.fn(() => new Promise((r) => (terminar = r))),
        limpiar: vi.fn(),
        cancelar: vi.fn(),
      },
      on: (nombre: string, f: (p: unknown) => void) => {
        if (nombre === 'limpieza:analisis') emitir = f;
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
    const analisis = (): Element | null => el.querySelector('[data-testid="limpieza-analisis"]');
    const parciales = (): Element | null => el.querySelector('[data-testid="limpieza-parciales"]');

    (el.querySelector('.acciones button') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(analisis()).not.toBeNull());
    expect(parciales()).toBeNull();

    emitir({ resumen: { ...categoria, archivos: 12, bytes: 2048 }, hechas: 1, total: 8 });
    await vi.waitFor(() => expect(parciales()).not.toBeNull());
    expect(parciales()!.textContent).toContain('12');
    expect(analisis()!.textContent).toContain('1 de 8');
    expect(analisis()!.querySelector('.n-progress')!.textContent).toBe('');

    emitir({
      resumen: { ...categoria, categoria: 'cache-chrome', archivos: 3, bytes: 100 },
      hechas: 2,
      total: 8,
    });
    await vi.waitFor(() => expect(parciales()!.querySelectorAll('li')).toHaveLength(2));
    expect(analisis()!.textContent).toContain('2 de 8');

    // Al terminar sustituye lo parcial por el resultado final (con las casillas).
    terminar([categoria]);
    await vi.waitFor(() => expect(analisis()).toBeNull());
    expect(parciales()).toBeNull();
    expect(el.querySelector('.n-checkbox')).not.toBeNull();
  });

  it('el porcentaje del análisis son las categorías terminadas sobre las totales', () => {
    expect(porcentajeAnalisis(0, 8)).toBe(0);
    expect(porcentajeAnalisis(2, 8)).toBe(25);
    expect(porcentajeAnalisis(8, 8)).toBe(100);
    expect(porcentajeAnalisis(9, 8)).toBe(100);
    expect(porcentajeAnalisis(1, 0)).toBe(0);
  });
});
