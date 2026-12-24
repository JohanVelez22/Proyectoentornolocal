import { describe, it, expect } from 'vitest';
import {
  esConsultaLecturaMysql,
  esConsultaLecturaPg,
  dividirSentencias,
} from '../src/bd/sqlPermitido';

/**
 * Lista blanca del modo lectura del explorador en MySQL/MariaDB (QA 1.0.1). En esos motores el DDL
 * hace un COMMIT implícito que cierra `START TRANSACTION READ ONLY`, así que la transacción de solo
 * lectura NO basta: hay que rechazar antes de enviar todo lo que no sea una lectura declarada.
 */
describe('esConsultaLecturaMysql: lista blanca del modo lectura (MySQL/MariaDB)', () => {
  const lecturas = [
    'SELECT 1',
    'select * from t',
    '   SELECT 1',
    'WITH x AS (SELECT 1) SELECT * FROM x',
    'with recursive r as (select 1) select * from r',
    'SHOW TABLES',
    'SHOW FULL COLUMNS FROM t',
    'DESC t',
    'DESCRIBE t',
    'EXPLAIN SELECT 1',
    'EXPLAIN ANALYZE SELECT 1',
    'TABLE t',
    'VALUES ROW(1, 2)',
    '(SELECT 1) UNION (SELECT 2)',
  ];
  for (const s of lecturas) {
    it(`acepta: ${s}`, () => {
      expect(esConsultaLecturaMysql(s)).toBe(true);
    });
  }

  const noLecturas = [
    'DROP TABLE t',
    'TRUNCATE t',
    'TRUNCATE TABLE t',
    'CREATE TABLE z(i int)',
    'RENAME TABLE t TO u',
    'GRANT ALL ON *.* TO x',
    'INSERT INTO t VALUES (1)',
    'UPDATE t SET a = 1',
    'DELETE FROM t',
    'REPLACE INTO t VALUES (1)',
    'SET GLOBAL max_connections = 1',
    'SET autocommit = 1',
    'CALL p()',
    'LOCK TABLES t READ',
    'LOAD DATA INFILE "x" INTO TABLE t',
    'ALTER TABLE t ADD COLUMN c int',
    'FLUSH TABLES',
    'USE otra',
    '/*!40000 DROP TABLE t */',
    'selectx 1',
    '',
    // Empiezan por lectura pero son peligrosas (QA 1.0.1): escriben ficheros, leen del disco o
    // bloquean por tiempo. El explorador conecta con un usuario con permisos: hay que rechazarlas.
    "SELECT * FROM t INTO OUTFILE '/tmp/x'",
    "SELECT * INTO DUMPFILE '/tmp/x' FROM t",
    "SELECT LOAD_FILE('/etc/passwd')",
    'SELECT SLEEP(5)',
    "SELECT BENCHMARK(1000000, MD5('a'))",
    'SELECT * FROM t WHERE a = 1 OR SLEEP(5)',
    "SELECT GET_LOCK('x', 10)",
    "SELECT RELEASE_LOCK('x')",
    'SELECT RELEASE_ALL_LOCKS()',
  ];
  for (const s of noLecturas) {
    it(`rechaza: ${s || '(vacío)'}`, () => {
      expect(esConsultaLecturaMysql(s)).toBe(false);
    });
  }

  const lecturasConLiteral = [
    "SELECT 'into outfile' AS nota",
    "SELECT nombre FROM t WHERE nombre = 'sleep(5)'",
    "SELECT * FROM t WHERE texto = 'load_file(x)'",
    "SELECT * FROM t WHERE texto = 'get_lock(x)'",
  ];
  for (const s of lecturasConLiteral) {
    it(`acepta (la palabra peligrosa va dentro de un texto): ${s}`, () => {
      expect(esConsultaLecturaMysql(s)).toBe(true);
    });
  }

  it('se evalúa sobre la sentencia sin comentarios (como dividirSentencias)', () => {
    const [sent] = dividirSentencias('/* un comentario */ TRUNCATE t', 'mysql').filter(
      (s) => s.trim() !== '',
    );
    expect(sent).toBeDefined();
    expect(esConsultaLecturaMysql(sent!)).toBe(false);
  });
});

