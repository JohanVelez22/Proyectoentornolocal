import { describe, expect, it } from 'vitest';
import type { ErrorWolf } from '../src/errores';
import { GestorIa } from '../src/ia/gestorIa';
import {
  FORMATO_PLANTILLAS,
  exportarPlantillas,
  importarPlantillas,
  nombrarPlantillas,
  nombreLibre,
  type PlantillaProveedor,
} from '../src/ia/plantillasProveedor';
import type { ConfigProveedorIa } from '../src/ia/proveedores';
import { ConfigSchema, type Config } from '../src/tipos';

/**
 * D2b: plantillas de proveedor como archivo .json. Exportar nunca lleva claves ni secretos;
 * importar valida esquema y tamaño, rechaza campos de clave y direcciones que no son http(s), y
 * los nombres duplicados se renombran antes de añadir.
 */
const CLAVE = 'sk-proj-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcd';

const codigoDe = (f: () => unknown): string | undefined => {
  try {
    f();
  } catch (e) {
    return (e as ErrorWolf).codigo;
  }
  return undefined;
};
const datosDe = (f: () => unknown): Record<string, unknown> | undefined => {
  try {
    f();
  } catch (e) {
    return (e as ErrorWolf).datos as Record<string, unknown>;
  }
  return undefined;
};
const archivo = (plantillas: unknown[]): string =>
  JSON.stringify({ formato: FORMATO_PLANTILLAS, version: 1, plantillas });
const p = (nombre: string, o: Partial<PlantillaProveedor> = {}): PlantillaProveedor => ({
  tipo: 'compatible',
  nombre,
  urlBase: 'https://a.test/v1',
  modelo: null,
  ...o,
});

describe('exportar nunca incluye claves ni secretos', () => {
  it('aunque el objeto de configuración traiga una clave, el archivo no la lleva', () => {
    const conClave = {
      id: 'mio',
      tipo: 'compatible',
      nombre: 'Mio',
      urlBase: 'https://a.test/v1',
      modelo: 'gpt-x',
      clave: CLAVE,
      apiKey: CLAVE,
      cabeceras: { Authorization: `Bearer ${CLAVE}` },
    } as unknown as ConfigProveedorIa;
    const texto = exportarPlantillas([conClave]);
    expect(texto).not.toContain(CLAVE);
    expect(texto).not.toMatch(/clave|apiKey|Authorization|"id"/);
    expect(JSON.parse(texto).plantillas).toEqual([
      { tipo: 'compatible', nombre: 'Mio', urlBase: 'https://a.test/v1', modelo: 'gpt-x' },
    ]);
  });

  it('una clave pegada por error en el modelo o el nombre no sale', () => {
    const texto = exportarPlantillas([
      { id: 'x', tipo: 'compatible', nombre: CLAVE, urlBase: 'https://a.test/v1', modelo: CLAVE },
    ]);
    expect(texto).not.toContain(CLAVE);
    // Lo exportado se vuelve a importar sin problemas (sin el secreto).
    const r = importarPlantillas(texto);
    expect(r[0]!.modelo).toBeNull();
  });
});

describe('importar valida y explica el motivo', () => {
  it('un campo de clave en cualquier nivel: motivo propio y el nombre del campo (no su valor)', () => {
    const t = JSON.stringify({
      formato: FORMATO_PLANTILLAS,
      version: 1,
      plantillas: [p('A')],
      extra: { anidado: { api_key: CLAVE } },
    });
    expect(codigoDe(() => importarPlantillas(t))).toBe('ia.plantillas_clave');
    expect(datosDe(() => importarPlantillas(t))).toEqual({ campo: 'api_key' });
    expect(JSON.stringify(datosDe(() => importarPlantillas(t)))).not.toContain(CLAVE);
  });

  it('una dirección que no es http(s) dice de qué plantilla es', () => {
    const t = archivo([p('Buena'), p('Rara', { urlBase: 'file:///C:/Windows' })]);
    expect(codigoDe(() => importarPlantillas(t))).toBe('ia.plantillas_url');
    expect(datosDe(() => importarPlantillas(t))).toEqual({ nombre: 'Rara' });
  });

  it('un BOM al principio (Bloc de notas) no lo hace inválido', () => {
    expect(importarPlantillas(`\uFEFF${archivo([p('A')])}`)).toHaveLength(1);
  });
});

describe('nombres repetidos: renombrar', () => {
  it('sugiere un nombre libre', () => {
    expect(nombreLibre('Mio', ['mio'])).toBe('Mio (2)');
    expect(nombreLibre('Mio', ['Mio', 'Mio (2)'])).toBe('Mio (3)');
    expect(nombreLibre('Otro', ['Mio'])).toBe('Otro');
  });

  it('aplica los nombres nuevos y rechaza los que siguen chocando', () => {
    const lista = [p('Mio'), p('Otro')];
    expect(codigoDe(() => nombrarPlantillas(lista, ['MIO']))).toBe('ia.plantillas_nombre_existe');
    expect(nombrarPlantillas(lista, ['Mio'], ['Mio (2)', 'Otro']).map((x) => x.nombre)).toEqual([
      'Mio (2)',
      'Otro',
    ]);
    expect(codigoDe(() => nombrarPlantillas(lista, [], ['X', 'x']))).toBe(
      'ia.plantillas_nombre_repetido',
    );
    expect(codigoDe(() => nombrarPlantillas(lista, [], ['X']))).toBe('ia.plantillas_invalidas');
    expect(codigoDe(() => nombrarPlantillas(lista, [], ['', 'Y']))).toBe('ia.plantillas_invalidas');
    expect(codigoDe(() => nombrarPlantillas(lista, [], [CLAVE, 'Y']))).toBe(
      'ia.plantillas_invalidas',
    );
  });
});

describe('GestorIa: vista previa con los nombres que ya existen', () => {
  function montar() {
    let config: Config = ConfigSchema.parse({
      ia: {
        proveedores: [
          {
            id: 'mio',
            tipo: 'compatible',
            nombre: 'Mio',
            urlBase: 'https://a.test/v1',
            modelo: null,
          },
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

  it('marca los que chocan y sugiere un nombre libre; no guarda nada', async () => {
    const { gestor, config } = montar();
    const r = await gestor.previsualizarPlantillas(archivo([p('mio'), p('Nuevo')]));
    expect(r.existe).toEqual([true, false]);
    expect(r.sugeridos).toEqual(['mio (2)', 'Nuevo']);
    expect(config().ia.proveedores).toHaveLength(1);
  });

  it('importa con los nombres revisados y sin clave', async () => {
    const { gestor, config } = montar();
    const t = archivo([p('mio'), p('Nuevo')]);
    const r = await gestor.previsualizarPlantillas(t);
    await gestor.importarPlantillas(t, true, r.sugeridos);
    expect(config().ia.proveedores.map((x) => x.nombre)).toEqual(['Mio', 'mio (2)', 'Nuevo']);
    expect(JSON.stringify(config().ia)).not.toMatch(/clave|apiKey/i);
  });
});
