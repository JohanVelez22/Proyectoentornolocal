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

  it('sin identidad pero con una copia aislada de los datos: virtualizado', async () => {
    const copia = path.win32.join(PAQUETES, 'Claude_pzs8', 'LocalCache', 'Local', 'WolfCoreDev');
    const r = await detectarVirtualizacion(doble({ carpetas: [copia] }), DATOS);
    expect(r).toEqual({ virtualizado: true, paquete: null, copiaAislada: copia });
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
  const depsConEntorno = (virtualizado: boolean, paquete: string | null): DepsDoctor => {
    const plataforma = new PlataformaFalsa({ carpetaDatos: DATOS });
    plataforma.virtualizado = { virtualizado, paquete, copiaAislada: null };
    return { plataforma, carpetaDatos: DATOS } as unknown as DepsDoctor;
  };

  it('sin virtualización no hay hallazgo', async () => {
    expect(await new Doctor(depsConEntorno(false, null)).revisar(['virtualizacion'])).toEqual([]);
  });

  it('virtualizado: un aviso con su evidencia y sin reparación', async () => {
    const [h] = await new Doctor(depsConEntorno(true, 'Claude_pzs8')).revisar(['virtualizacion']);
    expect(h).toMatchObject({
      id: 'virtualizacion:aislada',
      revision: 'virtualizacion',
      gravedad: 'aviso',
      codigo: 'doctor.entorno_virtualizado',
      evidencia: { codigo: 'entorno_virtualizado', datos: { paquete: 'Claude_pzs8' } },
    });
    expect(h?.reparacion).toBeUndefined();
  });
});
