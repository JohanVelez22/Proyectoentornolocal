import { describe, it, expect } from 'vitest';
import { esConsultaLecturaMysql, dividirSentencias } from '../src/bd/sqlPermitido';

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
