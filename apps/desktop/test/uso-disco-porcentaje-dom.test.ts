// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import UsoDisco from '../src/renderer/componentes/herramientas/UsoDisco.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { diccionarios } from '../src/renderer/i18n';

// «Uso del disco»: «Carpetas más grandes» y «Archivos más grandes» muestran el porcentaje del total
// analizado con una barra fina, alineados con las demás columnas. API simulada: no se toca el disco.
const t = diccionarios.es.herramientas.usoDisco;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.carpetaDisco = null;
});

const MB = 1024 * 1024;
const analisis = {
  id: 'a1',
  raiz: 'C:\\datos',
  total: 100 * MB,
  archivos: 1000,
  carpetas: 50,
  omitidos: { sinPermiso: 0, enlaces: 0, otros: 0 },
  enlaces: [],
  enlacesDurosIncompleto: false,
  truncado: false,
  arbol: {
    id: 0,
    nombre: 'datos',
    ruta: 'C:\\datos',
    tipo: 'carpeta',
    tamano: 100 * MB,
    hijos: [],
  },
  carpetasTop: [
    { id: 1, ruta: 'C:\\datos\\video', archivos: 40, tamano: 50 * MB },
    { id: 2, ruta: 'C:\\datos\\fotos', archivos: 300, tamano: 25 * MB },
    { id: 3, ruta: 'C:\\datos\\vacia', archivos: 0, tamano: 0 },
  ],
  archivosTop: [
    { id: 4, ruta: 'C:\\datos\\video\\a.mkv', tamano: 40 * MB },
    { id: 5, ruta: 'C:\\datos\\fotos\\b.raw', tamano: 10 * MB },
  ],
  extensiones: { lista: [], otros: { bytes: 0, archivos: 0 } },
  duracionMs: 1200,
  unidad: null,
};

async function montar() {
  const entorno = {
    discoUso: {
      unidades: vi.fn(async () => []),
      analizar: vi.fn(async () => analisis),
      analizarUnidad: vi.fn(),
      cancelar: vi.fn(),
      abrirCarpeta: vi.fn(),
    },
    herramientas: { formatoUnidades: vi.fn(async () => []) },
    sistema: { copiar: vi.fn(), elegirCarpeta: vi.fn() },
    on: () => () => undefined,
  };
  (window as unknown as { entorno: unknown }).entorno = entorno;
  solicitudes.carpetaDisco = 'C:\\datos';
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(UsoDisco))),
      ),
  });
  app.use(createPinia());
  app.use(createRouter({ history: createMemoryHistory(), routes: [] }));
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('[data-testid="disco-resumen"]')).not.toBeNull());
  return el;
}

async function verPestana(el: HTMLElement, texto: string): Promise<void> {
  const pestana = [...el.querySelectorAll('.n-tabs-tab')].find((n) =>
    n.textContent?.includes(texto),
  ) as HTMLElement;
  expect(pestana, texto).toBeTruthy();
  pestana.click();
  await nextTick();
  await nextTick();
}

describe('Uso del disco: porcentaje en carpetas y archivos más grandes', () => {
  it('las carpetas más grandes muestran su % del total con una barra proporcional', async () => {
    const el = await montar();
    await verPestana(el, t.vistas.carpetas);
    const filas = [...el.querySelectorAll('[data-testid="uso-carpeta"]')] as HTMLElement[];
    expect(filas).toHaveLength(3);
    const pct = filas.map((f) => f.querySelector('[data-testid="uso-pct"]')!.textContent!.trim());
    expect(pct[0]).toMatch(/^50\s?%$/);
    expect(pct[1]).toMatch(/^25\s?%$/);
    expect(pct[2]).toMatch(/^0\s?%$/);
    const anchos = filas.map((f) => (f.querySelector('.relleno') as HTMLElement).style.width);
    expect(anchos).toEqual(['50%', '25%', '0%']);
    // Una columna más por fila: ruta, archivos, barra, %, tamaño y acciones (cabecera incluida).
    const cabecera = el.querySelector('[data-testid="uso-carpetas"] .cabecera-ext')!;
    expect(cabecera.children).toHaveLength(6);
    expect(filas[0]!.children).toHaveLength(6);
    expect(cabecera.textContent).toContain(t.col.porcentaje);
  });

  it('los archivos más grandes muestran su % del total con una barra proporcional', async () => {
    const el = await montar();
    await verPestana(el, t.vistas.archivos);
    const filas = [...el.querySelectorAll('[data-testid="uso-archivo"]')] as HTMLElement[];
    expect(filas).toHaveLength(2);
    expect(filas[0]!.querySelector('[data-testid="uso-pct"]')!.textContent).toMatch(/^40\s?%$/);
    expect(filas[1]!.querySelector('[data-testid="uso-pct"]')!.textContent).toMatch(/^10\s?%$/);
    expect((filas[0]!.querySelector('.relleno') as HTMLElement).style.width).toBe('40%');
    expect(filas[0]!.children).toHaveLength(5);
    expect(el.querySelector('[data-testid="uso-archivos"] .cabecera-ext')!.children).toHaveLength(
      5,
    );
  });

  it('con un total de cero no divide por cero y las barras quedan vacías', async () => {
    const original = analisis.total;
    analisis.total = 0;
    try {
      const el = await montar();
      await verPestana(el, t.vistas.carpetas);
      const filas = [...el.querySelectorAll('[data-testid="uso-carpeta"]')] as HTMLElement[];
      for (const f of filas) {
        expect((f.querySelector('.relleno') as HTMLElement).style.width).toBe('0%');
      }
    } finally {
      analisis.total = original;
    }
  });

  it('una carpeta mayor que el total (enlaces duros) no desborda la barra', async () => {
    const original = analisis.carpetasTop[0]!.tamano;
    analisis.carpetasTop[0]!.tamano = 150 * MB;
    try {
      const el = await montar();
      await verPestana(el, t.vistas.carpetas);
      const primera = el.querySelector('[data-testid="uso-carpeta"] .relleno') as HTMLElement;
      expect(primera.style.width).toBe('100%');
    } finally {
      analisis.carpetasTop[0]!.tamano = original;
    }
  });
});
