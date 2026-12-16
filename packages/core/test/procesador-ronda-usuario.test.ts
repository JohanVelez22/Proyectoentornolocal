import { describe, expect, it } from 'vitest';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { Metricas } from '../src/monitor/metricas';
import { interpretarMuestraWindows, scriptMuestraWindows } from '../src/plataforma/win';
import type { MuestraPlataforma } from '../src/plataforma/tipos';

/**
 * Ronda del usuario: la tarjeta de CPU de Inicio enseña la velocidad actual, los núcleos y los
 * hilos y el tiempo encendido del equipo. Vienen de la misma consulta de la muestra (Windows) o de
 * `os`, y lo que falta queda en null («no disponible»).
 */

const tiempos = { user: 100, nice: 0, sys: 0, idle: 300, irq: 0 };

describe('procesador en la consulta de Windows', () => {
  it('velocidad actual = frecuencia base × % de rendimiento; núcleos e hilos sumando zócalos', () => {
    const json = JSON.stringify({
      p: [],
      n: [],
      c: { ProcessorFrequency: 2400, PercentProcessorPerformance: 150 },
      k: [
        { NumberOfCores: 8, NumberOfLogicalProcessors: 16 },
        { NumberOfCores: 8, NumberOfLogicalProcessors: 16 },
      ],
    });
    expect(interpretarMuestraWindows(json).procesador).toEqual({
      mhz: 3600,
      nucleos: 16,
      hilos: 32,
    });
  });

  it('sin núcleos pedidos (k nulo) solo la velocidad; sin nada, ausente', () => {
    const solo = JSON.stringify({
      c: [{ ProcessorFrequency: 3000, PercentProcessorPerformance: 50 }],
      k: null,
    });
    expect(interpretarMuestraWindows(solo).procesador).toEqual({
      mhz: 1500,
      nucleos: null,
      hilos: null,
    });
    expect(
      interpretarMuestraWindows('{"p":[],"n":[],"c":null,"k":null}').procesador,
    ).toBeUndefined();
    expect(
      interpretarMuestraWindows('{"c":{"ProcessorFrequency":0,"PercentProcessorPerformance":90}}')
        .procesador,
    ).toBeUndefined();
  });

  it('el script pide núcleos solo cuando se le dice', () => {
    expect(scriptMuestraWindows([], false)).not.toContain('Win32_Processor ');
    expect(scriptMuestraWindows([], true)).toContain('Win32_Processor ');
    expect(scriptMuestraWindows([])).toContain('PercentProcessorPerformance');
  });
});

describe('procesador en la muestra', () => {
  function crear(respuestas: MuestraPlataforma[], opciones: { nucleos?: boolean }[]): Metricas {
    let i = 0;
    return new Metricas({
      eventos: new Eventos<EventosNucleo>(),
      supervisor: { ids: () => [], pid: () => null },
      consultar: async (_p, o) => {
        opciones.push(o ?? {});
        return respuestas[Math.min(i++, respuestas.length - 1)]!;
      },
      rutaDatos: 'C:\\datos',
      sistema: {
        cpus: () => Array.from({ length: 12 }, () => ({ times: tiempos, speed: 2100 })),
        totalmem: () => 1000,
        freemem: () => 250,
        uptime: () => 93_600,
        statfs: async () => ({ bsize: 10, blocks: 100, bfree: 40, bavail: 30 }),
      },
    });
  }

  it('núcleos e hilos se piden hasta tenerlos y se recuerdan; la velocidad, en cada muestra', async () => {
    const opciones: { nucleos?: boolean }[] = [];
    const met = crear(
      [
        { procesos: [], red: null, procesador: { mhz: 3200, nucleos: 6, hilos: 12 } },
        { procesos: [], red: null, procesador: { mhz: 4100, nucleos: null, hilos: null } },
      ],
      opciones,
    );
    const a = await met.muestrear();
    expect(a.procesador).toEqual({ mhz: 3200, nucleos: 6, hilos: 12, encendidoS: 93_600 });
    const b = await met.muestrear();
    expect(b.procesador).toEqual({ mhz: 4100, nucleos: 6, hilos: 12, encendidoS: 93_600 });
    expect(opciones).toEqual([{ nucleos: true }, {}]);
  });

  it('sin datos del sistema: la velocidad y los hilos de os; los núcleos, no disponibles', async () => {
    const opciones: { nucleos?: boolean }[] = [];
    const met = crear([{ procesos: [], red: null }], opciones);
    const m = await met.muestrear();
    expect(m.procesador).toEqual({ mhz: 2100, nucleos: null, hilos: 12, encendidoS: 93_600 });
    for (let i = 0; i < 12; i++) await met.muestrear();
    // Tres seguidas y después una de cada diez: la consulta de núcleos es la lenta.
    expect(opciones.slice(0, 4).map((o) => o.nucleos === true)).toEqual([true, true, true, false]);
    expect(opciones.filter((o) => o.nucleos).length).toBe(4);
    for (let i = 0; i < 200; i++) await met.muestrear();
    expect(opciones.filter((o) => o.nucleos).length).toBe(12);
  });
});
