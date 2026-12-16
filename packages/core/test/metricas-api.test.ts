import { describe, expect, it } from 'vitest';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { Metricas } from '../src/monitor/metricas';

describe('Metricas: API pública', () => {
  it('Metricas ya no expone inactividadMs ni observadoMs', async () => {
    const m = new Metricas({
      eventos: new Eventos<EventosNucleo>(),
      supervisor: { ids: () => ['php-8.4-0'], pid: () => 10 },
      consultar: async () => ({
        procesos: [{ pid: 10, cpu: 0, ramBytes: 5, uptimeS: 1 }],
        red: null,
      }),
      rutaDatos: 'C:\\datos',
      ahora: () => 1_000_000,
      intervaloMs: 3000,
      sistema: {
        cpus: () => [{ times: { user: 1, nice: 0, sys: 1, idle: 1, irq: 0 } }],
        totalmem: () => 100,
        freemem: () => 50,
        statfs: async () => ({ bsize: 1, blocks: 1, bfree: 1, bavail: 1 }),
      },
    });
    expect('inactividadMs' in m).toBe(false);
    expect('observadoMs' in m).toBe(false);
    const muestra = await m.muestrear();
    expect(muestra.procesos.length).toBe(1);
  });
});
