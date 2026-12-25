import { describe, it, expect, vi } from 'vitest';
import { BasesDeDatos, type DepsBasesDeDatos } from '../src/bd/basesDeDatos';
import { ClienteMysql, type ConexionBaja, type FabricaConexion } from '../src/bd/clienteMysql';
import {
  ClientePostgres,
  type ConexionBajaPg,
  type FabricaConexionPg,
} from '../src/bd/clientePostgres';
import { USUARIO_LECTOR } from '../src/bd/usuarioProyecto';
import { Rutas } from '../src/rutas';

/**
 * Usuario dedicado de SOLO LECTURA del explorador (QA 1.0.1). Se comprueba el SQL que crea/repara el
 * usuario (MySQL y PostgreSQL 14+ y <14) y que el modo lectura conecta con ese usuario, nunca con el
 * administrador, guardando su clave en el almacén cifrado.
 */

function pgFalso(version = '170002') {
  const sqls: string[] = [];
  const params: unknown[][] = [];
  const usuarios: string[] = [];
  const query: ConexionBajaPg['query'] = async (sql, p?: unknown[]) => {
    const texto = typeof sql === 'string' ? sql : sql.text;
    sqls.push(texto);
    if (p) params.push(p);
    if (/server_version_num/i.test(texto)) return { rows: [{ n: version }] };
    if (/SELECT 1 AS n FROM pg_roles/i.test(texto)) return { rows: [] };
    if (texto.startsWith('SELECT format(')) {
      return { rows: [{ s: `CREATE ROLE ${String(p?.[0])} LOGIN PASSWORD '${String(p?.[1])}'` }] };
    }
    if (/pg_auth_members/i.test(texto)) return { rows: [] };
    if (/pg_namespace/i.test(texto)) return { rows: [{ n: 'public' }, { n: 'ventas' }] };
    if (/information_schema\.columns/i.test(texto)) return { rows: [{ nombre: 'id' }] };
    return { rows: [], rowCount: 0, fields: [{ name: 'id' }] };
  };
  const fabrica: FabricaConexionPg = async (c) => {
    usuarios.push(c.usuario);
    return { query, end: async () => undefined };
  };
  return { fabrica, sqls, params, usuarios };
}

function mysqlFalso() {
  const sqls: string[] = [];
  const params: unknown[][] = [];
  const usuarios: string[] = [];
  const query: ConexionBaja['query'] = async (sql, p?: unknown[]) => {
    sqls.push(sql);
    if (p) params.push(p);
    if (/information_schema\.columns/i.test(sql)) return [[{ nombre: 'id' }], []];
    return [[], []];
  };
  const fabrica: FabricaConexion = async (c) => {
    usuarios.push(c.usuario);
    return { query, end: async () => undefined };
  };
  return { fabrica, sqls, params, usuarios };
}

describe('ClienteMysql.asegurarUsuarioLector', () => {
  it('crea el usuario solo en localhost y 127.0.0.1 con SELECT y SHOW VIEW, y retira lo demás', async () => {
    const f = mysqlFalso();
    const c = new ClienteMysql(f.fabrica);
    await c.conectar({ host: '127.0.0.1', puerto: 3306, usuario: 'root', clave: 'x' });
    await c.asegurarUsuarioLector(USUARIO_LECTOR, 'secreta-24-bytes-larga');
    const texto = f.sqls.join('\n');
    expect(texto).toMatch(/CREATE USER IF NOT EXISTS \?@'localhost' IDENTIFIED BY \?/);
    expect(texto).toMatch(/CREATE USER IF NOT EXISTS \?@'127\.0\.0\.1' IDENTIFIED BY \?/);
    expect(texto).toMatch(/REVOKE ALL PRIVILEGES, GRANT OPTION FROM \?@'localhost'/);
    // Nunca con `ON *.*`: esa forma del REVOKE da error de sintaxis en MySQL/MariaDB.
    expect(texto).not.toMatch(/REVOKE ALL PRIVILEGES, GRANT OPTION ON/);
    expect(texto).toMatch(/GRANT SELECT, SHOW VIEW ON \*\.\* TO \?@'localhost'/);
    expect(texto).toMatch(/GRANT SELECT, SHOW VIEW ON \*\.\* TO \?@'127\.0\.0\.1'/);
    expect(texto).toMatch(/FLUSH PRIVILEGES/);
    // Nunca el comodín de host.
    expect(texto).not.toMatch(/@'%'/);
    // La clave viaja por placeholder, no concatenada en el SQL.
    expect(texto).not.toContain('secreta-24-bytes-larga');
    expect(f.params.some((p) => p.includes('secreta-24-bytes-larga'))).toBe(true);
  });
});

