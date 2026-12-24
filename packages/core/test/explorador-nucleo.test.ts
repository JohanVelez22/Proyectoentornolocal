import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BasesDeDatos, type DepsBasesDeDatos } from '../src/bd/basesDeDatos';
import type { ConexionBajaPg, FabricaConexionPg } from '../src/bd/clientePostgres';
import type { ConexionBaja, FabricaConexion } from '../src/bd/clienteMysql';
import { Rutas } from '../src/rutas';
import { ErrorWolf } from '../src/errores';

/** Fabrica de PostgreSQL falsa: anota cada SQL y responde según lo que se le programe. */
function fabricaPgFalsa(respuestas: {
  columnas?: string[];
  filas?: Record<string, unknown>[];
  rowCount?: number;
}): { fabrica: FabricaConexionPg; sqls: string[]; extendidas: string[] } {
  const sqls: string[] = [];
  // Textos que se pidieron con el protocolo extendido (queryMode: 'extended'): fuerzan una sola
  // sentencia y no dejan encadenar varias (fuga de solo lectura, 1.0.1).
  const extendidas: string[] = [];
  const query: ConexionBajaPg['query'] = async (sql) => {
    const texto = typeof sql === 'string' ? sql : sql.text;
    if (typeof sql !== 'string' && sql.queryMode === 'extended') extendidas.push(texto);
    sqls.push(texto);
    if (/information_schema\.columns/i.test(texto)) {
      return { rows: (respuestas.columnas ?? ['id', 'nombre']).map((n) => ({ nombre: n })) };
    }
    if (/^\s*(set|begin|start|rollback|commit|use)/i.test(texto)) return { rows: [] };
    return {
      rows: respuestas.filas ?? [],
      rowCount: respuestas.rowCount ?? respuestas.filas?.length ?? 0,
      fields: (respuestas.columnas ?? ['id', 'nombre']).map((name) => ({ name })),
    };
  };
  return { fabrica: async () => ({ query, end: async () => undefined }), sqls, extendidas };
}

/** Fabrica de MySQL falsa (devuelve tuplas [filas|cabecera, campos]). */
function fabricaMysqlFalsa(respuestas: {
  columnas?: string[];
  filas?: Record<string, unknown>[];
  affectedRows?: number;
}): { fabrica: FabricaConexion; sqls: string[] } {
  const sqls: string[] = [];
  const query: ConexionBaja['query'] = async (sql) => {
    sqls.push(sql);
    if (/information_schema\.columns/i.test(sql)) {
      return [(respuestas.columnas ?? ['id', 'nombre']).map((n) => ({ nombre: n })), []];
    }
    if (/^\s*(set|begin|start|rollback|commit|use)/i.test(sql)) return [[], []];
    if (respuestas.affectedRows !== undefined) {
      return [{ affectedRows: respuestas.affectedRows }, undefined];
    }
    return [
      respuestas.filas ?? [],
      (respuestas.columnas ?? ['id', 'nombre']).map((name) => ({ name })),
    ];
  };
  return { fabrica: async () => ({ query, end: async () => undefined }), sqls };
}

function deps(
  fabricas: DepsBasesDeDatos['fabricas'],
  confirmar?: DepsBasesDeDatos['confirmarEscritura'],
): DepsBasesDeDatos {
  const secretos = new Map<string, string>();
  return {
    servicios: { estados: async () => [] },
    credenciales: { leer: async () => ({ usuario: 'u', clave: 'x' }) },
    secretosLector: {
      leer: async (c: string) => secretos.get(c) ?? null,
      guardar: async (c: string, v: string) => void secretos.set(c, v),
    },
    rutas: new Rutas('C:/tmp/pel-test'),
    exec: async () => ({ codigo: 0, stdout: '', stderr: '' }),
    fabricas,
    confirmarEscritura: confirmar,
  };
}

function prepararConexion(bd: BasesDeDatos, motor: 'postgresql' | 'mysql'): void {
  vi.spyOn(bd, 'listar').mockResolvedValue([{ nombre: 'demo', tamanoBytes: 0 }] as never);
  vi.spyOn(
    bd as unknown as { conexion: (o: unknown) => Promise<unknown> },
    'conexion',
  ).mockResolvedValue({
    host: '127.0.0.1',
    puerto: motor === 'postgresql' ? 5432 : 3306,
    usuario: motor === 'postgresql' ? 'postgres' : 'root',
    clave: 'x',
  });
}

