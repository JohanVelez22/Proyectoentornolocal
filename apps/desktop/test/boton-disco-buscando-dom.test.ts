// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ResumenCategoria } from '../src/shared/api';
import BotonDisco from '../src/renderer/componentes/BotonDisco.vue';
import { textos } from '../src/renderer/i18n';
import {
  cacheVigente,
  TOPE_ANALISIS_PANEL_MS,
  VIDA_CACHE_PANEL_MS,
} from '../src/renderer/utilidades/limpiezaRapida';

/**
 * P1 (11-dic): el desplegable del disco de la cabecera se quedaba en «Buscando qué se puede
 * limpiar…». Esperaba la lista de unidades (PowerShell) antes de analizar y luego el análisis
 * entero sin mostrar nada. Aquí las unidades no responden nunca y el análisis tarda: el panel
 * debe empezar a analizar ya, mostrar cada categoría al terminar, poder detenerse (a mano o por el
 * tope) enseñando lo encontrado y reutilizar el resultado un minuto.
 */

const montados: { app: App; el: HTMLElement }[] = [];
type Oyente = (d: unknown) => void;
let oyentes: Map<string, Oyente[]>;
let analizar: ReturnType<typeof vi.fn>;
let cancelar: ReturnType<typeof vi.fn>;
let limpiar: ReturnType<typeof vi.fn>;
let resolverLimpieza: ((r: unknown) => void) | null;
let resolverAnalisis: ((r: ResumenCategoria[]) => void) | null;
const terminadas: ResumenCategoria[] = [];

const cat = (categoria: ResumenCategoria['categoria'], bytes: number): ResumenCategoria => ({
  categoria,
  archivos: 3,
  bytes,
  bloqueada: null,
  marcada: true,
  borrado: 'definitivo',
  carpetas: [],
  truncado: false,
  ilegibles: 0,
});

function emitir(nombre: string, dato: unknown): void {
  for (const f of oyentes.get(nombre) ?? []) f(dato);
}

beforeEach(() => {
  oyentes = new Map();
  terminadas.splice(0);
  resolverAnalisis = null;
  analizar = vi.fn(
    () =>
      new Promise<ResumenCategoria[]>((r) => {
        resolverAnalisis = r;
      }),
  );
  limpiar = vi.fn(() => new Promise((r) => (resolverLimpieza = r)));
  // Como el núcleo: al cancelar, el análisis devuelve las categorías ya terminadas.
  cancelar = vi.fn(async () => {
    resolverAnalisis?.([...terminadas]);
  });
  (window as unknown as { entorno: unknown }).entorno = {
    on: (nombre: string, f: Oyente) => {
      oyentes.set(nombre, [...(oyentes.get(nombre) ?? []), f]);
      return () =>
        oyentes.set(
          nombre,
          (oyentes.get(nombre) ?? []).filter((x) => x !== f),
        );
    },
    // La lista de unidades (PowerShell) no responde: el panel no debe esperarla.
    discoUso: { unidades: () => new Promise(() => undefined) },
    carpetaDatos: () => new Promise(() => undefined),
    limpiezaDisco: { analizar, cancelar, limpiar },
  };
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.useRealTimers();
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 4; i++) await nextTick();
};

async function montar(): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { render: () => h('div') } }],
  });
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(BotonDisco))),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return el;
}

const boton = (el: HTMLElement): HTMLButtonElement =>
  el.querySelector<HTMLButtonElement>(`button[aria-label="${textos.barra.discoEtiqueta}"]`)!;
const panel = (): HTMLElement | null => document.querySelector<HTMLElement>('.disco-panel');

async function abrir(el: HTMLElement): Promise<void> {
  boton(el).click();
  await esperar();
}

