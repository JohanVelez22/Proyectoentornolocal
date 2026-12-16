import { describe, expect, it } from 'vitest';
import { leerEsquemaMysql, leerEsquemaPostgres, type Consultar } from '../src/bd/esquema';

/**
 * F5 (diagrama de la base): la capa del esquema solo emite consultas de catálogo. Nunca DDL ni
 * DML, nunca una tabla de usuario: cada texto SQL es un SELECT sobre information_schema (MySQL y
 * MariaDB) o pg_catalog (PostgreSQL).
 */
function espia(): { consultar: Consultar; sqls: string[] } {
  const sqls: string[] = [];
  const consultar: Consultar = async (sql) => {
    sqls.push(sql);
    return [];
  };
  return { consultar, sqls };
}

const PROHIBIDAS =
  /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|REPLACE|GRANT|REVOKE|CALL|EXEC|COPY|LOCK)\b/i;

describe('el esquema solo consulta el catálogo', () => {
  it('MySQL y MariaDB: SELECT sobre information_schema, sin DDL ni DML', async () => {
    const { consultar, sqls } = espia();
    await leerEsquemaMysql(consultar, 'mysql', 'tienda');
    expect(sqls.length).toBeGreaterThan(0);
    for (const sql of sqls) {
      expect(sql.trimStart().startsWith('SELECT'), sql).toBe(true);
      expect(PROHIBIDAS.test(sql), sql).toBe(false);
      expect(sql, sql).toMatch(/information_schema\./);
      expect(sql, sql).not.toContain(';');
      expect(sql, sql).not.toContain('tienda');
    }
  });

  it('PostgreSQL: SELECT sobre pg_catalog calificado, sin DDL ni DML', async () => {
    const { consultar, sqls } = espia();
    await leerEsquemaPostgres(consultar, 'app');
    expect(sqls.length).toBeGreaterThan(0);
    for (const sql of sqls) {
      expect(sql.trimStart().startsWith('SELECT'), sql).toBe(true);
      expect(PROHIBIDAS.test(sql), sql).toBe(false);
      expect(sql, sql).toMatch(/pg_catalog\./);
      expect(sql, sql).not.toContain(';');
    }
  });
});