/**
 * Lista del modo lectura del explorador en PostgreSQL (QA 1.0.1). Aquí el DDL/DML sí es
 * transaccional y la transacción READ ONLY lo deshace, pero el explorador conecta como superusuario,
 * así que hay funciones que leen ficheros del servidor (pg_read_file…), cuelgan (pg_sleep) o tienen
 * efectos fuera de la transacción (pg_terminate_backend, set_config, pg_reload_conf…). Se rechazan
 * antes de enviar, con una lista específica sobre el código con cadenas y comentarios enmascarados.
 */
describe('esConsultaLecturaPg: lista del modo lectura (PostgreSQL)', () => {
  const lecturas = [
    'SELECT 1',
    'select * from t',
    '   SELECT 1',
    'WITH x AS (SELECT 1) SELECT * FROM x',
    'TABLE t',
    'VALUES (1), (2)',
    'SHOW statement_timeout',
    'EXPLAIN SELECT 1',
    '(SELECT 1) UNION (SELECT 2)',
    'SELECT * FROM programas',
    'SELECT dblink_id FROM t',
    "SELECT current_setting('search_path')",
    "SELECT 'query_to_xml' AS n",
  ];
  for (const s of lecturas) {
    it(`acepta: ${s}`, () => {
      expect(esConsultaLecturaPg(s)).toBe(true);
    });
  }

  const literales = [
    "SELECT 'pg_read_file' AS nota",
    "SELECT nombre FROM t WHERE nombre = 'pg_sleep(5)'",
    "SELECT c FROM t WHERE c = 'copy x from program ''cmd'''",
    "SELECT $$pg_read_file('x')$$ AS s",
  ];
  for (const s of literales) {
    it(`acepta (la palabra peligrosa va dentro de un texto o dollar-quote): ${s}`, () => {
      expect(esConsultaLecturaPg(s)).toBe(true);
    });
  }

  const rechazos = [
    '',
    'DROP TABLE t',
    'INSERT INTO t VALUES (1)',
    'UPDATE t SET a = 1',
    'DELETE FROM t',
    'CREATE TABLE z (i int)',
    'GRANT SELECT ON t TO u',
    'SET statement_timeout = 0',
    "COPY t FROM PROGRAM 'curl evil'",
    "COPY t TO PROGRAM 'cat > x'",
    "SELECT pg_read_file('/etc/passwd')",
    "SELECT pg_read_binary_file('/etc/passwd')",
    "SELECT pg_ls_dir('/')",
    "SELECT pg_stat_file('/etc/passwd')",
    "SELECT lo_import('/etc/passwd')",
    "SELECT lo_export(1, '/tmp/x')",
    "SELECT * FROM dblink('h', 'SELECT 1') AS t(a int)",
    "SELECT dblink_exec('h', 'DROP TABLE t')",
    'SELECT pg_terminate_backend(123)',
    'SELECT pg_cancel_backend(123)',
    'SELECT pg_reload_conf()',
    "SELECT set_config('x', 'y', false)",
    'SELECT pg_sleep(5)',
    "SELECT pg_sleep_for('5 seconds')",
    'SELECT 1 FROM t WHERE x OR pg_sleep(5) IS NULL',
    'SELECT "pg_sleep"(5)',
    // Casos reportados por QA (1.0.1):
    'SELECT U&"pg\\0072ead_file"(\'/etc/passwd\')',
    "SELECT query_to_xml('select pg_read_file(''/etc/passwd'')', true, true, '')",
    "SELECT * FROM ts_stat('select pg_read_file(''/etc/passwd'')')",
    'SELECT pg_ls_logdir()',
    'SELECT pg_ls_waldir()',
    'SELECT pg_ls_tmpdir()',
    'SELECT pg_ls_archive_statusdir()',
    // Resto de la lista ampliada:
    'SELECT pg_current_logfile()',
    "SELECT pg_file_read('x', 0, 10)",
    'SELECT lo_get(1)',
    "SELECT lo_put(1, 0, 'x')",
    "SELECT lo_from_bytea(0, 'x')",
    "SELECT table_to_xml('t', true, true, '')",
    "SELECT database_to_xml(true, true, '')",
    "SELECT schema_to_xml('public', true, true, '')",
    "SELECT query_to_xmlschema('select 1', true, true, '')",
    "SELECT U&'\\0070'",
  ];
  for (const s of rechazos) {
    it(`rechaza: ${JSON.stringify(s)}`, () => {
      expect(esConsultaLecturaPg(s)).toBe(false);
    });
  }
});