describe('Disco de la cabecera: buscar qué limpiar sin quedarse colgado', () => {
  it('analiza enseguida aunque la lista de unidades no responda, y muestra cada categoría al terminar', async () => {
    const el = await montar();
    await abrir(el);
    expect(analizar).toHaveBeenCalledTimes(1);
    expect(panel()!.querySelector('[data-buscando]')).not.toBeNull();

    terminadas.push(cat('temp', 5 * 1024 * 1024));
    emitir('limpieza:analisis', { resumen: terminadas[0], hechas: 1, total: 8 });
    // Lo que sigue en curso no se lista como terminado.
    emitir('limpieza:analisis', {
      resumen: cat('cache-edge', 1),
      hechas: 1,
      total: 8,
      enCurso: true,
    });
    await esperar();
    const p = panel()!;
    expect(p.querySelector('[data-progreso]')!.textContent).toBe(textos.r11.disco.progreso(1, 8));
    const lista = p.querySelector('[data-parciales]')!;
    expect(lista.textContent).toContain(textos.limpiezaDisco.categorias.temp.nombre);
    expect(lista.textContent).not.toContain(textos.limpiezaDisco.categorias['cache-edge'].nombre);
  });

  it('«Detener y ver lo encontrado» corta el análisis y deja limpiar lo ya revisado', async () => {
    const el = await montar();
    await abrir(el);
    terminadas.push(cat('temp', 2048));
    emitir('limpieza:analisis', { resumen: terminadas[0], hechas: 1, total: 8 });
    await esperar();
    const detener = panel()!.querySelector<HTMLButtonElement>('[data-detener-busqueda]')!;
    expect(detener.textContent).toContain(textos.r11.disco.detenerYVer);
    detener.click();
    await esperar();
    expect(cancelar).toHaveBeenCalledTimes(1);
    const p = panel()!;
    expect(p.querySelector('[data-buscando]')).toBeNull();
    expect(p.querySelector('[data-incompleto]')!.textContent).toContain(
      textos.r11.disco.incompleto,
    );
    expect(p.querySelector('[data-categoria="temp"]')).not.toBeNull();
    expect(p.querySelector<HTMLButtonElement>('[data-limpiar]')!.disabled).toBe(false);
  });

  it('el tope del panel detiene solo el análisis largo y muestra lo encontrado', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const el = await montar();
    await abrir(el);
    terminadas.push(cat('cache-brave', 4096));
    emitir('limpieza:analisis', { resumen: terminadas[0], hechas: 1, total: 8 });
    await vi.advanceTimersByTimeAsync(TOPE_ANALISIS_PANEL_MS - 100);
    expect(cancelar).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    await esperar();
    expect(cancelar).toHaveBeenCalledTimes(1);
    expect(panel()!.querySelector('[data-incompleto]')).not.toBeNull();
    expect(panel()!.querySelector('[data-categoria="cache-brave"]')).not.toBeNull();
  });

  it('pide el análisis breve; si una categoría llegó a su tope, enseña lo contado y avisa', async () => {
    const el = await montar();
    await abrir(el);
    expect(analizar).toHaveBeenCalledWith(undefined, true);
    resolverAnalisis!([{ ...cat('temp', 7 * 1024 ** 3), truncado: true }]);
    await esperar();
    const p = panel()!;
    expect(p.querySelector('[data-incompleto]')).not.toBeNull();
    expect(p.querySelector('[data-categoria="temp"]')).not.toBeNull();
    expect(p.querySelector<HTMLButtonElement>('[data-limpiar]')!.disabled).toBe(false);
  });

  it('al limpiar enseña cuánto lleva de verdad, y sin total no inventa un porcentaje', async () => {
    const el = await montar();
    await abrir(el);
    resolverAnalisis!([{ ...cat('temp', 4096), archivos: 10 }]);
    await esperar();
    // Un solo clic: la confirmación en firme la pide un diálogo nativo (aquí el IPC está simulado).
    panel()!.querySelector<HTMLButtonElement>('[data-limpiar]')!.click();
    await esperar();
    const ver = (id: string): string | undefined =>
      panel()!.querySelector(`[data-testid="${id}"]`)?.textContent?.trim();
    const barra = (): string | null =>
      panel()!
        .querySelector('[data-testid="limpieza-progreso"] [role="progressbar"]')!
        .getAttribute('aria-valuenow');
    expect(barra()).toBe('0');
    emitir('limpieza:progreso', { archivos: 3, saltados: 1, bytes: 1024, categoria: 'temp' });
    await esperar();
    expect(ver('limpieza-porcentaje')).toBe('40 %');
    expect(barra()).toBe('40');
    expect(ver('limpieza-progreso')).toContain('Procesados 4 de 10 archivos');
    // El análisis breve contó de menos: se dice lo hecho, sin porcentaje.
    emitir('limpieza:progreso', { archivos: 14, saltados: 1, bytes: 8192, categoria: 'temp' });
    await esperar();
    expect(ver('limpieza-porcentaje')).toBeUndefined();
    expect(ver('limpieza-progreso')).toContain('15 archivos');
    panel()!.querySelector<HTMLButtonElement>('[data-testid="limpieza-detener"]')!.click();
    expect(cancelar).toHaveBeenCalledTimes(1);
    resolverLimpieza!({
      liberados: 8192,
      enPapelera: 0,
      archivos: 14,
      saltados: 1,
      categorias: [],
    });
    await esperar();
    expect(ver('limpieza-progreso')).toBeUndefined();
  });

  it('al volver a abrir en menos de un minuto reutiliza el resultado; «Analizar» busca de nuevo', async () => {
    const el = await montar();
    await abrir(el);
    resolverAnalisis!([cat('temp', 1000), cat('prefetch', 0)]);
    await esperar();
    expect(panel()!.querySelector('[data-categoria="temp"]')).not.toBeNull();
    // Cerrar y abrir.
    boton(el).click();
    await esperar();
    await abrir(el);
    expect(analizar).toHaveBeenCalledTimes(1);
    expect(panel()!.querySelector('[data-categoria="temp"]')).not.toBeNull();
    const otra = [...panel()!.querySelectorAll<HTMLButtonElement>('.acciones button')].find(
      (b) => b.textContent?.trim() === textos.limpiezaDisco.analizar,
    )!;
    otra.click();
    await esperar();
    expect(analizar).toHaveBeenCalledTimes(2);
  });

  it('cacheVigente: solo dentro del minuto', () => {
    expect(cacheVigente(null, 10)).toBe(false);
    expect(cacheVigente(1000, 1000 + VIDA_CACHE_PANEL_MS - 1)).toBe(true);
    expect(cacheVigente(1000, 1000 + VIDA_CACHE_PANEL_MS)).toBe(false);
    expect(cacheVigente(1000, 500)).toBe(false);
  });
});
