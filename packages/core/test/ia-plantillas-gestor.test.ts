import { describe, expect, it } from 'vitest';
import type { ErrorWolf } from '../src/errores';
import { GestorIa } from '../src/ia/gestorIa';
import { FORMATO_PLANTILLAS } from '../src/ia/plantillasProveedor';
import { ConfigSchema, type Config } from '../src/tipos';

function montar() {
  let config: Config = ConfigSchema.parse({
    ia: {
      proveedores: [
        { id: 'mio', tipo: 'compatible', nombre: 'Mio', urlBase: 'https://a.test/v1', modelo: 'm' },
      ],
    },
  });
  const gestor = new GestorIa({
    leerConfig: async () => config,
    modificarConfig: async (fn) => {
      const copia = structuredClone(config);
      fn(copia);
      config = ConfigSchema.parse(copia);
    },
    versionado: async () => false,
    carpetaRespaldos: () => 'no-se-usa',
  });
  return { gestor, config: () => config };
}

const archivo = (plantillas: unknown[]): string =>
  JSON.stringify({ formato: FORMATO_PLANTILLAS, version: 1, plantillas });

const codigo = async (p: Promise<unknown>): Promise<string | undefined> => {
  try {
    await p;
  } catch (e) {
    return (e as ErrorWolf).codigo;
  }
  return undefined;
};

describe('GestorIa: plantillas de proveedor (G2i)', () => {
  it('exporta lo configurado sin ids ni claves', async () => {
    const { gestor } = montar();
    const t = await gestor.exportarPlantillas();
    expect(t).toContain('"nombre": "Mio"');
    expect(t).not.toContain('"id"');
  });

  it('importar exige la confirmación y no toca nada sin ella', async () => {
    const { gestor, config } = montar();
    const t = archivo([{ tipo: 'openai', nombre: 'Otro', urlBase: null, modelo: null }]);
    expect(await codigo(gestor.importarPlantillas(t, false as never))).toBe(
      'ia.plantillas_sin_confirmar',
    );
    expect(config().ia.proveedores).toHaveLength(1);
  });

  it('importa sin clave y con ids nuevos; un archivo dudoso no importa ni la mitad', async () => {
    const { gestor, config } = montar();
    const bueno = { tipo: 'openai', nombre: 'Mio', urlBase: null, modelo: null };
    const malo = { tipo: 'openai', nombre: 'Malo', urlBase: 'http://remoto.test/v1', modelo: null };
    expect(await codigo(gestor.importarPlantillas(archivo([bueno, malo]), true))).toBe(
      'ia.plantillas_url',
    );
    expect(config().ia.proveedores).toHaveLength(1);
    // D2b: «Mio» ya existe: no se duplica en silencio, hay que renombrarlo.
    expect(await codigo(gestor.importarPlantillas(archivo([bueno]), true))).toBe(
      'ia.plantillas_nombre_existe',
    );
    const r = await gestor.importarPlantillas(archivo([bueno]), true, ['Mio (2)']);
    expect(r.map((p) => p.id)).toEqual(['mio', 'mio-2']);
    expect(r.map((p) => p.nombre)).toEqual(['Mio', 'Mio (2)']);
    expect(JSON.stringify(config().ia)).not.toMatch(/clave|apiKey/i);
  });
});
