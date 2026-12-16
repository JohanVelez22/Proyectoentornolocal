// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { createApp, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiEntorno, MuestraSistema } from '../src/shared/api';
import TarjetaActividadDisco from '../src/renderer/componentes/TarjetaActividadDisco.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useMetricas } from '../src/renderer/stores/metricas';
import {
  serieDisco,
  unidadDiscoElegida,
  unidadesConActividad,
} from '../src/renderer/utilidades/metricas';

/**
 * D2b: tarjeta «Disco» de Inicio › Rendimiento (tiempo activo, lectura y escritura de la unidad
 * elegida) y accesos del icono del disco de la barra superior a las herramientas exactas.
 */
const t = diccionarios.es.panel.actividadDisco;
const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

const muestra = (marca: number, discos: MuestraSistema['discos']): MuestraSistema => ({
  marca,
  cpu: 1,
  ramUsada: 1,
  ramTotal: 2,
  discoDatos: { usado: 1, libre: 1 },
  red: { rxBps: 0, txBps: 0 },
  discos,
  procesador: { mhz: null, nucleos: null, hilos: null, encendidoS: null },
  procesos: [],
});
const d = (unidad: string, actividad: number, lecturaBps = 0, escrituraBps = 0) => ({
  unidad,
  actividad,
  lecturaBps,
  escrituraBps,
});

describe('utilidades de la tarjeta Disco', () => {
  it('unidades con actividad de la última muestra', () => {
    expect(unidadesConActividad(null)).toEqual([]);
    expect(unidadesConActividad(muestra(1, null))).toEqual([]);
    expect(unidadesConActividad(muestra(1, [d('C:', 1), d('D:', 2)]))).toEqual(['C:', 'D:']);
  });

  it('unidad elegida: la guardada, la de los datos, C: o la primera', () => {
    const hay = ['C:', 'D:', 'E:'];
    expect(unidadDiscoElegida(hay, 'e:', 'D:\\WolfCore')).toBe('E:');
    expect(unidadDiscoElegida(hay, 'Z:', 'd:\\WolfCore')).toBe('D:');
    expect(unidadDiscoElegida(hay, null, '/home/x')).toBe('C:');
    expect(unidadDiscoElegida(['F:', 'G:'], null, null)).toBe('F:');
    expect(unidadDiscoElegida([], 'C:', 'C:\\x')).toBeNull();
  });

  it('serie de una unidad: 0 donde falta, alineada con las muestras', () => {
    const serie = [
      muestra(1, null),
      muestra(2, [d('C:', 10, 100, 200)]),
      muestra(3, [d('D:', 50, 1, 1)]),
    ];
    expect(serieDisco(serie, 'C:')).toEqual({
      actividad: [0, 10, 0],
      lectura: [0, 100, 0],
      escritura: [0, 200, 0],
    });
    expect(serieDisco(serie, null).actividad).toEqual([0, 0, 0]);
  });
});

describe('TarjetaActividadDisco (DOM)', () => {
  let pinia: Pinia;
  let montada: { app: App; el: HTMLElement } | null = null;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    vi.stubGlobal('entorno', {
      discoUso: { unidades: vi.fn(async () => []) },
      carpetaDatos: vi.fn(async () => 'D:\\WolfCore'),
    } as unknown as ApiEntorno);
    try {
      localStorage.clear();
    } catch {
      /* sin almacenamiento */
    }
  });
  afterEach(() => {
    montada?.app.unmount();
    montada?.el.remove();
    montada = null;
    vi.unstubAllGlobals();
  });

  async function montar(serie: MuestraSistema[]): Promise<HTMLElement> {
    const m = useMetricas();
    for (const s of serie) m.recibir(s);
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp(TarjetaActividadDisco);
    app.use(pinia);
    app.mount(el);
    montada = { app, el };
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
    return el;
  }

  it('sin contadores dice «no disponible» y no dibuja gráficas vacías', async () => {
    const el = await montar([muestra(1, null)]);
    expect(el.querySelector('[data-testid="tarjeta-disco-no-disponible"]')?.textContent).toContain(
      t.noDisponible,
    );
    expect(el.querySelectorAll('svg.grafica')).toHaveLength(0);
  });

  it('una unidad: su letra, el % activo, dos gráficas y lectura y escritura', async () => {
    const el = await montar([
      muestra(1, [d('C:', 0)]),
      muestra(2, [d('C:', 37, 2 * 1024 * 1024, 512 * 1024)]),
    ]);
    const texto = el.textContent ?? '';
    expect(el.querySelector('.unidad-fija')?.textContent).toBe('C:');
    expect(el.querySelector('.valor')?.textContent).toMatch(/37/);
    expect(el.querySelector('.valor')?.getAttribute('title')).toBe(t.ayudaActivo);
    expect(el.querySelectorAll('svg.grafica')).toHaveLength(2);
    expect(texto).toContain(t.lectura);
    expect(texto).toContain(t.escritura);
    expect(texto).toMatch(/2 MB\/s/);
    expect(el.querySelector('[data-testid="tarjeta-disco-unidad"]')).toBeNull();
  });

  it('varias unidades: selector, y la de los datos de WolfCore por omisión', async () => {
    const el = await montar([muestra(1, [d('C:', 5), d('D:', 80)])]);
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
    expect(el.querySelector('[data-testid="tarjeta-disco-unidad"]')).not.toBeNull();
    expect(el.querySelector('.valor')?.textContent).toMatch(/80/);
    useMetricas().elegirUnidadDisco('C:');
    await nextTick();
    expect(el.querySelector('.valor')?.textContent).toMatch(/5/);
    expect(localStorage.getItem('wc.rendimiento.unidadDisco')).toBe('C:');
  });

  it('el panel de Rendimiento incluye la tarjeta junto a CPU, memoria y red', () => {
    expect(fuente('componentes/PanelRendimiento.vue')).toContain('<TarjetaActividadDisco />');
  });

  it('con cuatro tarjetas las filas van completas (4, 2×2 o 1): nunca tres y una suelta', () => {
    const src = fuente('componentes/PanelRendimiento.vue');
    expect(src).toContain('container-type: inline-size');
    expect(src).toContain('repeat(4, minmax(0, 1fr))');
    expect(src).toContain('repeat(2, minmax(0, 1fr))');
    expect(src).not.toMatch(/\.metricas\s*\{[^}]*auto-fit/);
  });
});

describe('icono del disco de la barra superior (D2b)', () => {
  it('ofrece liberar espacio y abre las herramientas exactas', () => {
    const src = fuente('componentes/BotonDisco.vue');
    expect(src).toContain("abrirHerramienta('saludDiscos')");
    expect(src).toContain("abrirHerramienta('usoDisco')");
    expect(src).toContain("abrirHerramienta('limpiezaDisco')");
    expect(src).toContain('tp.limpiezaCompleta');
    expect(diccionarios.es.panelDisco.limpiezaCompleta).toBeTruthy();
  });
});
