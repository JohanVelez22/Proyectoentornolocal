import { mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { deshacerCopia, type DepsDeshacerCopia } from '../src/proyectos/copiaCliente';
import type { EstadoReceta } from '../src/proyectos/recetas';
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

/** Receta de una copia de cliente: empieza por `copiar-proyecto` y, salvo que se diga, creó su base. */
function recetaCopia(over: Partial<EstadoReceta> = {}): EstadoReceta {
  return {
    sitioId: 'copia',
    estado: 'incompleta',
    actualizado: null,
    pasos: [
      {
        id: 'copiar-proyecto',
        tipo: 'copiar-proyecto',
        titulo: 'copiar',
        estado: 'listo',
        log: [],
      },
      {
        id: 'bd-crear',
        tipo: 'bd-crear',
        titulo: 'base',
        estado: 'listo',
        log: [],
        marcas: ['base-creada'],
        args: { motor: 'mysql', base: 'cliente_a', nueva: true },
      },
    ],
    ...over,
  } as EstadoReceta;
}

/** Receta sin base propia: solo `copiar-proyecto` (o la base ya existía, sin la marca). */
function recetaSinBase(): EstadoReceta {
  return {
    sitioId: 'copia',
    estado: 'incompleta',
    actualizado: null,
    pasos: [
      {
        id: 'copiar-proyecto',
        tipo: 'copiar-proyecto',
        titulo: 'copiar',
        estado: 'listo',
        log: [],
      },
    ],
  } as EstadoReceta;
}

/** Receta de un proyecto normal (no una copia): su primer paso NO es `copiar-proyecto`. */
function recetaNormal(): EstadoReceta {
  return {
    sitioId: 'copia',
    estado: 'lista',
    actualizado: null,
    pasos: [{ id: 'sitio-crear', tipo: 'sitio-crear', titulo: 'sitio', estado: 'listo', log: [] }],
  } as EstadoReceta;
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
      estadoReceta: () => recetaCopia(),
      baseDeDatosReales: () => false,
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

  it('retira la base (deducida de la receta), el sitio y la carpeta; el origen queda intacto', async () => {
    await deshacerCopia(deps(), { sitioId: 'copia' });
    expect(llamadas.borrarBase).toEqual([{ objetivo: 'mysql', nombre: 'cliente_a' }]);
    expect(llamadas.borrarSitio).toEqual(['copia']);
    expect(await existe(copia)).toBe(false);
    // El origen no se toca: ni su carpeta, ni su archivo, ni su registro.
    expect(await existe(origen)).toBe(true);
    expect(await existe(path.join(origen, 'index.php'))).toBe(true);
    expect(llamadas.borrarSitio).not.toContain('origen');
  });

  it('sin base en la receta no llama a borrarBase, pero retira sitio y carpeta', async () => {
    await deshacerCopia(deps({ estadoReceta: () => recetaSinBase() }), { sitioId: 'copia' });
    expect(llamadas.borrarBase).toEqual([]);
    expect(llamadas.borrarSitio).toEqual(['copia']);
    expect(await existe(copia)).toBe(false);
    expect(await existe(origen)).toBe(true);
  });

  it('rechaza un proyecto con datos reales y no borra nada', async () => {
    await expect(deshacerCopia(deps(), { sitioId: 'origen' })).rejects.toThrow(/datos reales/i);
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
        { sitioId: 'copia' },
      ),
    ).rejects.toThrow(/otro proyecto/i);
    expect(llamadas.borrarSitio).toEqual([]);
    expect(await existe(copia)).toBe(true);
  });

  it('rechaza un sitio inexistente', async () => {
    await expect(
      deshacerCopia(deps({ sitioPorId: () => undefined }), { sitioId: 'nada' }),
    ).rejects.toThrow(/ya no existe/i);
  });

  // (a) Seguridad: la base la decide la receta del núcleo, no el pedido. Aunque el renderer mande
  // una base ajena, no se toca: solo se borra la que la receta de ESE sitio marcó como creada.
  it('ignora cualquier base del pedido: borra solo la que la receta de ese sitio creó', async () => {
    await deshacerCopia(deps(), {
      sitioId: 'copia',
      // Campo inyectado por un renderer con fallos o comprometido: debe ignorarse del todo.
      base: { objetivo: 'postgresql', nombre: 'produccion_datos_reales' },
    } as unknown as { sitioId: string });
    expect(llamadas.borrarBase).toEqual([{ objetivo: 'mysql', nombre: 'cliente_a' }]);
    expect(llamadas.borrarBase).not.toContainEqual({
      objetivo: 'postgresql',
      nombre: 'produccion_datos_reales',
    });
  });

  // (b) Una copia retomada «a medias» desde la tarjeta ya no tiene `creado` en el Vue: aun así, la
  // base se deduce de la receta y se retira (no queda huérfana).
  it('deduce la base de la receta aunque no haya «creado» en memoria (copia retomada)', async () => {
    await deshacerCopia(deps(), { sitioId: 'copia' });
    expect(llamadas.borrarBase).toEqual([{ objetivo: 'mysql', nombre: 'cliente_a' }]);
    expect(await existe(copia)).toBe(false);
  });

  // (c) No es una copia de cliente: su receta no empieza por `copiar-proyecto`. No se toca nada.
  it('rechaza un proyecto normal (no una copia) y deja su carpeta intacta', async () => {
    await expect(
      deshacerCopia(deps({ estadoReceta: () => recetaNormal() }), { sitioId: 'copia' }),
    ).rejects.toThrow(/copia para un cliente/i);
    expect(llamadas.borrarBase).toEqual([]);
    expect(llamadas.borrarSitio).toEqual([]);
    expect(await existe(copia)).toBe(true);
  });

  // (d) La base deducida resulta ser de un sitio con datos reales: se rechaza, sin borrar nada.
  it('rechaza si la base de la copia tiene datos reales', async () => {
    await expect(
      deshacerCopia(deps({ baseDeDatosReales: () => true }), { sitioId: 'copia' }),
    ).rejects.toThrow(/datos reales/i);
    expect(llamadas.borrarBase).toEqual([]);
    expect(llamadas.borrarSitio).toEqual([]);
    expect(await existe(copia)).toBe(true);
  });
});
