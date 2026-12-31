import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  copiarParaCliente,
  pasosCopiaCliente,
  type DepsCopiaCliente,
  type PedidoCopiaCliente,
} from '../src/proyectos/copiaCliente';
import type { ResultadoReceta } from '../src/proyectos/recetas';
import type { Sitio } from '../src/tipos';

function sitio(over: Partial<Sitio> = {}): Sitio {
  return {
    id: 'origen-1',
    nombre: 'Tienda',
    dominio: 'tienda.test',
    alias: [],
    carpeta: 'C:/proyectos/tienda',
    tipo: 'laravel',
    php: '8.3',
    puertoProxy: null,
    reglasExtra: '',
    urlBaseVar: null,
    datosReales: true,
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

describe('pasosCopiaCliente', () => {
  it('Laravel con base: copiar, composer, bd, env, clave, migrar, storage-link, sitio', () => {
    const pasos = pasosCopiaCliente(
      sitio(),
      { nombre: 'cliente-a', base: { instancia: null, nombre: 'cliente_a' } },
      { motor: 'mysql', conComposer: true, conNpm: false },
    );
    expect(pasos.map((p) => p.tipo)).toEqual([
      'copiar-proyecto',
      'composer-install',
      'bd-crear',
      'env-crear',
      'key-generate',
      'migrar',
      'storage-link',
      'sitio-crear',
    ]);
    expect(pasos[0]!.args).toEqual({ origen: 'C:/proyectos/tienda' });
    const bd = pasos.find((p) => p.tipo === 'bd-crear')!;
    expect(bd.args).toMatchObject({ motor: 'mysql', base: 'cliente_a', nueva: true });
    expect(bd.args!.usuario).toBeTypeOf('string');
    const sit = pasos.find((p) => p.tipo === 'sitio-crear')!;
    expect(sit.args).toMatchObject({ tipo: 'laravel', dominio: 'cliente-a.test', php: '8.3' });
  });

  it('sin base: no crea bd ni migra; el .env lleva sesión/caché en archivos (Laravel)', () => {
    const pasos = pasosCopiaCliente(
      sitio(),
      { nombre: 'c', base: null },
      { motor: null, conComposer: false, conNpm: false },
    );
    expect(pasos.map((p) => p.tipo)).toEqual([
      'copiar-proyecto',
      'env-crear',
      'key-generate',
      'storage-link',
      'sitio-crear',
    ]);
    expect(pasos.find((p) => p.tipo === 'env-crear')!.args).toMatchObject({
      valores: { SESSION_DRIVER: 'file' },
    });
  });

  it('proyecto Node con npm: añade npm-ci y npm-build (opcional), sin pasos de Laravel', () => {
    const pasos = pasosCopiaCliente(
      sitio({ tipo: 'node', php: null }),
      { nombre: 'api', base: null },
      { motor: null, conComposer: false, conNpm: true },
    );
    expect(pasos.map((p) => p.tipo)).toEqual([
      'copiar-proyecto',
      'env-crear',
      'npm-ci',
      'npm-build',
      'sitio-crear',
    ]);
    expect(pasos.find((p) => p.tipo === 'npm-build')!.opcional).toBe(true);
    expect(pasos.some((p) => p.tipo === 'key-generate')).toBe(false);
  });
});

describe('copiarParaCliente', () => {
  let raiz: string;
  let origen: string;
  let padre: string;
  let base: string;
  let llamadas: { crearSitio: unknown[]; ejecutar: unknown[]; confiar: string[] };

  function deps(over: Partial<DepsCopiaCliente> = {}): DepsCopiaCliente {
    return {
      rutas: { base },
      sitioOrigen: async () => sitio({ carpeta: origen }),
      crearSitio: async (datos, receta) => {
        llamadas.crearSitio.push({ datos, receta });
        return { sitio: { ...(datos as object), id: 'nuevo-1' } as Sitio };
      },
      ejecutarReceta: async (id, receta) => {
        llamadas.ejecutar.push({ id, receta });
        return { estado: 'lista' } as ResultadoReceta;
      },
      estadoReceta: () => ({
        pasos: [{ tipo: 'bd-crear', estado: 'listo', marcas: ['base-creada'] }],
      }),
      sitios: async () => [],
      basesDe: async () => [],
      phpInstaladas: async () => ['8.3'],
      confiar: async (id) => {
        llamadas.confiar.push(id);
      },
      existe: async () => true,
      ...over,
    };
  }

  beforeEach(async () => {
    raiz = await mkdtemp(path.join(os.tmpdir(), 'copia-cliente-'));
    origen = path.join(raiz, 'tienda');
    padre = path.join(raiz, 'clientes');
    base = path.join(raiz, 'datos');
    await mkdir(origen);
    await mkdir(padre);
    await mkdir(base);
    await writeFile(path.join(origen, 'composer.json'), '{}');
    llamadas = { crearSitio: [], ejecutar: [], confiar: [] };
  });

  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 3 });
  });

  const pedido = (over: Partial<PedidoCopiaCliente> = {}): PedidoCopiaCliente => ({
    origenSitioId: 'origen-1',
    nombre: 'cliente-a',
    carpeta: path.join(padre, 'cliente-a'),
    base: { instancia: null, nombre: 'cliente_a' },
    ...over,
  });

  it('crea el sitio nuevo con datosReales:false y corre la receta; la base cuenta como creada', async () => {
    const r = await copiarParaCliente(deps(), pedido(), { secretos: { claveBd: 'x' } });
    expect(r.sitio.id).toBe('nuevo-1');
    expect(r.creado.base).toBe('cliente_a');
    const { datos, receta } = llamadas.crearSitio[0] as { datos: Sitio; receta: unknown[] };
    expect(datos.datosReales).toBe(false);
    expect(datos.tipo).toBe('laravel');
    expect(datos.dominio).toBe('cliente-a.test');
    expect(datos.php).toBe('8.3');
    expect((receta as { tipo: string }[])[0]!.tipo).toBe('copiar-proyecto');
    expect(llamadas.confiar).toEqual(['nuevo-1']);
  });

  it('rechaza si la carpeta nueva es la del proyecto de origen', async () => {
    // Origen vacío con el nombre del proyecto nuevo: así pasa `validarCarpetaNueva` y se alcanza la
    // guardia de «misma carpeta».
    const mismo = path.join(padre, 'cliente-a');
    await mkdir(mismo);
    await expect(
      copiarParaCliente(deps({ sitioOrigen: async () => sitio({ carpeta: mismo }) }), pedido(), {
        secretos: { claveBd: 'x' },
      }),
    ).rejects.toThrow(/origen/i);
  });

  it('exige la clave de la base cuando hay usuario propio', async () => {
    await expect(copiarParaCliente(deps(), pedido())).rejects.toThrow(/clave/i);
  });

  it('falla si el PHP del origen no está instalado', async () => {
    await expect(
      copiarParaCliente(deps({ phpInstaladas: async () => ['8.1'] }), pedido(), {
        secretos: { claveBd: 'x' },
      }),
    ).rejects.toThrow(/PHP 8\.3/);
  });

  it('rechaza una base que ya existe', async () => {
    await expect(
      copiarParaCliente(deps({ basesDe: async () => ['cliente_a'] }), pedido(), {
        secretos: { claveBd: 'x' },
      }),
    ).rejects.toThrow(/ya existe/i);
  });
});
