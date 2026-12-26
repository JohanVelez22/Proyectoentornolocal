import { describe, expect, it, vi } from 'vitest';
import { Recordado } from '../src/sistema/recordado';
import { DetectorEquipo, leerEquipoGuardado } from '../src/equipo/detector';
import { equipoDesconocido, type InfoEquipo } from '../src/equipo/tipos';

const armar = (lecturas: (() => Promise<number>)[]) => {
  let t = 0;
  const leer = vi.fn(() => lecturas.shift()!());
  const r = new Recordado(leer, { frescoMs: 10, viejoMs: 100, ahora: () => t });
  return { r, leer, pasar: (ms: number) => (t += ms) };
};
const si = (n: number) => async (): Promise<number> => n;
const respiro = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

describe('Recordado', () => {
  it('fresco no lee; algo viejo responde al momento y renueva; muy viejo espera', async () => {
    const { r, leer, pasar } = armar([si(1), si(2), si(3)]);
    expect(await r.obtener()).toBe(1);
    expect(await r.obtener()).toBe(1);
    expect(leer).toHaveBeenCalledTimes(1);
    pasar(50);
    expect(await r.obtener()).toBe(1);
    await respiro();
    expect(await r.obtener()).toBe(2);
    pasar(500);
    expect(await r.obtener()).toBe(3);
  });

  it('las peticiones simultáneas comparten la lectura', async () => {
    const { r, leer } = armar([si(1)]);
    expect(await Promise.all([r.obtener(), r.obtener()])).toEqual([1, 1]);
    expect(leer).toHaveBeenCalledTimes(1);
  });

  it('un fallo por detrás no borra lo que se sabía; el primero sí se dice', async () => {
    const mal = async (): Promise<number> => Promise.reject(new Error('no'));
    const { r, pasar } = armar([mal, si(1), mal, si(2)]);
    await expect(r.obtener()).rejects.toThrow('no');
    expect(await r.obtener()).toBe(1);
    pasar(50);
    expect(await r.obtener()).toBe(1);
    await respiro();
    expect(await r.obtener()).toBe(1);
  });

  it('olvidar descarta también la lectura en curso', async () => {
    let soltar = (n: number): void => void n;
    const { r } = armar([() => new Promise<number>((ok) => (soltar = ok)), si(2)]);
    const vieja = r.obtener();
    r.olvidar();
    expect(await r.obtener()).toBe(2);
    soltar(1);
    await vieja;
    expect(await r.obtener()).toBe(2);
  });
});

describe('DetectorEquipo.obtenerRapido', () => {
  const equipo = (gb: number): InfoEquipo => ({
    ...equipoDesconocido(),
    ram: { totalBytes: gb * 1024 ** 3, libreBytes: 1 },
  });

  it('pinta con lo guardado de otra sesión y lo renueva por detrás', async () => {
    const guardar = vi.fn(async () => undefined);
    const d = new DetectorEquipo({
      leer: async () => equipo(32),
      guardada: async () => leerEquipoGuardado(JSON.stringify(equipo(16))),
      guardar,
    });
    expect((await d.obtenerRapido()).ram.totalBytes).toBe(16 * 1024 ** 3);
    await respiro();
    expect((await d.obtenerRapido()).ram.totalBytes).toBe(32 * 1024 ** 3);
    expect(guardar).toHaveBeenCalledTimes(1);
  });

  it('sin nada guardado (o dañado) espera la lectura; un equipo desconocido no se guarda', async () => {
    for (const malo of ['', '{}', '[]', 'null', '{"ram":{"totalBytes":"x"}}'])
      expect(leerEquipoGuardado(malo)).toBeNull();
    const guardar = vi.fn(async () => undefined);
    const d = new DetectorEquipo({
      leer: async () => equipoDesconocido(),
      guardada: async () => leerEquipoGuardado('{'),
      guardar,
    });
    expect((await d.obtenerRapido()).ram.totalBytes).toBeNull();
    expect(guardar).not.toHaveBeenCalled();
  });
});
