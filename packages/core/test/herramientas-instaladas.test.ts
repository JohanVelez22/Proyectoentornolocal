import { describe, expect, it, vi } from 'vitest';
import { resumirHerramientas, SERVICIOS_SIN_PROCESO } from '../src/catalogo/herramientasInstaladas';
import { INTERRUPTOR, SERVICIOS_VERSIONES } from '../src/catalogo/tablaVersiones';

describe('lenguajes y herramientas instalados (P11b)', () => {
  it('son los servicios de Versiones que no se encienden: lenguajes, Composer y túneles', () => {
    expect(SERVICIOS_SIN_PROCESO).toEqual(
      SERVICIOS_VERSIONES.filter((s) => INTERRUPTOR[s] === 'ninguno'),
    );
    for (const s of ['node', 'python', 'go', 'java', 'bun', 'composer', 'cloudflared'] as const) {
      expect(SERVICIOS_SIN_PROCESO).toContain(s);
    }
    for (const s of ['nginx', 'php', 'mysql', 'mailpit'] as const) {
      expect(SERVICIOS_SIN_PROCESO).not.toContain(s);
    }
  });

  it('da de cada uno las versiones instaladas y la activa, sin preguntar por lo que no está', async () => {
    const disco: Record<string, string[]> = { node: ['20.11.0', '22.3.0'], go: ['1.22.4'] };
    const preferida = vi.fn(async (s: string, v: string[]) => (s === 'node' ? v[0]! : v.at(-1)!));
    const r = await resumirHerramientas({
      instaladas: async (s) => disco[s] ?? [],
      preferida,
    });
    expect(r.map((h) => h.servicio)).toEqual([...SERVICIOS_SIN_PROCESO]);
    expect(r.find((h) => h.servicio === 'node')).toEqual({
      servicio: 'node',
      versiones: ['20.11.0', '22.3.0'],
      activa: '20.11.0',
    });
    expect(r.find((h) => h.servicio === 'go')?.activa).toBe('1.22.4');
    expect(r.find((h) => h.servicio === 'python')).toEqual({
      servicio: 'python',
      versiones: [],
      activa: null,
    });
    expect(preferida).toHaveBeenCalledTimes(2);
  });
});
