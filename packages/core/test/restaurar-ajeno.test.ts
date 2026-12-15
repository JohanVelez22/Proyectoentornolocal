import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { gzipSync } from 'node:zlib';
import { beforeEach, describe, expect, it } from 'vitest';
import { ClienteMysql } from '../src/bd/clienteMysql';
import {
  FiltroCambioDeBase,
  Respaldos,
  type DepsRespaldos,
  type OpcionesFiltro,
} from '../src/bd/respaldos';
import { nombreDuenoMysql } from '../src/bd/sqlPermitido';
import { ErrorWolf } from '../src/errores';
import { nombreEjecutable } from '../src/plataforma/sistema';
import type { Ejecutor, Lanzador } from '../src/plataforma/tipos';
import { Rutas } from '../src/rutas';
import type { EstadoServicio } from '../src/tipos';
import { carpetaTemporal } from './temporales';

/**
 * Restaurar un respaldo que eligió la persona (puede venir de un tercero): se revisa entero antes
 * de tocar nada y lo ejecuta una cuenta limitada a la base, nunca el administrador.
 */

const CLAVE_ADMIN = 'ClaveAdmin#1';
const CLAVE_TMP = 'ClaveTmp#2';
const USUARIO_TMP = 'wolf_tmp_0123456789abcdef';
const PGDMP = Buffer.concat([Buffer.from('PGDMP'), Buffer.from([1, 16, 0, 4, 8, 1, 1, 1])]);

async function filtrar(
  tipo: 'pg' | 'mysql',
  sql: string,
  opciones: OpcionesFiltro = { revisar: true },
  trozo = 0,
): Promise<{ salida: string; extensiones: string[] }> {
  const f = new FiltroCambioDeBase(tipo, () => undefined, opciones);
  const b = Buffer.from(sql, 'utf8');
  const partes: Buffer[] = [];
  if (trozo > 0) for (let i = 0; i < b.length; i += trozo) partes.push(b.subarray(i, i + trozo));
  else partes.push(b);
  const salida: Buffer[] = [];
  for await (const p of Readable.from(partes).pipe(f)) salida.push(p as Buffer);
  return { salida: Buffer.concat(salida).toString('utf8'), extensiones: f.extensiones() };
}

const rechaza = async (tipo: 'pg' | 'mysql', sql: string, trozo = 0): Promise<void> => {
  const e = await filtrar(tipo, sql, { revisar: true }, trozo).then(
    () => null,
    (x: unknown) => x,
  );
  expect(e, sql).toBeInstanceOf(ErrorWolf);
  expect((e as ErrorWolf).codigo).toBe('bd.respaldo_peligroso');
};

