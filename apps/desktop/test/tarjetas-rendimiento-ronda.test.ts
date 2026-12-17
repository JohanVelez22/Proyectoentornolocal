// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiEntorno, MuestraSistema } from '../src/shared/api';
import PanelRendimiento from '../src/renderer/componentes/PanelRendimiento.vue';
import TarjetaActividadDisco from '../src/renderer/componentes/TarjetaActividadDisco.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useMetricas } from '../src/renderer/stores/metricas';
import { textoTipoUnidad } from '../src/renderer/utilidades/metricas';

/**
 * Ronda del usuario: las cuatro tarjetas de Rendimiento llevan la misma leyenda de líneas fijas
 * (etiqueta y valor), el disco sin «Activo» repetido, la memoria con «Disponible» y la CPU con
 * velocidad, núcleos · hilos y tiempo encendido («no disponible» si el sistema no lo da).
 */
const t = diccionarios.es.panel;
const GB = 1024 ** 3;

const muestra = (marca: number, extra: Partial<MuestraSistema> = {}): MuestraSistema => ({
  marca,
  cpu: 12,
  ramUsada: 12 * GB,
  ramTotal: 32 * GB,
  discoDatos: { usado: 1, libre: 1 },
  red: { rxBps: 2048, txBps: 1024 },
  discos: [{ unidad: 'C:', actividad: 37, lecturaBps: 3 * 1024 * 1024, escrituraBps: 1024 }],
  procesador: { mhz: 3308, nucleos: 8, hilos: 12, encendidoS: 2 * 86_400 + 4 * 3600 },
  procesos: [],
  ...extra,
});

let montada: { app: App; el: HTMLElement } | null = null;

beforeEach(() => {
  setActivePinia(createPinia());
  vi.stubGlobal('entorno', {
    discoUso: { unidades: vi.fn(async () => []) },
    carpetaDatos: vi.fn(async () => 'C:\\WolfCore'),
    metricas: {
      iniciar: vi.fn(async () => undefined),
      pausar: vi.fn(async () => undefined),
      ultimos: vi.fn(async () => []),
    },
    herramientas: {
      puertos: vi.fn(async () => []),
      saludDiscos: vi.fn(async () => ({
        discos: [{ medio: 'ssd', bus: 'nvme', unidades: ['C:'] }],
        prediccion: 'ok',
        conAdmin: false,
      })),
    },
    miRed: {
      conexion: vi.fn(async () => ({
        enUso: { nombre: 'Wi-Fi', ipv4: [{ ip: '192.168.1.20', prefijo: 24 }], ipv6: [] },
        otras: [],
      })),
    },
    on: vi.fn(() => () => undefined),
  } as unknown as ApiEntorno);
});
afterEach(() => {
  montada?.app.unmount();
  montada?.el.remove();
  montada = null;
  vi.unstubAllGlobals();
});

const filas = (el: HTMLElement, id: string): string[] =>
  [...el.querySelectorAll(`[data-testid="${id}"] .fila`)].map((f) =>
    (f.textContent ?? '').replace(/\s+/g, ' ').trim(),
  );

