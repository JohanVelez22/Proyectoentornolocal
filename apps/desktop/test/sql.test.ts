import { describe, expect, it } from 'vitest';
import {
  acotarFilas,
  COLUMNAS_EJEMPLO,
  datosDePrueba,
  filasDePrueba,
  formatearSql,
  huellaSql,
  MAX_FILAS_PRUEBA,
  MAX_LARGO_SQL,
  TIPOS_DATO,
  type ColumnaPrueba,
} from '../src/renderer/utilidades/sql';

const formato = (sql: string, o = {}): string => {
  const r = formatearSql(sql, o);
  if (!r.ok) throw new Error(`no se pudo dar formato: ${r.motivo}`);
  return r.sql;
};

describe('SQL: dar formato', () => {
  it('una consulta corriente: cláusulas en su línea, columnas una por línea, AND debajo', () => {
    expect(
      formato(
        "select u.id, count(*) as n from users u left join orders o on o.user_id=u.id where u.activo = 1 and (u.edad between 18 and 30 or u.rol in ('a','b')) group by u.id having count(*)>2 order by n desc, u.id limit 10;",
      ),
    ).toBe(
      [
        'SELECT',
        '  u.id,',
        '  count(*) AS n',
        'FROM users u',
        'LEFT JOIN orders o ON o.user_id = u.id',
        'WHERE u.activo = 1',
        "  AND (u.edad BETWEEN 18 AND 30 OR u.rol IN ('a', 'b'))",
        'GROUP BY',
        '  u.id',
        'HAVING count(*) > 2',
        'ORDER BY',
        '  n DESC,',
        '  u.id',
        'LIMIT 10;',
      ].join('\n'),
    );
  });

  it('INSERT, UPDATE y DELETE con subconsulta, separadas por una línea en blanco', () => {
    const r = formatearSql(
      "insert into t (a,b) values (1,'x''y'),(2,-3.5); update t set a=1,b=b+1 where id=2; delete from t where id in (select id from v where x is not null)",
    );
    expect(r).toMatchObject({ ok: true, sentencias: 3 });
    expect(r.ok && r.sql).toBe(
      [
        'INSERT INTO t (a, b)',
        'VALUES',
        "  (1, 'x''y'),",
        '  (2, -3.5);',
        '',
        'UPDATE t',
        'SET',
        '  a = 1,',
        '  b = b + 1',
        'WHERE id = 2;',
        '',
        'DELETE FROM t',
        'WHERE id IN (',
        '  SELECT',
        '    id',
        '  FROM v',
        '  WHERE x IS NOT NULL',
        ')',
      ].join('\n'),
    );
  });

  it('CREATE TABLE: una columna por línea y los tipos con paréntesis sin partir', () => {
    expect(
      formato(
        'create table if not exists clientes (id int not null primary key, nombre varchar(120) not null, precio decimal(10,2) default 0.00);',
      ),
    ).toBe(
      [
        'CREATE TABLE IF NOT EXISTS clientes (',
        '  id int NOT NULL PRIMARY KEY,',
        '  nombre varchar(120) NOT NULL,',
        '  precio decimal(10, 2) DEFAULT 0.00',
        ');',
      ].join('\n'),
    );
  });

  it('respeta textos, nombres entre comillas, comentarios, parámetros y lo que queda sin cerrar', () => {
    const sql =
      "-- nota inicial\nwith c as (select 1 as x /* dentro */) select x::text, t.`order`, :param, $1, @v from c -- fin\nwhere a = 'and  or  SELECT' and b = 'sin cerrar";
    const salida = formato(sql);
    expect(salida.split('\n')[0]).toBe('-- nota inicial');
    expect(salida).toContain('/* dentro */');
    expect(salida).toContain('x::text');
    // Tras un punto es un nombre, no la palabra reservada.
    expect(salida).toContain('t.`order`');
    expect(salida).toContain(':param,');
    expect(salida).toContain('FROM c -- fin\n');
    expect(salida).toContain("'and  or  SELECT'");
    expect(salida.endsWith("'sin cerrar")).toBe(true);
  });

  it('CASE, funciones, concatenar, índices y números negativos quedan en su sitio', () => {
    expect(
      formato(
        "select case when a>1 then 'x' else 'y' end, coalesce(a,b), a||b, arr[1], a-1 from t where a=-1 and b<>+2",
      ),
    ).toBe(
      [
        'SELECT',
        "  CASE WHEN a > 1 THEN 'x' ELSE 'y' END,",
        '  coalesce(a, b),',
        '  a || b,',
        '  arr[1],',
        '  a - 1',
        'FROM t',
        'WHERE a = -1',
        '  AND b <> +2',
      ].join('\n'),
    );
  });

  it('opciones: sin tocar las mayúsculas y con sangría de 4', () => {
    expect(formato('Select a, b From t', { mayusculas: false, sangria: 4 })).toBe(
      'Select\n    a,\n    b\nFrom t',
    );
  });

  it('nunca quita, añade ni reordena nada: solo cambian los espacios y las mayúsculas', () => {
    const casos = [
      "select * from a where x = 'it''s' and y between 1 and 2 or z in (select 1 union all select 2)",
      'SELECT a.b, c FROM d JOIN e USING (f) CROSS JOIN g NATURAL JOIN h FULL OUTER JOIN i ON 1=1',
      'insert into t set a = 1 on duplicate key update a = a + 1;',
      "select a from t where b = ? and c = :c and d->>'k' = $2 fetch first 5 rows with ties",
      '((( select )))) ,,, ;; from where and or between',
      'select \'a\\\'b\', "c""d", `e``f`, 1e10, .5, 0x1F, a.*, -- cola',
      'create index i on t (a, b); alter table t add column c int default (1 + 2);',
      'select\u00a0á, ñandú from "tabla rara" where x = \'🙂\' # comentario',
    ];
    for (const sql of casos) {
      const salida = formato(sql);
      expect(huellaSql(salida), sql).toBe(huellaSql(sql));
      // Dar formato a lo ya formateado no lo cambia.
      expect(formato(salida), sql).toBe(salida);
    }
  });

  it('vacío, solo espacios y demasiado largo se dicen; un comentario solo no cuenta como sentencia', () => {
    expect(formatearSql('')).toEqual({ ok: false, motivo: 'vacio' });
    expect(formatearSql('  \n\t ')).toEqual({ ok: false, motivo: 'vacio' });
    expect(formatearSql('a'.repeat(MAX_LARGO_SQL + 1))).toEqual({ ok: false, motivo: 'largo' });
    expect(formatearSql('-- solo una nota')).toEqual({
      ok: true,
      sql: '-- solo una nota',
      sentencias: 0,
    });
  });
});