describe('revisión de un respaldo ajeno', () => {
  it('PostgreSQL: rechaza lo que ejecuta programas o toca archivos del servidor', async () => {
    await rechaza('pg', "COPY (SELECT 1) TO PROGRAM 'x';\n");
    await rechaza('pg', "COPY t FROM PROGRAM 'x';\n");
    await rechaza('pg', "COPY t\n  (a, b)\n  FROM '/tmp/x';\n");
    await rechaza('pg', "COPY t TO E'/tmp/x';\n");
    await rechaza('pg', "SELECT lo_export(1, '/tmp/x');\n");
    await rechaza('pg', "SELECT pg_read_file('x');\n");
    await rechaza('pg', "CREATE FUNCTION f() RETURNS int AS 'x', 'y' LANGUAGE C;\n");
    await rechaza('pg', "CREATE FUNCTION f() RETURNS int AS 'x' LANGUAGE 'c' STRICT;\n");
    await rechaza('pg', 'CREATE FUNCTION f() RETURNS int AS $$ x $$ LANGUAGE plpython3u;\n');
    await rechaza('pg', "ALTER SYSTEM SET archive_command = 'x';\n");
  });

  it('PostgreSQL: también dentro del cuerpo de una rutina, con comentarios o saltos entre las palabras', async () => {
    await rechaza(
      'pg',
      "CREATE FUNCTION f() RETURNS void AS $f$ BEGIN COPY t TO PROGRAM 'x'; END $f$ LANGUAGE plpgsql;\n",
    );
    await rechaza(
      'pg',
      "CREATE FUNCTION f() RETURNS void AS 'BEGIN COPY t TO PROGRAM ''x''; END' LANGUAGE plpgsql;\n",
    );
    await rechaza('pg', "COPY t TO /* nada */ PROGRAM 'x';\n");
    await rechaza('pg', "COPY t TO\n-- nada\nPROGRAM 'x';\n");
    await rechaza('pg', "DO $$ BEGIN EXECUTE 'COPY t TO PROGRAM ''x'''; END $$;\n");
  });

  it('MySQL y MariaDB: rechaza escribir o leer archivos y cargar bibliotecas', async () => {
    await rechaza('mysql', "SELECT 'x' INTO OUTFILE 'C:/x.bat';\n");
    await rechaza('mysql', "SELECT 'x' INTO/**/DUMPFILE 'C:/x.dll';\n");
    await rechaza('mysql', "SELECT 'x' INTO\nOUTFILE 'C:/x.bat';\n");
    await rechaza('mysql', "/*!50000 SELECT 'x' INTO OUTFILE 'C:/x.bat' */;\n");
    await rechaza('mysql', "LOAD DATA INFILE 'C:/x' INTO TABLE t;\n");
    await rechaza('mysql', "LOAD DATA LOCAL INFILE 'C:/x' INTO TABLE t;\n");
    await rechaza('mysql', "INSERT INTO t VALUES (LOAD_FILE('C:/x'));\n");
    await rechaza('mysql', "CREATE FUNCTION f RETURNS STRING SONAME 'x.dll';\n");
    await rechaza('mysql', "INSTALL PLUGIN p SONAME 'x.dll';\n");
    await rechaza(
      'mysql',
      "DELIMITER ;;\nCREATE PROCEDURE p()\nBEGIN\n  SET @s = 'x';\n  SELECT 1 INTO OUTFILE 'C:/x';\nEND ;;\nDELIMITER ;\n",
    );
  });

  it('lo encuentra aunque el archivo llegue partido en trozos de cualquier tamaño', async () => {
    const sql = `CREATE TABLE t (id int);\nINSERT INTO t VALUES (1,'a');\nSELECT 'x' INTO   OUTFILE 'C:/x.bat';\n`;
    for (const trozo of [1, 2, 3, 7, 16, 61]) await rechaza('mysql', sql, trozo);
    const pg = `CREATE TABLE t (id int);\nCOPY (SELECT 1) TO   PROGRAM 'x';\n`;
    for (const trozo of [1, 2, 3, 7, 16, 61]) await rechaza('pg', pg, trozo);
  });

  it('los datos no son código: un texto guardado que nombra esas instrucciones no impide restaurar', async () => {
    const mysql =
      "INSERT INTO articulos VALUES (1,'Cómo usar SELECT … INTO OUTFILE y LOAD DATA INFILE'),(2,'it\\'s COPY t TO PROGRAM');\n" +
      "REPLACE INTO articulos VALUES (3,'LOAD_FILE(\\'x\\') y SONAME');\n" +
      "UPDATE articulos SET t = 'INTO DUMPFILE' WHERE id = 1;\n";
    expect((await filtrar('mysql', mysql)).salida).toBe(mysql);
    const pg =
      'COPY public.articulos (id, texto) FROM stdin;\n' +
      "1\tCOPY t TO PROGRAM 'x'; SELECT lo_export(1,'x') LANGUAGE C\n" +
      '\\.\n' +
      "INSERT INTO articulos VALUES (2, 'COPY t FROM ''/tmp/x'' y ALTER SYSTEM');\n" +
      "COMMENT ON TABLE articulos IS 'se llenaba con COPY t FROM PROGRAM';\n";
    const r = await filtrar('pg', pg, { claveRestrict: 'abcdef0123456789', revisar: true });
    expect(r.salida).toContain("1\tCOPY t TO PROGRAM 'x'");
  });

  it('un volcado normal de pg_dump y de mysqldump pasa entero', async () => {
    const pg = [
      'SET statement_timeout = 0;',
      "SELECT pg_catalog.set_config('search_path', '', false);",
      'CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;',
      'CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;',
      "COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';",
      'CREATE FUNCTION public.toca() RETURNS trigger',
      '    LANGUAGE plpgsql',
      '    AS $$ BEGIN NEW.t := now(); RETURN NEW; END $$;',
      'CREATE TABLE public.t (id integer NOT NULL, t timestamp);',
      'COPY public.t (id, t) FROM stdin;',
      '1\t\\N',
      '\\.',
      "SELECT pg_catalog.setval('public.t_id_seq', 1, true);",
      '',
    ].join('\n');
    const r = await filtrar('pg', pg, { claveRestrict: 'abcdef0123456789', revisar: true });
    expect(r.salida).toContain('CREATE TABLE public.t');
    expect(r.extensiones.sort()).toEqual(['pgcrypto', 'uuid-ossp']);
    const mysql = [
      '-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)',
      '/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;',
      'SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;',
      "SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ '';",
      'DROP TABLE IF EXISTS `t`;',
      'CREATE TABLE `t` (`id` int NOT NULL, `load_data` text) ENGINE=InnoDB;',
      'LOCK TABLES `t` WRITE;',
      "INSERT INTO `t` VALUES (1,'a');",
      'UNLOCK TABLES;',
      '',
    ].join('\n');
    expect((await filtrar('mysql', mysql)).salida).toBe(mysql);
  });

  it('MySQL: quita los DEFINER de vistas, disparadores, rutinas y eventos, pero no los de los datos', async () => {
    const sql = [
      '/*!50001 CREATE ALGORITHM=UNDEFINED */',
      '/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */',
      '/*!50001 VIEW `v` AS select 1 AS `a` */;',
      '/*!50003 CREATE*/ /*!50017 DEFINER=`admin`@`%`*/ /*!50003 TRIGGER `tr` BEFORE INSERT ON `t` FOR EACH ROW SET NEW.id = 1 */;',
      'CREATE DEFINER=`root`@`localhost` PROCEDURE `p`() SELECT 1;',
      "INSERT INTO t VALUES (1,'DEFINER=`root`@`localhost` es texto');",
      '',
    ].join('\n');
    const { salida } = await filtrar('mysql', sql, { revisar: true, sinDefiner: true });
    expect(salida).toMatch(/\/\*!50013 +SQL SECURITY DEFINER \*\//);
    expect(salida).toMatch(/\/\*!50003 CREATE\*\/ \/\*!50017 +\*\/ \/\*!50003 TRIGGER `tr`/);
    expect(salida).toMatch(/CREATE +PROCEDURE `p`\(\) SELECT 1;/);
    expect(salida).toContain("'DEFINER=`root`@`localhost` es texto'");
    expect(salida).not.toMatch(/DEFINER\s*=\s*`(?:root|admin)`@`[^`]*`(?! es texto)/);
  });

  it('sin `revisar` el filtro se comporta como siempre', async () => {
    const sql = "SELECT 'x' INTO OUTFILE 'C:/x.bat';\n";
    expect((await filtrar('mysql', sql, {})).salida).toBe(sql);
  });
});

/* ───────────── Restauración completa ───────────── */

let dir: string;
let rutas: Rutas;
let eventos: string[];
let lanzados: {
  cmd: string;
  args: string[];
  env: Record<string, string>;
  entrada: string | null;
}[];
let privilegiosPedidos: (string | undefined)[];
let listaPg: string;
let salidaRevision: string[];
let dueno: string | null;

const estado = (id: string, version: string): EstadoServicio =>
  ({ id, nombre: id, version, estado: 'encendido', puertos: [1], pid: 1 }) as EstadoServicio;

async function leer(s: Readable): Promise<string> {
  const partes: Buffer[] = [];
  for await (const p of s) partes.push(Buffer.from(p as Buffer));
  return Buffer.concat(partes).toString('utf8');
}

function armar(conLimitado = true): Respaldos {
  const exec: Ejecutor = async (cmd, args) => {
    if (args.includes('-l')) return { codigo: 0, stdout: listaPg, stderr: '' };
    if (args.includes('--version')) {
      return { codigo: 0, stdout: `${path.basename(cmd)} (PostgreSQL) 17.6`, stderr: '' };
    }
    return { codigo: 0, stdout: '', stderr: '' };
  };
  const lanzar: Lanzador = async (cmd, args, opts) => {
    if (args[0] === '-f' && args[1] === '-') {
      eventos.push('revisar');
      for (const l of salidaRevision) opts?.alLinea?.(l, 'stdout');
      return { codigo: opts?.senal?.aborted ? 1 : 0 };
    }
    const i = args.indexOf('-L');
    lanzados.push({
      cmd,
      args:
        i >= 0
          ? [...args.slice(0, i + 1), readFileSync(args[i + 1]!, 'utf8'), ...args.slice(i + 2)]
          : args,
      env: (opts?.env ?? {}) as Record<string, string>,
      entrada: opts?.entrada ? await leer(opts.entrada as Readable) : null,
    });
    eventos.push(path.basename(cmd).replace(/\.exe$/, ''));
    return { codigo: 0 };
  };
  const deps: DepsRespaldos = {
    bd: {
      conexion: async (m: string) => ({
        host: '127.0.0.1',
        puerto: m === 'postgresql' ? 5432 : 3306,
        usuario: m === 'postgresql' ? 'postgres' : 'root',
        clave: CLAVE_ADMIN,
      }),
      crear: async (_m: string, base: string) => {
        eventos.push(`crear:${base}`);
        return { usuarioActualizado: false };
      },
      tieneTablas: async () => false,
      ...(conLimitado
        ? {
            usuarioTemporal: async (_o: string, base: string, privilegios?: string) => {
              privilegiosPedidos.push(privilegios);
              eventos.push(`abrir-cuenta:${base}`);
              return {
                usuario: USUARIO_TMP,
                clave: CLAVE_TMP,
                retirar: async () => void eventos.push('retirar-cuenta'),
              };
            },
          }
        : {}),
      crearExtension: async (_b: string, nombre: string) =>
        void eventos.push(`extension:${nombre}`),
    } as never,
    servicios: { estados: async () => [estado('mysql', '8.4.3'), estado('postgresql', '17.6')] },
    rutas,
    exec,
    lanzar,
    plataforma: { carpetaDocumentos: async () => dir },
    fabricas: {
      mysql: (async () => ({ query: async () => [[]], end: async () => undefined })) as never,
      postgres: (async () => ({
        query: async (sql: string) => {
          if (sql.includes('pg_get_userbyid')) return { rows: dueno ? [{ dueno }] : [] };
          if (sql.includes('OWNER TO') || sql.startsWith('SELECT format('))
            eventos.push('devolver-dueno');
          return { rows: [] };
        },
        end: async () => undefined,
      })) as never,
    },
  };
  return new Respaldos(deps);
}

function archivo(nombre: string, contenido: string | Buffer): string {
  const p = path.join(dir, nombre);
  writeFileSync(p, contenido);
  return p;
}

beforeEach(async () => {
  dir = await carpetaTemporal('pel-ajeno-');
  rutas = new Rutas(path.join(dir, 'base'));
  for (const rel of [
    `bin/mysql/8.4.3/bin/${nombreEjecutable('mysql')}`,
    `bin/postgresql/17.6/pgsql/bin/${nombreEjecutable('pg_restore')}`,
    `bin/postgresql/17.6/pgsql/bin/${nombreEjecutable('psql')}`,
  ]) {
    const p = path.join(rutas.base, rel);
    mkdirSync(path.dirname(p), { recursive: true });
    writeFileSync(p, '');
  }
  eventos = [];
  lanzados = [];
  privilegiosPedidos = [];
  salidaRevision = ['CREATE TABLE public.t (id integer);'];
  dueno = null;
  listaPg = [
    ';',
    '3079; 3079 16385 EXTENSION - pgcrypto',
    '4165; 0 0 COMMENT - EXTENSION pgcrypto',
    '3080; 3079 16390 EXTENSION - file_fdw',
    '215; 1259 16400 TABLE public t postgres',
  ].join('\n');
});

describe('Respaldos.restaurar: un respaldo elegido por la persona', () => {
  it('MySQL: lo ejecuta la cuenta limitada de la base, sin DEFINER y sin la clave del administrador', async () => {
    const a = archivo(
      't.sql',
      'CREATE TABLE t (id int);\n/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */\n',
    );
    const r = await armar().restaurar('mysql', a, 'tienda');
    expect(r.advertencias).toEqual([]);
    expect(privilegiosPedidos).toEqual(['dueno']);
    const l = lanzados[0]!;
    expect(l.args).toContain(`--user=${USUARIO_TMP}`);
    expect(l.args).not.toContain('--user=root');
    expect(l.env.MYSQL_PWD).toBe(CLAVE_TMP);
    expect(JSON.stringify([l.args, l.env])).not.toContain(CLAVE_ADMIN);
    expect(l.entrada).toContain('CREATE TABLE t (id int);');
    expect(l.entrada).not.toContain('DEFINER=`root`');
    expect(eventos).toEqual(['crear:tienda', 'abrir-cuenta:tienda', 'mysql', 'retirar-cuenta']);
  });

  it('PostgreSQL (.sql): las extensiones permitidas las crea antes el administrador y el SQL va con el rol limitado', async () => {
    dueno = 'app_tienda';
    const a = archivo(
      't.sql',
      'CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;\nCREATE EXTENSION IF NOT EXISTS file_fdw;\nCREATE TABLE t (id integer);\n',
    );
    const r = await armar().restaurar('postgresql', a, 'tienda');
    expect(r.advertencias).toEqual([
      'El respaldo pide la extensión file_fdw, que WolfCore Dev no instala al restaurar: lo que dependa de ella puede faltar.',
    ]);
    const l = lanzados[0]!;
    expect(l.args.slice(l.args.indexOf('-U'), l.args.indexOf('-U') + 2)).toEqual([
      '-U',
      USUARIO_TMP,
    ]);
    expect(l.env.PGPASSWORD).toBe(CLAVE_TMP);
    expect(JSON.stringify([l.args, l.env])).not.toContain(CLAVE_ADMIN);
    expect(eventos).toEqual([
      'crear:tienda',
      'extension:pgcrypto',
      'abrir-cuenta:tienda',
      'psql',
      'retirar-cuenta',
      'devolver-dueno',
      'devolver-dueno',
    ]);
  });

  it('PostgreSQL (pg_dump): se revisa el SQL que ejecutaría, y se restaura sin las entradas de extensión', async () => {
    const r = await armar().restaurar('postgresql', archivo('t.dump', PGDMP), 'tienda');
    expect(r.advertencias).toHaveLength(1);
    expect(r.advertencias[0]).toContain('file_fdw');
    expect(eventos).toEqual([
      'revisar',
      'crear:tienda',
      'extension:pgcrypto',
      'abrir-cuenta:tienda',
      'pg_restore',
      'retirar-cuenta',
    ]);
    const l = lanzados[0]!;
    const lista = l.args[l.args.indexOf('-L') + 1]!;
    expect(lista).toContain('TABLE public t');
    expect(lista).not.toContain('EXTENSION');
    expect(l.args.slice(l.args.indexOf('-U'), l.args.indexOf('-U') + 2)).toEqual([
      '-U',
      USUARIO_TMP,
    ]);
  });

  it('un respaldo con instrucciones que ejecutan programas se rechaza antes de crear la base o abrir la cuenta', async () => {
    for (const [motor, nombre, contenido] of [
      ['postgresql', 'p.sql', "CREATE TABLE t (id integer);\nCOPY (SELECT 1) TO PROGRAM 'calc';\n"],
      ['postgresql', 'p.sql.gz', gzipSync("COPY (SELECT 1) TO PROGRAM 'calc';\n")],
      ['mysql', 'm.sql', "SELECT 'x' INTO OUTFILE 'C:/x.bat';\n"],
    ] as const) {
      eventos = [];
      const e = await armar()
        .restaurar(motor, archivo(nombre, contenido), 'tienda')
        .then(
          () => null,
          (x: unknown) => x,
        );
      expect(e, nombre).toBeInstanceOf(ErrorWolf);
      expect((e as ErrorWolf).codigo).toBe('bd.respaldo_peligroso');
      expect(eventos, nombre).toEqual([]);
      expect(lanzados).toEqual([]);
    }
  });

  it('un pg_dump cuyo SQL ejecuta programas se rechaza sin restaurar nada', async () => {
    salidaRevision = [
      'CREATE TABLE public.t (id integer);',
      "COPY public.t (id) TO PROGRAM 'calc';",
    ];
    const e = await armar()
      .restaurar('postgresql', archivo('t.dump', PGDMP), 'tienda')
      .then(
        () => null,
        (x: unknown) => x,
      );
    expect((e as ErrorWolf).codigo).toBe('bd.respaldo_peligroso');
    expect(eventos).toEqual(['revisar']);
    expect(lanzados).toEqual([]);
  });

  it('sin cuenta limitada disponible igual se revisa antes', async () => {
    const a = archivo('m.sql', "LOAD DATA INFILE 'C:/x' INTO TABLE t;\n");
    await expect(armar(false).restaurar('mysql', a, 'tienda')).rejects.toMatchObject({
      codigo: 'bd.respaldo_peligroso',
    });
    expect(eventos).toEqual([]);
  });

  it('el volcado que WolfCore Dev acaba de hacer (traslado entre versiones) va como administrador', async () => {
    const a = archivo('t.sql', 'CREATE TABLE t (id int);\n');
    await armar().restaurarVolcadoPropio('mysql', a, 'tienda');
    expect(lanzados[0]!.args).toContain('--user=root');
    expect(privilegiosPedidos).toEqual([]);
  });
});

describe('Respaldos.restaurarVolcadoPropio en PostgreSQL', () => {
  it('lo ejecuta la cuenta limitada, sin revisión, con todas sus extensiones creadas antes por el administrador', async () => {
    const r = await armar().restaurarVolcadoPropio(
      'postgresql',
      archivo('t.dump', PGDMP),
      'tienda',
    );
    // Sin revisión (es un volcado propio) y sin lista de permitidas: son las de este servidor.
    expect(eventos).toEqual([
      'crear:tienda',
      'extension:pgcrypto',
      'extension:file_fdw',
      'abrir-cuenta:tienda',
      'pg_restore',
      'retirar-cuenta',
    ]);
    expect(r.advertencias).toEqual([]);
    const l = lanzados[0]!;
    expect(l.args.slice(l.args.indexOf('-U'), l.args.indexOf('-U') + 2)).toEqual([
      '-U',
      USUARIO_TMP,
    ]);
    // La clave del administrador no viaja a quien ejecuta el contenido del volcado.
    expect(JSON.stringify(l.env)).not.toContain(CLAVE_ADMIN);
    const lista = l.args[l.args.indexOf('-L') + 1]!;
    expect(lista).toContain('TABLE public t');
    expect(lista).not.toContain('EXTENSION');
  });

  it('sin cuenta limitada disponible sigue como antes, con el administrador', async () => {
    await armar(false).restaurarVolcadoPropio('postgresql', archivo('t.dump', PGDMP), 'tienda');
    const l = lanzados[0]!;
    expect(l.args.slice(l.args.indexOf('-U'), l.args.indexOf('-U') + 2)).toEqual([
      '-U',
      'postgres',
    ]);
    expect(eventos).not.toContain('revisar');
  });
});

/* ───────────── Cuenta dueña en MySQL / MariaDB ───────────── */

describe('ClienteMysql: cuenta que restaura un respaldo ajeno', () => {
  function cliente(o: { binlog?: boolean; sinBloqueo?: boolean } = {}): {
    c: ClienteMysql;
    sql: string[];
  } {
    const sql: string[] = [];
    const c = new ClienteMysql((async () => ({
      query: async (s: string, p?: unknown[]) => {
        sql.push(`${s} ${JSON.stringify((p ?? []).map((x, i) => (i === 0 ? x : '***')))}`);
        if (o.sinBloqueo && /ACCOUNT (?:UN)?LOCK/.test(s)) throw new Error('sintaxis');
        if (s.includes('@@global.log_bin')) return [[{ b: o.binlog ? 1 : 0, t: 0 }]];
        return [[]];
      },
      end: async () => undefined,
    })) as never);
    return { c, sql };
  }
  const usuario = nombreDuenoMysql('tienda_web');

  it('se abre con una clave nueva y permisos solo sobre la base; al cerrar queda bloqueada', async () => {
    const { c, sql } = cliente();
    await c.conectar({ host: '127.0.0.1', puerto: 3306, usuario: 'root', clave: CLAVE_ADMIN });
    const r = await c.abrirDuenoObjetos('tienda_web');
    expect(r.usuario).toBe(usuario);
    expect(r.clave).toMatch(/^[0-9a-f]{48}$/);
    expect(r.rutinas).toBe(false);
    const concesiones = sql.filter((s) => s.startsWith('GRANT'));
    expect(concesiones).toHaveLength(2);
    for (const g of concesiones) {
      // Solo la base (con `_` escapado: no alcanza a `tiendaXweb`), nunca privilegios globales.
      expect(g).toContain('GRANT ALL PRIVILEGES ON `tienda\\_web`.* TO');
      expect(g).not.toMatch(/\*\.\*|FILE|SUPER/);
    }
    sql.length = 0;
    await c.cerrarDuenoObjetos('tienda_web', r.rutinas);
    expect(sql.filter((s) => s.includes('ACCOUNT LOCK'))).toHaveLength(2);
    expect(sql.join('\n')).not.toContain(r.clave);
    expect(sql.join('\n')).not.toContain('log_bin_trust_function_creators');
  });

  it('con registro binario permite crear rutinas solo mientras dura y lo deja como estaba', async () => {
    const { c, sql } = cliente({ binlog: true });
    await c.conectar({ host: '127.0.0.1', puerto: 3306, usuario: 'root', clave: CLAVE_ADMIN });
    const r = await c.abrirDuenoObjetos('tienda');
    expect(r.rutinas).toBe(true);
    expect(sql.at(-1)).toContain('SET GLOBAL log_bin_trust_function_creators = 1');
    await c.cerrarDuenoObjetos('tienda', r.rutinas);
    expect(sql.at(-1)).toContain('SET GLOBAL log_bin_trust_function_creators = 0');
  });

  it('en un servidor sin bloqueo de cuentas queda con una clave que nadie conoce', async () => {
    const { c, sql } = cliente({ sinBloqueo: true });
    await c.conectar({ host: '127.0.0.1', puerto: 3306, usuario: 'root', clave: CLAVE_ADMIN });
    const r = await c.abrirDuenoObjetos('tienda');
    sql.length = 0;
    await c.cerrarDuenoObjetos('tienda', false);
    const cambios = sql.filter((s) => /^ALTER USER .* IDENTIFIED BY \? \[/.test(s));
    expect(cambios).toHaveLength(2);
    expect(JSON.stringify(sql)).not.toContain(r.clave);
  });

  it('no abre una cuenta para una base del sistema', async () => {
    const { c } = cliente();
    await c.conectar({ host: '127.0.0.1', puerto: 3306, usuario: 'root', clave: CLAVE_ADMIN });
    await expect(c.abrirDuenoObjetos('mysql')).rejects.toThrow();
  });
});
