import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Doctor, type DepsDoctor } from '../src/doctor/doctor';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import {
  detectarVirtualizacion,
  type DepsVirtualizacion,
} from '../src/plataforma/virtualizacionWin';

const LOCAL = path.win32.normalize('C:/Users/Ana/AppData/Local');
const DATOS = path.win32.join(LOCAL, 'WolfCoreDev');
const PAQUETES = path.win32.join(LOCAL, 'Packages');

/** Doble de solo lectura: nada toca el disco real. */
function doble(o: { identidad?: string | null; carpetas?: string[] } = {}): DepsVirtualizacion & {
  consultas: string[];
} {
  const consultas: string[] = [];
  const existentes = new Set(o.carpetas ?? []);
  return {
    consultas,
    identidadPaquete: () => o.identidad ?? null,
    carpetaLocal: () => LOCAL,
    listar: async (dir) => {
      consultas.push(dir);
      return dir === PAQUETES ? ['Otro.App_abc', 'Claude_pzs8'] : [];
    },
    existe: async (ruta) => existentes.has(ruta),
  };
}

describe('detectarVirtualizacion', () => {
  it('sin identidad de paquete y sin copia aislada: no está virtualizado', async () => {
    const r = await detectarVirtualizacion(doble(), DATOS);
    expect(r).toEqual({ virtualizado: false, paquete: null, copiaAislada: null });
  });

  it('con identidad de paquete: virtualizado', async () => {
    const r = await detectarVirtualizacion(doble({ identidad: 'Claude_pzs8' }), DATOS);
    expect(r).toMatchObject({ virtualizado: true, paquete: 'Claude_pzs8' });
  });

  it('sin identidad pero con una copia aislada antigua: el proceso NO corre aislado, pero hay copia', async () => {
    const copia = path.win32.join(PAQUETES, 'Claude_pzs8', 'LocalCache', 'Local', 'WolfCoreDev');
    const r = await detectarVirtualizacion(doble({ carpetas: [copia] }), DATOS);
    expect(r).toEqual({ virtualizado: false, paquete: null, copiaAislada: copia });
  });

  it('con identidad y con copia a la vez: las dos cosas', async () => {
    const copia = path.win32.join(PAQUETES, 'Claude_pzs8', 'LocalCache', 'Local', 'WolfCoreDev');
    const r = await detectarVirtualizacion(
      doble({ identidad: 'Claude_pzs8', carpetas: [copia] }),
      DATOS,
    );
    expect(r).toEqual({ virtualizado: true, paquete: 'Claude_pzs8', copiaAislada: copia });
  });

  it('solo lee: únicamente pide listar Packages y comprobar existencia', async () => {
    const d = doble();
    await detectarVirtualizacion(d, DATOS);
    expect(d.consultas).toEqual([PAQUETES]);
  });

  it('si no se puede mirar Packages, solo cuenta la identidad', async () => {
    const d = doble({ identidad: null });
    d.listar = async () => {
      throw new Error('sin acceso');
    };
    expect((await detectarVirtualizacion(d, DATOS)).virtualizado).toBe(false);
  });
});

describe('Doctor: revisión virtualizacion', () => {
  const COPIA = path.win32.join(PAQUETES, 'Claude_pzs8', 'LocalCache', 'Local', 'WolfCoreDev');
  const revisar = async (e: {
    virtualizado: boolean;
    paquete: string | null;
    copiaAislada: string | null;
  }) => {
    const plataforma = new PlataformaFalsa({ carpetaDatos: DATOS });
    plataforma.virtualizado = e;
    const d = { plataforma, carpetaDatos: DATOS } as unknown as DepsDoctor;
    return new Doctor(d).revisar(['virtualizacion']);
  };

  it('sin virtualización ni copia no hay hallazgo', async () => {
    expect(await revisar({ virtualizado: false, paquete: null, copiaAislada: null })).toEqual([]);
  });

  it('el proceso corre aislado: un aviso con su evidencia y sin reparación', async () => {
    const [h, ...resto] = await revisar({
      virtualizado: true,
      paquete: 'Claude_pzs8',
      copiaAislada: null,
    });
    expect(resto).toEqual([]);
    expect(h).toMatchObject({
      id: 'virtualizacion:aislada',
      revision: 'virtualizacion',
      gravedad: 'aviso',
      codigo: 'doctor.entorno_virtualizado',
      evidencia: { codigo: 'proceso_aislado', datos: { paquete: 'Claude_pzs8' } },
    });
    expect(h?.reparacion).toBeUndefined();
  });

  it('solo hay una copia aislada antigua: otro aviso, con otro texto y la ruta', async () => {
    const [h, ...resto] = await revisar({
      virtualizado: false,
      paquete: null,
      copiaAislada: COPIA,
    });
    expect(resto).toEqual([]);
    expect(h).toMatchObject({
      id: 'virtualizacion:copia',
      gravedad: 'aviso',
      codigo: 'doctor.copia_aislada_antigua',
      evidencia: { codigo: 'copia_aislada', datos: { ruta: COPIA } },
    });
    expect(h?.reparacion).toBeUndefined();
  });

  it('las dos cosas a la vez dan dos hallazgos distintos', async () => {
    const hs = await revisar({ virtualizado: true, paquete: 'Claude_pzs8', copiaAislada: COPIA });
    expect(hs.map((h) => h.id).sort()).toEqual(['virtualizacion:aislada', 'virtualizacion:copia']);
  });
});