describe('SQL: datos de prueba inventados', () => {
  const columnas = [...COLUMNAS_EJEMPLO];

  it('la cantidad tiene tope: de 1 a 1000', () => {
    expect(MAX_FILAS_PRUEBA).toBe(1000);
    expect(acotarFilas(0)).toBe(1);
    expect(acotarFilas(-5)).toBe(1);
    expect(acotarFilas(2.9)).toBe(2);
    expect(acotarFilas(1_000_000)).toBe(1000);
    expect(acotarFilas(Number.NaN)).toBe(1);
    expect(acotarFilas('50')).toBe(1);
    const r = filasDePrueba(columnas, 999_999);
    expect(r.ok && r.filas.length).toBe(1000);
  });

  it('con la misma semilla salen los mismos datos, y con otra, otros', () => {
    const a = datosDePrueba({ columnas, cantidad: 20, formato: 'json', semilla: 7 });
    const b = datosDePrueba({ columnas, cantidad: 20, formato: 'json', semilla: 7 });
    const c = datosDePrueba({ columnas, cantidad: 20, formato: 'json', semilla: 8 });
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('cada tipo tiene su forma, y todo es de mentira: example.com y teléfonos 555-01xx', () => {
    const todas: ColumnaPrueba[] = TIPOS_DATO.map((tipo) => ({ nombre: `c_${tipo}`, tipo }));
    const r = filasDePrueba(todas, 200, 3);
    if (!r.ok) throw new Error(r.motivo);
    const de = (tipo: string) => r.filas.map((f) => f[TIPOS_DATO.indexOf(tipo as never)]);
    expect(de('id')).toEqual(Array.from({ length: 200 }, (_, i) => i + 1));
    for (const v of de('correo')) expect(v).toMatch(/^[a-z]+\.[a-z]+\d+@example\.com$/);
    expect(new Set(de('correo')).size).toBe(200);
    for (const v of de('telefono')) expect(v).toMatch(/^555-01\d\d$/);
    for (const v of de('entero')) expect(Number.isInteger(v) && (v as number) >= 1).toBe(true);
    for (const v of de('decimal')) expect(String(v)).toMatch(/^\d+(\.\d{1,2})?$/);
    for (const v of de('booleano')) expect(typeof v).toBe('boolean');
    expect(new Set(de('booleano')).size).toBe(2);
    for (const v of de('fecha')) expect(Number.isNaN(Date.parse(`${v}T00:00:00Z`))).toBe(false);
    for (const v of de('fechaHora')) expect(v).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
    for (const v of de('uuid'))
      expect(v).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    for (const v of de('frase')) expect(v).toMatch(/^[a-z]+ [a-z]+ [a-z]+$/);
  });

  it('JSON: una lista de objetos con las columnas en su orden', () => {
    const r = datosDePrueba({ columnas, cantidad: 3, formato: 'json' });
    if (!r.ok) throw new Error(r.motivo);
    const datos = JSON.parse(r.texto) as Record<string, unknown>[];
    expect(datos).toHaveLength(3);
    expect(Object.keys(datos[0]!)).toEqual(columnas.map((c) => c.nombre));
    expect(datos.map((d) => d['id'])).toEqual([1, 2, 3]);
    expect(typeof datos[0]!['activo']).toBe('boolean');
  });

  it('CSV: cabecera y una línea por fila', () => {
    const r = datosDePrueba({ columnas, cantidad: 5, formato: 'csv' });
    if (!r.ok) throw new Error(r.motivo);
    const lineas = r.texto.split('\n');
    expect(lineas).toHaveLength(6);
    expect(lineas[0]).toBe('id,nombre,apellido,correo,ciudad,activo,creado_en');
    expect(lineas[1]!.split(',')).toHaveLength(7);
    expect(r.filas).toBe(5);
  });

  it('INSERT: sentencias que el propio formateador entiende, en tandas de 100', () => {
    const r = datosDePrueba({ columnas, cantidad: 250, formato: 'insert', tabla: 'clientes' });
    if (!r.ok) throw new Error(r.motivo);
    expect(
      r.texto.match(
        /INSERT INTO clientes \(id, nombre, apellido, correo, ciudad, activo, creado_en\) VALUES/g,
      ),
    ).toHaveLength(3);
    expect(r.texto).toMatch(
      /\n {2}\(1, '[A-Za-z]+', '[A-Za-z]+', '[^']+@example\.com', '[A-Za-z]+', (TRUE|FALSE), '[^']+'\),\n/,
    );
    expect(r.texto.trimEnd().endsWith(');')).toBe(true);
    expect(formatearSql(r.texto)).toMatchObject({ ok: true, sentencias: 3 });
  });

  it('nombres que no sirven se dicen: columna, repetida, tabla y sin columnas', () => {
    const una = (nombre: string): ColumnaPrueba[] => [{ nombre, tipo: 'entero' }];
    for (const malo of ['', 'con espacio', '1a', 'a-b', "a'); drop table x; --", 'a'.repeat(64)]) {
      expect(filasDePrueba(una(malo), 1), malo).toMatchObject({ ok: false, motivo: 'nombre' });
    }
    expect(filasDePrueba([...una('Id'), ...una('id')], 1)).toEqual({
      ok: false,
      motivo: 'repetido',
      nombre: 'id',
    });
    expect(filasDePrueba([], 5)).toEqual({ ok: false, motivo: 'sinColumnas' });
    for (const tabla of ['', 'mi tabla', 't; drop table x', undefined]) {
      expect(
        datosDePrueba({
          columnas,
          cantidad: 1,
          formato: 'insert',
          ...(tabla === undefined ? {} : { tabla }),
        }),
      ).toEqual({ ok: false, motivo: 'tabla' });
    }
    // La tabla solo importa para INSERT.
    expect(datosDePrueba({ columnas, cantidad: 1, formato: 'csv' }).ok).toBe(true);
    // Un nombre como los de Object no rompe nada.
    const raro = datosDePrueba({
      columnas: una('__proto__'),
      cantidad: 1,
      formato: 'json',
      semilla: 1,
    });
    expect(raro.ok && raro.texto).toContain('"__proto__"');
  });

  it('como mucho 20 columnas', () => {
    const muchas: ColumnaPrueba[] = Array.from({ length: 30 }, (_, i) => ({
      nombre: `c${i}`,
      tipo: 'entero',
    }));
    const r = filasDePrueba(muchas, 1);
    expect(r.ok && r.columnas.length).toBe(20);
  });
});