describe('explorador: filas (PostgreSQL)', () => {
  let bd: BasesDeDatos;
  let sqls: string[];
  beforeEach(() => {
    const f = fabricaPgFalsa({ columnas: ['id', 'nombre'], filas: [{ id: 1, nombre: 'ana' }] });
    sqls = f.sqls;
    bd = new BasesDeDatos(deps({ postgres: f.fabrica }));
    prepararConexion(bd, 'postgresql');
  });

  it('abre una transacción de SOLO LECTURA y la deshace al final', async () => {
    await bd.exploradorFilas('postgresql', 'demo', { tabla: 'clientes', tamano: 20 });
    expect(sqls.some((s) => /BEGIN TRANSACTION READ ONLY/i.test(s))).toBe(true);
    expect(sqls.some((s) => /ROLLBACK/i.test(s))).toBe(true);
    expect(sqls.some((s) => /SELECT \* FROM "public"\."clientes"/i.test(s))).toBe(true);
  });

  it('valida las columnas de un filtro contra el esquema de la tabla', async () => {
    await expect(
      bd.exploradorFilas('postgresql', 'demo', {
        tabla: 'clientes',
        filtros: [{ columna: 'inexistente', operador: '=', valor: 'x' }],
      }),
    ).rejects.toMatchObject({ codigo: 'bd.explorador_filtro_no_valido' });
  });
});

describe('explorador: escritura (PostgreSQL, transaccional)', () => {
  it('sin confirmar deshace (ROLLBACK) y no aplica', async () => {
    const f = fabricaPgFalsa({ rowCount: 3 });
    const bd = new BasesDeDatos(deps({ postgres: f.fabrica }, async () => false));
    prepararConexion(bd, 'postgresql');
    const r = await bd.exploradorEscritura('postgresql', 'demo', 'DELETE FROM clientes');
    expect(r.aplicado).toBe(false);
    expect(r.filasAfectadas).toBe(3);
    expect(f.sqls.some((s) => /ROLLBACK/i.test(s))).toBe(true);
    expect(f.sqls.some((s) => /COMMIT/i.test(s))).toBe(false);
  });

  it('al confirmar aplica (COMMIT) y pasa cuántas filas tocaría', async () => {
    const f = fabricaPgFalsa({ rowCount: 5 });
    const vistas: number[] = [];
    const bd = new BasesDeDatos(
      deps({ postgres: f.fabrica }, async ({ filas }) => {
        vistas.push(filas);
        return true;
      }),
    );
    prepararConexion(bd, 'postgresql');
    const r = await bd.exploradorEscritura('postgresql', 'demo', 'UPDATE clientes SET a = 1');
    expect(r.aplicado).toBe(true);
    expect(vistas).toEqual([5]);
    expect(f.sqls.some((s) => /COMMIT/i.test(s))).toBe(true);
  });

  it('sin confirmarEscritura en las dependencias, nunca aplica', async () => {
    const f = fabricaPgFalsa({ rowCount: 2 });
    const bd = new BasesDeDatos(deps({ postgres: f.fabrica }));
    prepararConexion(bd, 'postgresql');
    const r = await bd.exploradorEscritura('postgresql', 'demo', 'DELETE FROM clientes');
    expect(r.aplicado).toBe(false);
    expect(f.sqls.some((s) => /ROLLBACK/i.test(s))).toBe(true);
  });

  it('rechaza varias sentencias en una escritura', async () => {
    const f = fabricaPgFalsa({ rowCount: 0 });
    const bd = new BasesDeDatos(deps({ postgres: f.fabrica }, async () => true));
    prepararConexion(bd, 'postgresql');
    await expect(
      bd.exploradorEscritura('postgresql', 'demo', 'DELETE FROM a; DROP TABLE b'),
    ).rejects.toMatchObject({ codigo: 'bd.explorador_una_sentencia' });
  });
});

describe('explorador: MySQL', () => {
  it('filas abre START TRANSACTION READ ONLY y usa la base', async () => {
    const f = fabricaMysqlFalsa({ columnas: ['id'], filas: [{ id: 1 }] });
    const bd = new BasesDeDatos(deps({ mysql: f.fabrica }));
    prepararConexion(bd, 'mysql');
    await bd.exploradorFilas('mysql', 'demo', { tabla: 'clientes', tamano: 10 });
    expect(f.sqls.some((s) => /START TRANSACTION READ ONLY/i.test(s))).toBe(true);
    expect(f.sqls.some((s) => /USE `demo`/i.test(s))).toBe(true);
    expect(f.sqls.some((s) => /SELECT \* FROM `clientes`/i.test(s))).toBe(true);
  });

  it('el DDL se confirma ANTES (no es transaccional); si se rechaza, no ejecuta', async () => {
    const f = fabricaMysqlFalsa({ affectedRows: 0 });
    const bd = new BasesDeDatos(deps({ mysql: f.fabrica }, async () => false));
    prepararConexion(bd, 'mysql');
    const r = await bd.exploradorEscritura('mysql', 'demo', 'DROP TABLE clientes');
    expect(r.aplicado).toBe(false);
    expect(f.sqls.some((s) => /DROP TABLE/i.test(s))).toBe(false);
  });
});

