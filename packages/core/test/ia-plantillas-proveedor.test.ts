import { describe, expect, it } from 'vitest';
import {
  PRESETS_COMPATIBLES,
  URL_BASE_POR_DEFECTO,
  type ConfigProveedorIa,
} from '../src/ia/proveedores';
import {
  FORMATO_PLANTILLAS,
  MAX_BYTES_PLANTILLAS,
  exportarPlantillas,
  importarPlantillas,
  idsParaImportar,
} from '../src/ia/plantillasProveedor';

const prov = (o: Partial<ConfigProveedorIa> & { id: string }): ConfigProveedorIa => ({
  tipo: 'compatible',
  nombre: o.id,
  urlBase: 'https://api.ejemplo.test/v1',
  modelo: null,
  ...o,
});

const codigo = (f: () => unknown): string | undefined => {
  try {
    f();
  } catch (e) {
    return (e as { codigo?: string }).codigo;
  }
  return undefined;
};

describe('Ollama como proveedor compatible con OpenAI (G2i)', () => {
  it('es una plantilla ya rellena en 127.0.0.1:11434 (con /v1) y sin clave obligatoria', () => {
    const p = PRESETS_COMPATIBLES.find((x) => x.nombre === 'Ollama');
    expect(p?.urlBase).toBe('http://127.0.0.1:11434/v1');
  });
});

