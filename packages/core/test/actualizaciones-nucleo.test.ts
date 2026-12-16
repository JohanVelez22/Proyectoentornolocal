import { existsSync } from 'node:fs';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { ConfigSchema } from '../src/tipos';
import { carpetaTemporal } from './temporales';

let nucleo: Nucleo | null = null;
afterEach(async () => {
  await nucleo?.cerrar({ detenerServicios: false }).catch(() => undefined);
  nucleo = null;
});

async function crear(): Promise<{ n: Nucleo; base: string }> {
  const dir = await carpetaTemporal('pel-actualizaciones-');
  const base = path.join(dir, 'datos');
  await mkdir(base, { recursive: true });
  await writeFile(path.join(base, 'config.json'), JSON.stringify(ConfigSchema.parse({}), null, 2));
  nucleo = await Nucleo.crear({
    barrerHuerfanos: false,
    base,
    plataforma: new PlataformaFalsa({ carpetaDatos: dir, carpetaInicio: dir }),
    sonda: async () => false,
    fetch: (async () => new Response('{}')) as typeof fetch,
    retrasoNovedadesMs: 60_000,
  });
  return { n: nucleo, base };
}

describe('Nucleo: actualizaciones (F3)', () => {
  it('por omisión busca al abrir, sin versión omitida', async () => {
    const { n } = await crear();
    expect(await n.configActualizaciones()).toEqual({
      buscarAlAbrir: true,
      omitida: null,
      ultimaComprobacion: null,
      avisada: null,
    });
  });

  it('guarda cambios parciales sin perder el resto', async () => {
    const { n } = await crear();
    await n.guardarActualizaciones({ omitida: '0.2.0' });
    await n.guardarActualizaciones({ buscarAlAbrir: false });
    expect(await n.configActualizaciones()).toMatchObject({
      buscarAlAbrir: false,
      omitida: '0.2.0',
    });
  });

  it('el respaldo previo deja un .wolfperfil sin bases ni CA dentro de la carpeta de datos', async () => {
    const { n, base } = await crear();
    const destino = await n.respaldoPreActualizacion('0.1.0');
    expect(path.dirname(destino)).toBe(path.join(base, 'respaldos', 'actualizacion'));
    expect(destino.endsWith('.wolfperfil')).toBe(true);
    expect(existsSync(destino)).toBe(true);
    expect(await readdir(path.dirname(destino))).toEqual([path.basename(destino)]);
  });
});