describe('explorador: fuga de solo lectura (PostgreSQL)', () => {
  it('una consulta libre con varias sentencias se rechaza (no se encadena)', async () => {
    const f = fabricaPgFalsa({ filas: [{ id: 1 }] });
    const bd = new BasesDeDatos(deps({ postgres: f.fabrica }));
    prepararConexion(bd, 'postgresql');
    await expect(
      bd.exploradorConsulta('postgresql', 'demo', 'SELECT 1; DROP TABLE t'),
    ).rejects.toMatchObject({ codigo: 'bd.explorador_una_sentencia' });
    expect(f.sqls.some((s) => /DROP TABLE/i.test(s))).toBe(false);
  });

  it('una consulta libre se ejecuta con el protocolo extendido (una sola sentencia)', async () => {
    const f = fabricaPgFalsa({ filas: [{ id: 1 }] });
    const bd = new BasesDeDatos(deps({ postgres: f.fabrica }));
    prepararConexion(bd, 'postgresql');
    await bd.exploradorConsulta('postgresql', 'demo', 'SELECT * FROM clientes');
    expect(f.extendidas.some((s) => /SELECT \* FROM clientes/i.test(s))).toBe(true);
  });
});

describe('explorador: escritura que no es DML se confirma ANTES de ejecutar', () => {
  it('PostgreSQL: pg_terminate_backend se pregunta antes; si se rechaza, no se ejecuta', async () => {
    const f = fabricaPgFalsa({ rowCount: 0 });
    const bd = new BasesDeDatos(deps({ postgres: f.fabrica }, async () => false));
    prepararConexion(bd, 'postgresql');
    const r = await bd.exploradorEscritura(
      'postgresql',
      'demo',
      'SELECT pg_terminate_backend(123)',
    );
    expect(r.aplicado).toBe(false);
    expect(f.sqls.some((s) => /pg_terminate_backend/i.test(s))).toBe(false);
  });

  it('MySQL: un DROP escondido tras un comentario se pregunta antes; si se rechaza, no se ejecuta', async () => {
    const f = fabricaMysqlFalsa({ affectedRows: 0 });
    const bd = new BasesDeDatos(deps({ mysql: f.fabrica }, async () => false));
    prepararConexion(bd, 'mysql');
    const r = await bd.exploradorEscritura('mysql', 'demo', '/* c */ DROP TABLE t');
    expect(r.aplicado).toBe(false);
    expect(f.sqls.some((s) => /DROP TABLE/i.test(s))).toBe(false);
  });

  it('MySQL: GRANT no es DML, se pregunta antes; si se rechaza, no se ejecuta', async () => {
    const f = fabricaMysqlFalsa({ affectedRows: 0 });
    const bd = new BasesDeDatos(deps({ mysql: f.fabrica }, async () => false));
    prepararConexion(bd, 'mysql');
    const r = await bd.exploradorEscritura(
      'mysql',
      'demo',
      "GRANT ALL PRIVILEGES ON *.* TO 'x'@'localhost'",
    );
    expect(r.aplicado).toBe(false);
    expect(f.sqls.some((s) => /GRANT/i.test(s))).toBe(false);
  });
});

describe('explorador: la escritura en PostgreSQL usa el protocolo extendido', () => {
  it('el DML (vía BEGIN) se ejecuta con protocolo extendido (una sola sentencia)', async () => {
    const f = fabricaPgFalsa({ rowCount: 1 });
    const bd = new BasesDeDatos(deps({ postgres: f.fabrica }, async () => true));
    prepararConexion(bd, 'postgresql');
    await bd.exploradorEscritura('postgresql', 'demo', 'DELETE FROM clientes WHERE id = 1');
    expect(f.extendidas.some((s) => /DELETE FROM clientes/i.test(s))).toBe(true);
  });

  it('lo que se confirma antes también se ejecuta con protocolo extendido', async () => {
    const f = fabricaPgFalsa({ rowCount: 0 });
    const bd = new BasesDeDatos(deps({ postgres: f.fabrica }, async () => true));
    prepararConexion(bd, 'postgresql');
    await bd.exploradorEscritura('postgresql', 'demo', 'SELECT pg_terminate_backend(1)');
    expect(f.extendidas.some((s) => /pg_terminate_backend/i.test(s))).toBe(true);
  });
});

describe('explorador: motor no soportado', () => {
  it('MongoDB no tiene explorador', async () => {
    const bd = new BasesDeDatos(deps({}));
    await expect(bd.exploradorFilas('mongodb', 'demo', { tabla: 't' })).rejects.toBeInstanceOf(
      ErrorWolf,
    );
  });
});