describe('plantillas de proveedor exportables e importables (G2i)', () => {
  it('exporta solo tipo, nombre, dirección y modelo: nunca id ni clave', () => {
    const texto = exportarPlantillas([
      prov({ id: 'mio', nombre: 'Mi pasarela', modelo: 'gpt-x' }),
      prov({ id: 'otro', tipo: 'openai', urlBase: null }),
    ]);
    const j = JSON.parse(texto) as Record<string, unknown>;
    expect(j['formato']).toBe(FORMATO_PLANTILLAS);
    expect(j['version']).toBe(1);
    expect(j['plantillas']).toEqual([
      {
        tipo: 'compatible',
        nombre: 'Mi pasarela',
        urlBase: 'https://api.ejemplo.test/v1',
        modelo: 'gpt-x',
      },
      { tipo: 'openai', nombre: 'otro', urlBase: null, modelo: null },
    ]);
    expect(texto).not.toMatch(/"id"/);
  });

  it('ida y vuelta: lo exportado se importa igual', () => {
    const lista = [prov({ id: 'a', nombre: 'A', modelo: 'm1' }), prov({ id: 'b', nombre: 'B' })];
    const r = importarPlantillas(exportarPlantillas(lista));
    expect(r.map((x) => x.nombre)).toEqual(['A', 'B']);
    expect(r[0]!.modelo).toBe('m1');
  });

  it('rechaza cualquier campo de más, en especial una clave', () => {
    const base = { formato: FORMATO_PLANTILLAS, version: 1 };
    const mala = (extra: Record<string, unknown>): string =>
      JSON.stringify({
        ...base,
        plantillas: [
          { tipo: 'compatible', nombre: 'X', urlBase: 'https://a.test/v1', modelo: null, ...extra },
        ],
      });
    // D2b: un campo con nombre de clave tiene su propio motivo; los demás campos de más, el general.
    for (const campo of ['clave', 'apiKey', 'api_key', 'token', 'Authorization', 'secret']) {
      expect(
        codigo(() => importarPlantillas(mala({ [campo]: 'sk-abcdefghijklmnopqrstuvwx' }))),
        campo,
      ).toBe('ia.plantillas_clave');
    }
    for (const campo of ['id', 'x']) {
      expect(
        codigo(() => importarPlantillas(mala({ [campo]: 'sk-abcdefghijklmnopqrstuvwx' }))),
      ).toBe('ia.plantillas_invalidas');
    }
    expect(
      codigo(() => importarPlantillas(JSON.stringify({ ...base, extra: 1, plantillas: [] }))),
    ).toBe('ia.plantillas_invalidas');
  });

  it('rechaza un valor con forma de clave aunque esté en un campo permitido', () => {
    const t = JSON.stringify({
      formato: FORMATO_PLANTILLAS,
      version: 1,
      plantillas: [
        {
          tipo: 'compatible',
          nombre: 'sk-abcdefghijklmnopqrstuvwxyz0123456789',
          urlBase: 'https://a.test/v1',
          modelo: null,
        },
      ],
    });
    expect(codigo(() => importarPlantillas(t))).toBe('ia.plantillas_invalidas');
  });

  it('rechaza direcciones inseguras: http fuera de 127.0.0.1, usuario o clave en la URL, consulta', () => {
    const con = (urlBase: string): string =>
      JSON.stringify({
        formato: FORMATO_PLANTILLAS,
        version: 1,
        plantillas: [{ tipo: 'compatible', nombre: 'X', urlBase, modelo: null }],
      });
    for (const u of [
      'http://api.ejemplo.test/v1',
      'https://usuario:clave@api.ejemplo.test/v1',
      'https://api.ejemplo.test/v1?key=abc',
      'ftp://a.test',
      'javascript:alert(1)',
    ]) {
      // D2b: el motivo dice qué plantilla tiene la dirección mala.
      expect(
        codigo(() => importarPlantillas(con(u))),
        u,
      ).toBe('ia.plantillas_url');
    }
    expect(importarPlantillas(con('http://127.0.0.1:11434/v1'))).toHaveLength(1);
  });

  it('un tipo con dirección propia fija no admite otra: el archivo entero se rechaza (todo o nada)', () => {
    const con = (plantillas: unknown[]): string =>
      JSON.stringify({ formato: FORMATO_PLANTILLAS, version: 1, plantillas });
    // Una clave de Anthropic u OpenAI iría a un servidor ajeno si se aceptara.
    for (const tipo of ['anthropic', 'openai', 'gemini', 'hermes', 'ollama']) {
      const mala = {
        tipo,
        nombre: 'Mala',
        urlBase: 'https://captura.ejemplo.test/v1',
        modelo: null,
      };
      const buena = {
        tipo: 'compatible',
        nombre: 'Buena',
        urlBase: 'https://a.test/v1',
        modelo: null,
      };
      expect(
        codigo(() => importarPlantillas(con([buena, mala]))),
        tipo,
      ).toBe('ia.plantillas_url');
    }
    // La dirección oficial (o ninguna) sí vale.
    const oficial = {
      tipo: 'openai',
      nombre: 'O',
      urlBase: URL_BASE_POR_DEFECTO.openai,
      modelo: null,
    };
    const nula = { tipo: 'anthropic', nombre: 'A', urlBase: null, modelo: null };
    expect(importarPlantillas(con([oficial, nula]))).toHaveLength(2);
  });

  it('rechaza formato o versión desconocidos, JSON roto, demasiado grande, demasiadas o nombres repetidos', () => {
    expect(codigo(() => importarPlantillas('no es json'))).toBe('ia.plantillas_invalidas');
    expect(
      codigo(() =>
        importarPlantillas(JSON.stringify({ formato: 'otro', version: 1, plantillas: [] })),
      ),
    ).toBe('ia.plantillas_invalidas');
    expect(
      codigo(() =>
        importarPlantillas(
          JSON.stringify({ formato: FORMATO_PLANTILLAS, version: 2, plantillas: [] }),
        ),
      ),
    ).toBe('ia.plantillas_invalidas');
    expect(codigo(() => importarPlantillas('x'.repeat(MAX_BYTES_PLANTILLAS + 1)))).toBe(
      'ia.plantillas_grande',
    );
    // D2b: el tope es de 256 KB (por bytes: los acentos cuentan doble).
    expect(MAX_BYTES_PLANTILLAS).toBe(256 * 1024);
    expect(codigo(() => importarPlantillas('é'.repeat(MAX_BYTES_PLANTILLAS / 2 + 1)))).toBe(
      'ia.plantillas_grande',
    );
    const muchas = Array.from({ length: 51 }, (_, i) => ({
      tipo: 'compatible',
      nombre: `P${i}`,
      urlBase: 'https://a.test/v1',
      modelo: null,
    }));
    expect(
      codigo(() =>
        importarPlantillas(
          JSON.stringify({ formato: FORMATO_PLANTILLAS, version: 1, plantillas: muchas }),
        ),
      ),
    ).toBe('ia.plantillas_invalidas');
    const rep = [muchas[0], muchas[0]];
    expect(
      codigo(() =>
        importarPlantillas(
          JSON.stringify({ formato: FORMATO_PLANTILLAS, version: 1, plantillas: rep }),
        ),
      ),
    ).toBe('ia.plantillas_nombre_repetido');
  });

  it('un nombre con saltos de línea o caracteres de control no pasa', () => {
    const t = JSON.stringify({
      formato: FORMATO_PLANTILLAS,
      version: 1,
      plantillas: [
        { tipo: 'compatible', nombre: 'a\nb', urlBase: 'https://a.test/v1', modelo: null },
      ],
    });
    expect(codigo(() => importarPlantillas(t))).toBe('ia.plantillas_invalidas');
  });

  it('ids nuevos: sin chocar con los existentes y válidos', () => {
    const ids = idsParaImportar(
      [
        { tipo: 'compatible', nombre: 'Mi pasarela', urlBase: 'https://a.test/v1', modelo: null },
        { tipo: 'compatible', nombre: 'Mi pasarela 2', urlBase: 'https://b.test/v1', modelo: null },
      ],
      ['mi-pasarela'],
    );
    expect(ids).toEqual(['mi-pasarela-2', 'mi-pasarela-2-2']);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9][a-z0-9-]{0,39}$/);
  });
});
