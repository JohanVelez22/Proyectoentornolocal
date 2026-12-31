import { mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { deshacerCopia, type DepsDeshacerCopia } from '../src/proyectos/copiaCliente';
import type { Sitio } from '../src/tipos';

function sitio(over: Partial<Sitio> = {}): Sitio {
  return {
    id: 's',
    nombre: 'S',
    dominio: 's.test',
    alias: [],
    carpeta: 'C:/x',
    tipo: 'laravel',
    php: '8.3',
    puertoProxy: null,
    reglasExtra: '',
    urlBaseVar: null,
    datosReales: false,
    nota: '',
    https: true,
    redirigirHttps: false,
    confiado: true,
    git: null,
    procesos: [],
    runtimes: {},
    ...over,
  } as Sitio;
}

async function existe(p: string): Promise<boolean> {
  return stat(p).then(
    () => true,
    () => false,
  );
}

describe('deshacerCopia', () => {
  let raiz: string;
  let origen: string;
  let copia: string;
  let llamadas: { borrarBase: { objetivo: string; nombre: string }[]; borrarSitio: string[] };

  function deps(over: Partial<DepsDeshacerCopia> = {}): DepsDeshacerCopia {
    const origenSitio = sitio({ id: 'origen', carpeta: origen, datosReales: true });
    const copiaSitio = sitio({ id: 'copia', carpeta: copia, datosReales: false });
    return {
      sitioPorId: (id) => (id === 'copia' ? copiaSitio : id === 'origen' ? origenSitio : undefined),
      sitios: () => [origenSitio, copiaSitio],
      borrarBase: async (objetivo, nombre) => {
        llamadas.borrarBase.push({ objetivo: String(objetivo), nombre });
      },
      borrarSitio: async (id) => {
        llamadas.borrarSitio.push(id);
      },
      borrarCarpeta: (ruta) => rm(ruta, { recursive: true, force: true }),
      ...over,
    };
  }

  beforeEach(async () => {
    raiz = await mkdtemp(path.join(os.tmpdir(), 'deshacer-'));
    origen = path.join(raiz, 'tienda');
    copia = path.join(raiz, 'cliente-a');
    await mkdir(origen);
    await mkdir(copia);
    await writeFile(path.join(origen, 'index.php'), '<?php');
    await writeFile(path.join(copia, 'index.php'), '<?php');
    llamadas = { borrarBase: [], borrarSitio: [] };
  });

  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 3 });
  });

  it('retira la base, el sitio y la carpeta nuevos; el origen queda intacto', async () => {
    await deshacerCopia(deps(), {
      sitioId: 'copia',
      base: { objetivo: 'mysql@8.4', nombre: 'cliente_a' },
    });
    expect(llamadas.borrarBase).toEqual([{ objetivo: 'mysql@8.4', nombre: 'cliente_a' }]);
    expect(llamadas.borrarSitio).toEqual(['copia']);
    expect(await existe(copia)).toBe(false);
    // El origen no se toca: ni su carpeta, ni su archivo, ni su registro.
    expect(await existe(origen)).toBe(true);
    expect(await existe(path.join(origen, 'index.php'))).toBe(true);
    expect(llamadas.borrarSitio).not.toContain('origen');
  });

  it('sin base no llama a borrarBase, pero retira sitio y carpeta', async () => {
    await deshacerCopia(deps(), { sitioId: 'copia', base: null });
    expect(llamadas.borrarBase).toEqual([]);
    expect(llamadas.borrarSitio).toEqual(['copia']);
    expect(await existe(copia)).toBe(false);
    expect(await existe(origen)).toBe(true);
  });

  it('rechaza un proyecto con datos reales y no borra nada', async () => {
    await expect(deshacerCopia(deps(), { sitioId: 'origen', base: null })).rejects.toThrow(
      /datos reales/i,
    );
    expect(llamadas.borrarSitio).toEqual([]);
    expect(await existe(origen)).toBe(true);
  });

  it('rechaza si la carpeta tiene otro proyecto dentro', async () => {
    // El origen cuelga dentro de la carpeta de la copia: borrarla se llevaría el origen.
    const dentro = sitio({ id: 'dentro', carpeta: path.join(copia, 'sub'), datosReales: true });
    const copiaSitio = sitio({ id: 'copia', carpeta: copia, datosReales: false });
    await expect(
      deshacerCopia(
        deps({
          sitioPorId: (id) => (id === 'copia' ? copiaSitio : undefined),
          sitios: () => [copiaSitio, dentro],
        }),
        { sitioId: 'copia', base: null },
      ),
    ).rejects.toThrow(/otro proyecto/i);
    expect(llamadas.borrarSitio).toEqual([]);
    expect(await existe(copia)).toBe(true);
  });

  it('rechaza un sitio inexistente', async () => {
    await expect(
      deshacerCopia(deps({ sitioPorId: () => undefined }), { sitioId: 'nada', base: null }),
    ).rejects.toThrow(/ya no existe/i);
  });
});
