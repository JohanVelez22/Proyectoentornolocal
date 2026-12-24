import { describe, expect, it } from 'vitest';
import {
  MAX_TAMANO_PAGINA,
  TAMANO_PAGINA_POR_DEFECTO,
  construirConsultaFilas,
  escaparIdMysql,
  escaparIdPg,
  normalizarPagina,
} from '../src/bd/explorador';

const COLS = ['id', 'nombre', 'correo', 'creado'];

describe('escape de identificadores', () => {
  it('PostgreSQL: comillas dobles, duplicando las de dentro', () => {
    expect(escaparIdPg('tabla')).toBe('"tabla"');
    expect(escaparIdPg('rara"; DROP')).toBe('"rara""; DROP"');
  });
  it('MySQL: acentos graves, duplicando los de dentro', () => {
    expect(escaparIdMysql('tabla')).toBe('`tabla`');
    expect(escaparIdMysql('ra`ra')).toBe('`ra``ra`');
  });
});

describe('normalizarPagina', () => {
  it('por omisión usa el tamaño por defecto y página 0', () => {
    expect(normalizarPagina()).toEqual({ pagina: 0, tamano: TAMANO_PAGINA_POR_DEFECTO });
  });
  it('recorta el tamaño al máximo', () => {
    expect(normalizarPagina(2, 10_000)).toEqual({ pagina: 2, tamano: MAX_TAMANO_PAGINA });
  });
  it('rechaza valores raros (NaN, negativos) y los normaliza', () => {
    expect(normalizarPagina(-5, -1)).toEqual({ pagina: 0, tamano: TAMANO_PAGINA_POR_DEFECTO });
    expect(normalizarPagina(Number.NaN, Number.NaN)).toEqual({
      pagina: 0,
      tamano: TAMANO_PAGINA_POR_DEFECTO,
    });
  });
});

describe('construirConsultaFilas', () => {
  it('PostgreSQL: escapa esquema y tabla y pide una fila de más', () => {
    const { sql, params } = construirConsultaFilas('postgresql', COLS, {
      tabla: 'clientes',
      esquema: 'public',
      tamano: 20,
    });
    expect(sql).toBe('SELECT * FROM "public"."clientes" LIMIT 21 OFFSET 0');
    expect(params).toEqual([]);
  });

  it('MySQL: sin esquema, con acentos graves', () => {
    const { sql } = construirConsultaFilas('mysql', COLS, { tabla: 'clientes', tamano: 50 });
    expect(sql).toBe('SELECT * FROM `clientes` LIMIT 51 OFFSET 0');
  });

  it('parametriza los valores de los filtros (PostgreSQL $n)', () => {
    const { sql, params } = construirConsultaFilas('postgresql', COLS, {
      tabla: 'clientes',
      filtros: [
        { columna: 'nombre', operador: 'contiene', valor: 'ana' },
        { columna: 'id', operador: '=', valor: '7' },
        { columna: 'correo', operador: 'vacio' },
      ],
      orden: [{ columna: 'creado', desc: true }],
      tamano: 10,
    });
    expect(sql).toBe(
      'SELECT * FROM "public"."clientes" WHERE "nombre" LIKE $1 AND "id" = $2 AND "correo" IS NULL ORDER BY "creado" DESC LIMIT 11 OFFSET 0',
    );
    expect(params).toEqual(['%ana%', '7']);
  });

  it('MySQL usa ? como marcador', () => {
    const { sql, params } = construirConsultaFilas('mysql', COLS, {
      tabla: 'clientes',
      filtros: [{ columna: 'nombre', operador: '=', valor: 'ana' }],
      tamano: 10,
    });
    expect(sql).toBe('SELECT * FROM `clientes` WHERE `nombre` = ? LIMIT 11 OFFSET 0');
    expect(params).toEqual(['ana']);
  });

  it('calcula el OFFSET por la página', () => {
    const { sql } = construirConsultaFilas('mysql', COLS, { tabla: 't', pagina: 3, tamano: 25 });
    expect(sql).toBe('SELECT * FROM `t` LIMIT 26 OFFSET 75');
  });

  it('rechaza una columna de filtro que no existe en la tabla', () => {
    expect(() =>
      construirConsultaFilas('postgresql', COLS, {
        tabla: 'clientes',
        filtros: [{ columna: 'contrasena', operador: '=', valor: 'x' }],
      }),
    ).toThrow(/no existe/);
  });

  it('rechaza una columna de orden que no existe', () => {
    expect(() =>
      construirConsultaFilas('mysql', COLS, { tabla: 'clientes', orden: [{ columna: 'otra' }] }),
    ).toThrow(/no existe/);
  });

  it('no deja inyectar por el nombre de la tabla: lo escapa', () => {
    const { sql, params } = construirConsultaFilas('postgresql', COLS, {
      tabla: 'x"; DROP TABLE y; --',
      tamano: 5,
    });
    expect(sql).toBe('SELECT * FROM "public"."x""; DROP TABLE y; --" LIMIT 6 OFFSET 0');
    expect(params).toEqual([]);
  });
});