describe('ClientePostgres.asegurarRolLector', () => {
  it('PG14+: rol sin privilegios con IN ROLE pg_read_all_data y la clave hasheada', async () => {
    const f = pgFalso('170002');
    const c = new ClientePostgres(f.fabrica);
    await c.conectar({
      host: '127.0.0.1',
      puerto: 5432,
      usuario: 'postgres',
      clave: 'x',
      base: 'demo',
    });
    await c.asegurarRolLector(USUARIO_LECTOR, 'secreta-24-bytes-larga', 'demo');
    const texto = f.sqls.join('\n');
    expect(texto).toMatch(
      /format\('CREATE ROLE %I LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L'/,
    );
    expect(texto).toMatch(/GRANT CONNECT ON DATABASE "demo" TO "wolfcore_lector"/);
    expect(texto).toMatch(/GRANT pg_read_all_data TO "wolfcore_lector"/);
    // No concede permisos por esquema en PG14+ (lo hace pg_read_all_data).
    expect(texto).not.toMatch(/GRANT SELECT ON ALL TABLES/);
    // La clave no viaja en claro (se hashea con SCRAM antes).
    expect(f.params.some((p) => p.includes('secreta-24-bytes-larga'))).toBe(false);
  });

  it('PG<14: concede SELECT por esquema y por omisión, sin pg_read_all_data', async () => {
    const f = pgFalso('130005');
    const c = new ClientePostgres(f.fabrica);
    await c.conectar({
      host: '127.0.0.1',
      puerto: 5432,
      usuario: 'postgres',
      clave: 'x',
      base: 'demo',
    });
    await c.asegurarRolLector(USUARIO_LECTOR, 'clave', 'demo');
    const texto = f.sqls.join('\n');
    expect(texto).not.toMatch(/pg_read_all_data/);
    expect(texto).toMatch(/GRANT USAGE ON SCHEMA "public" TO "wolfcore_lector"/);
    expect(texto).toMatch(/GRANT SELECT ON ALL TABLES IN SCHEMA "ventas" TO "wolfcore_lector"/);
    expect(texto).toMatch(/ALTER DEFAULT PRIVILEGES IN SCHEMA "public" GRANT SELECT ON TABLES/);
  });
});

function deps(
  fabricas: DepsBasesDeDatos['fabricas'],
  conSecretos = true,
): {
  d: DepsBasesDeDatos;
  secretos: Map<string, string>;
} {
  const secretos = new Map<string, string>();
  const d: DepsBasesDeDatos = {
    servicios: { estados: async () => [] },
    credenciales: { leer: async () => ({ usuario: 'u', clave: 'x' }) },
    ...(conSecretos
      ? {
          secretosLector: {
            leer: async (c: string) => secretos.get(c) ?? null,
            guardar: async (c: string, v: string) => void secretos.set(c, v),
          },
        }
      : {}),
    rutas: new Rutas('C:/tmp/pel-test'),
    exec: async () => ({ codigo: 0, stdout: '', stderr: '' }),
    fabricas,
  };
  return { d, secretos };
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

describe('BasesDeDatos: el modo lectura usa el usuario de solo lectura', () => {
  it('PostgreSQL: aprovisiona y conecta la lectura como wolfcore_lector, guardando la clave', async () => {
    const f = pgFalso('170002');
    const { d, secretos } = deps({ postgres: f.fabrica });
    const bd = new BasesDeDatos(d);
    prepararConexion(bd, 'postgresql');
    await bd.exploradorConsulta('postgresql', 'demo', 'SELECT 1');
    // Conectó como admin (aprovisionar) y como el lector (la consulta).
    expect(f.usuarios).toContain('postgres');
    expect(f.usuarios).toContain(USUARIO_LECTOR);
    expect(f.usuarios[f.usuarios.length - 1]).toBe(USUARIO_LECTOR);
    // Guardó una clave para el lector.
    expect(secretos.get('lector:postgresql')).toBeTruthy();
  });

  it('MySQL: la lectura conecta como wolfcore_lector', async () => {
    const f = mysqlFalso();
    const { d } = deps({ mysql: f.fabrica });
    const bd = new BasesDeDatos(d);
    prepararConexion(bd, 'mysql');
    await bd.exploradorFilas('mysql', 'demo', { tabla: 'clientes', tamano: 5 });
    expect(f.usuarios).toContain('root');
    expect(f.usuarios[f.usuarios.length - 1]).toBe(USUARIO_LECTOR);
  });

  it('sin almacén de secretos, el modo lectura se rechaza (nunca cae al administrador)', async () => {
    const f = pgFalso('170002');
    const { d } = deps({ postgres: f.fabrica }, false);
    const bd = new BasesDeDatos(d);
    prepararConexion(bd, 'postgresql');
    await expect(bd.exploradorConsulta('postgresql', 'demo', 'SELECT 1')).rejects.toMatchObject({
      codigo: 'bd.lector_no_disponible',
    });
    expect(f.usuarios).not.toContain(USUARIO_LECTOR);
  });
});