describe('leyendas de las tarjetas de Rendimiento', () => {
  async function montarCon(
    c: Component,
    serie: MuestraSistema[],
    props: Record<string, unknown> = {},
  ): Promise<HTMLElement> {
    const pinia = createPinia();
    setActivePinia(pinia);
    const m = useMetricas();
    for (const s of serie) m.recibir(s);
    await Promise.all([m.cargarIp(), m.cargarTiposUnidad()]);
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(c, props))),
        ),
    });
    app.use(pinia);
    app.mount(el);
    montada = { app, el };
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
    return el;
  }

  it('disco: «Lectura», «Escritura» y el tipo de unidad, sin «Activo» (el % ya está en la esquina)', async () => {
    const el = await montarCon(TarjetaActividadDisco, [muestra(1), muestra(2)], { unidad: 'C:' });
    const f = filas(el, 'leyenda-disco');
    expect(f).toHaveLength(3);
    expect(f[2]).toContain(t.actividadDisco.tipo);
    expect(f[2]).toContain('SSD NVMe');
    expect(f[0]).toContain(t.actividadDisco.lectura);
    expect(f[0]).toMatch(/3 MB\/s/);
    expect(f[1]).toContain(t.actividadDisco.escritura);
    expect(el.querySelector('[data-testid="leyenda-disco"]')?.textContent).not.toContain(
      t.actividadDisco.activo,
    );
    expect(el.querySelector('.valor')?.textContent).toMatch(/37/);
  });

  it('CPU, memoria y red: líneas fijas con etiqueta y valor', async () => {
    const el = await montarCon(PanelRendimiento, [muestra(1)]);
    const cpu = filas(el, 'leyenda-cpu');
    expect(cpu).toHaveLength(3);
    expect(cpu[0]).toContain(t.velocidad);
    expect(cpu[0]).toMatch(/3,31 GHz/);
    expect(cpu[1]).toContain(t.nucleosHilos);
    expect(cpu[1]).toContain('8 · 12');
    expect(cpu[2]).toContain(t.encendido);
    expect(cpu[2]).toMatch(/2 d 4 h/);
    const ram = filas(el, 'leyenda-ram');
    expect(ram).toHaveLength(3);
    expect(ram[0]).toContain(t.enUso);
    expect(ram[1]).toContain(t.disponible);
    expect(ram[1]).toMatch(/20 GB/);
    expect(ram[2]).toMatch(/32 GB/);
    const red = filas(el, 'leyenda-red');
    expect(red).toHaveLength(3);
    expect(red[0]).toContain(t.bajada);
    expect(red[1]).toContain(t.subida);
    expect(red[2]).toContain(t.ipLocal);
    expect(red[2]).toContain('192.168.1.20');
  });

  it('lo que el sistema no da se dice «no disponible»', async () => {
    const el = await montarCon(PanelRendimiento, [
      muestra(1, { procesador: { mhz: null, nucleos: null, hilos: null, encendidoS: null } }),
    ]);
    const cpu = filas(el, 'leyenda-cpu');
    for (const f of cpu) expect(f).toContain(t.noDisponible);
  });

  it('sin IP ni tipo de unidad legibles: «no disponible», sin romper las tarjetas', async () => {
    const e = (globalThis as unknown as { entorno: ApiEntorno }).entorno;
    vi.mocked(e.miRed.conexion).mockRejectedValue(new Error('x'));
    vi.mocked(e.herramientas.saludDiscos).mockRejectedValue(new Error('x'));
    const el = await montarCon(PanelRendimiento, [muestra(1)]);
    expect(filas(el, 'leyenda-red')[2]).toContain(t.noDisponible);
    expect(filas(el, 'leyenda-disco')[2]).toContain(t.noDisponible);
  });

  it('sin núcleos físicos se ven los hilos igual', async () => {
    const el = await montarCon(PanelRendimiento, [
      muestra(1, { procesador: { mhz: 2100, nucleos: null, hilos: 16, encendidoS: 60 } }),
    ]);
    expect(filas(el, 'leyenda-cpu')[1]).toContain('— · 16');
  });

  it('las líneas no se parten ni cambian de alto: nowrap, alto fijo y cifras tabulares', () => {
    const src = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'componentes', 'LeyendaMetrica.vue'),
      'utf8',
    );
    expect(src).toContain('white-space: nowrap');
    expect(src).toContain('height: 1.5em');
    expect(src).toContain('tabular-nums');
    for (const c of ['PanelRendimiento.vue', 'TarjetaActividadDisco.vue']) {
      const v = readFileSync(join(__dirname, '..', 'src', 'renderer', 'componentes', c), 'utf8');
      expect(v).not.toContain('flex-wrap: wrap;\n  gap: var(--wc-esp-1) var(--wc-esp-3)');
    }
  });
});

describe('textoTipoUnidad', () => {
  it('nombra medio y bus; NVMe siempre es SSD; sin datos, null', () => {
    expect(textoTipoUnidad('ssd', 'nvme')).toBe('SSD NVMe');
    expect(textoTipoUnidad(null, 'nvme')).toBe('SSD NVMe');
    expect(textoTipoUnidad('ssd', 'sata')).toBe('SSD SATA');
    expect(textoTipoUnidad('hdd', 'sata')).toBe('HDD SATA');
    expect(textoTipoUnidad('hdd', 'usb')).toBe('HDD USB');
    expect(textoTipoUnidad(null, 'usb')).toBe('USB');
    expect(textoTipoUnidad('hdd', 'otro')).toBe('HDD');
    expect(textoTipoUnidad(null, null)).toBeNull();
  });
});
