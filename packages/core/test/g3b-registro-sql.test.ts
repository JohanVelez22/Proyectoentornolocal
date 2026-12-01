import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ObjetivoBd } from '../src/bd/basesDeDatos';
import {
  parsearGeneralMysql,
  parsearPostgresTodas,
  tipoSentencia,
} from '../src/bd/registroSql/parseo';
import {
  MAX_BYTES_REGISTRO_SQL,
  RegistroSql,
  rutaRegistroSql,
} from '../src/bd/registroSql/registroSql';
import { Rutas } from '../src/rutas';

/**
 * G3b: registro de todas las consultas. Motores falsos (nunca un MySQL/PostgreSQL real): se
 * comprueba la confirmación, que solo vale en instancias propias, el apagado automático, el tope
 * con rotación, el visor en vivo por cursor, el SQL sin valores con datos reales y que todo queda
 * en la carpeta de registros de WolfCore.
 */
let dir: string;
let rutas: Rutas;
beforeEach(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), 'wc-registro-sql-'));
  rutas = new Rutas(dir);
});
afterEach(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const MYSQL = 'mysql' as unknown as ObjetivoBd;
const PG = 'postgresql' as unknown as ObjetivoBd;

function crear(o: { gestionada?: boolean; real?: boolean; motorLog?: string } = {}) {
  let activo = false;
  const aplicados: { activo: boolean; archivo: string }[] = [];
  const temporizadores: { fn: () => void; ms: number; cancelado: boolean }[] = [];
  const pgLog = rutas.logs('postgresql.log');
  const r = new RegistroSql({
    rutas,
    bd: {
      registroEstado: async () => ({ activo }),
      registroAplicar: async (_o, a) => {
        activo = a.activo;
        aplicados.push(a);
      },
      listar: async () => [{ nombre: 'tienda' }],
    },
    ubicacion: async (obj) => {
      if (o.gestionada === false) throw new Error('externo');
      return {
        servicio: String(obj) as never,
        claveDatos: '8.4',
        log: pgLog,
      };
    },
    esDatosReales: async () => o.real === true,
    restringir: async () => true,
    ahora: () => 1_000_000,
    programar: (fn, ms) => {
      const t = { fn, ms, cancelado: false };
      temporizadores.push(t);
      return () => (t.cancelado = true);
    },
    repetir: () => () => undefined,
  });
  return {
    r,
    aplicados,
    temporizadores,
    pgLog,
    encenderFuera: () => (activo = true),
    activo: () => activo,
  };
}

describe('parseo del registro de consultas', () => {
  it('general log de MySQL 8 con la base de cada conexión y consultas de varias líneas', () => {
    const texto = [
      'C:\\wolf\\bin\\mysqld.exe, Version: 8.4.0 (MySQL Community Server - GPL). started with:',
      'TCP Port: 3307, Named Pipe: MySQL',
      'Time                 Id Command    Argument',
      '2026-12-01T10:00:00.123456Z\t    8 Connect\troot@localhost on tienda using TCP/IP',
      "2026-12-01T10:00:01.000000Z\t    8 Query\tSELECT * FROM t WHERE email = 'a@b.c'",
      '2026-12-01T10:00:02.000000Z\t    8 Query\tUPDATE t',
      'SET x = 1',
      '2026-12-01T10:00:03.000000Z\t    9 Init DB\tblog',
      '2026-12-01T10:00:04.000000Z\t    9 Query\tDELETE FROM p',
      '2026-12-01T10:00:05.000000Z\t    8 Quit\t',
      '',
    ].join('\n');
    const e = parsearGeneralMysql(texto);
    expect(e.map((x) => [x.base, x.sql])).toEqual([
      ['tienda', "SELECT * FROM t WHERE email = 'a@b.c'"],
      ['tienda', 'UPDATE t\nSET x = 1'],
      ['blog', 'DELETE FROM p'],
    ]);
    expect(e[0]!.fecha).toBe('2026-12-01 10:00:01');
  });

  it('general log de MariaDB (fecha corta y líneas del mismo segundo)', () => {
    const texto =
      '241201 10:00:00\t     5 Query\tSELECT 1\n\t\t     5 Query\tINSERT INTO a VALUES (1)\n';
    const e = parsearGeneralMysql(texto);
    expect(e.map((x) => x.sql)).toEqual(['SELECT 1', 'INSERT INTO a VALUES (1)']);
    expect(e[1]!.fecha).toBe('2024-12-01 10:00:00');
  });

  it('PostgreSQL: statement + duration del mismo proceso, continuaciones y sin DETAIL', () => {
    const texto = [
      '2026-12-01 10:00:00.100 UTC [111] db=tienda LOG:  statement: SELECT *',
      '\tFROM t',
      '2026-12-01 10:00:00.200 UTC [222] db=blog LOG:  statement: BEGIN',
      '2026-12-01 10:00:00.300 UTC [111] db=tienda LOG:  duration: 1532.400 ms',
      '2026-12-01 10:00:00.400 UTC [111] db=tienda LOG:  execute <unnamed>: INSERT INTO t VALUES ($1)',
      "2026-12-01 10:00:00.401 UTC [111] db=tienda DETAIL:  parameters: $1 = 'secreto'",
      '2026-12-01 10:00:00.500 UTC [333] db=x LOG:  checkpoint starting: time',
      '',
    ].join('\n');
    const e = parsearPostgresTodas(texto);
    expect(e.map((x) => [x.base, x.sql, x.duracionMs])).toEqual([
      ['tienda', 'SELECT *\nFROM t', 1532.4],
      ['blog', 'BEGIN', null],
      ['tienda', 'INSERT INTO t VALUES ($1)', null],
    ]);
    expect(JSON.stringify(e)).not.toContain('secreto');
  });

  it('clasifica el tipo de sentencia', () => {
    expect(tipoSentencia('  select 1')).toBe('select');
    expect(tipoSentencia('WITH x AS (SELECT 1) SELECT * FROM x')).toBe('select');
    expect(tipoSentencia('/* app */ INSERT INTO t VALUES (1)')).toBe('insert');
    expect(tipoSentencia('ALTER TABLE t ADD c int')).toBe('ddl');
    expect(tipoSentencia('COMMIT')).toBe('transaccion');
    expect(tipoSentencia('SET NAMES utf8mb4')).toBe('otra');
  });
});

describe('RegistroSql', () => {
  it('exige confirmación y no toca motores externos', async () => {
    const { r, aplicados } = crear();
    await expect(r.cambiar(MYSQL, { activo: true, confirmado: false })).rejects.toMatchObject({
      codigo: 'bd.registro_confirmar',
    });
    const ext = crear({ gestionada: false });
    expect(await ext.r.estado(MYSQL)).toMatchObject({ gestionada: false, activo: false });
    await expect(ext.r.cambiar(MYSQL, { activo: true, confirmado: true })).rejects.toMatchObject({
      codigo: 'bd.registro_no_gestionada',
    });
    await expect(
      r.cambiar(MYSQL, { activo: true, minutos: 0, confirmado: true }),
    ).rejects.toMatchObject({
      codigo: 'bd.registro_minutos_invalidos',
    });
    expect(aplicados).toHaveLength(0);
  });

  it('enciende en logs/consultas (dentro de los datos de WolfCore) y se apaga solo a los N minutos', async () => {
    const { r, aplicados, temporizadores, activo } = crear();
    const e = await r.cambiar(MYSQL, { activo: true, minutos: 15, confirmado: true });
    expect(e).toMatchObject({ activo: true, gestionada: true, apagaEn: 1_000_000 + 15 * 60_000 });
    const archivo = aplicados[0]!.archivo;
    expect(archivo).toBe(rutaRegistroSql(rutas, 'mysql', '8.4'));
    expect(path.relative(dir, archivo).startsWith('..')).toBe(false);
    expect(archivo).toContain(`${path.sep}consultas${path.sep}`);
    expect(temporizadores[0]!.ms).toBe(15 * 60_000);
    temporizadores[0]!.fn();
    await vi.waitFor(() => expect(activo()).toBe(false));
    expect(await r.estado(MYSQL)).toMatchObject({ activo: false, fin: 'plazo' });
  });

  it('por defecto 30 min, y si lo encuentra encendido sin plazo le pone uno', async () => {
    const { r, temporizadores, encenderFuera } = crear();
    encenderFuera();
    const e = await r.estado(MYSQL);
    expect(e.activo).toBe(true);
    expect(temporizadores[0]!.ms).toBe(30 * 60_000);
    expect(e.apagaEn).toBe(1_000_000 + 30 * 60_000);
  });

  it('visor en vivo: cola inicial y luego solo lo nuevo, por cursor', async () => {
    const { r } = crear();
    await r.cambiar(MYSQL, { activo: true, confirmado: true });
    const archivo = rutaRegistroSql(rutas, 'mysql', '8.4');
    writeFileSync(
      archivo,
      '2026-12-01T10:00:00Z\t 1 Connect\tu@h on tienda using TCP/IP\n2026-12-01T10:00:01Z\t 1 Query\tSELECT 1\n',
    );
    const a = await r.leer(MYSQL, null);
    expect(a.entradas.map((x) => x.sql)).toEqual(['SELECT 1']);
    writeFileSync(
      archivo,
      '2026-12-01T10:00:02Z\t 1 Query\tSELECT 2\n2026-12-01T10:00:03Z\t 1 Query\tSELE',
      {
        flag: 'a',
      },
    );
    const b = await r.leer(MYSQL, a.cursor);
    expect(b.entradas.map((x) => x.sql)).toEqual(['SELECT 2']);
    expect(b.reiniciado).toBe(false);
    // Si el archivo se vacía o se rota, el visor empieza de nuevo.
    writeFileSync(archivo, '');
    expect((await r.leer(MYSQL, b.cursor)).reiniciado).toBe(true);
  });

  it('con datos reales en el servidor, el SQL se ve sin valores', async () => {
    const { r } = crear({ real: true });
    await r.cambiar(MYSQL, { activo: true, confirmado: true });
    writeFileSync(
      rutaRegistroSql(rutas, 'mysql', '8.4'),
      "2026-12-01T10:00:01Z\t 1 Query\tSELECT * FROM u WHERE email = 'ana@x.com'\n",
    );
    const l = await r.leer(MYSQL, null);
    expect(JSON.stringify(l)).not.toContain('ana@x.com');
    expect((await r.estado(MYSQL)).sinValores).toBe(true);
  });

  it('tope de tamaño: MySQL rota a .1 con el registro apagado un instante', async () => {
    const { r, aplicados } = crear();
    await r.cambiar(MYSQL, { activo: true, confirmado: true });
    const archivo = rutaRegistroSql(rutas, 'mysql', '8.4');
    writeFileSync(archivo, Buffer.alloc(MAX_BYTES_REGISTRO_SQL + 10, 0x41));
    await r.vigilar();
    expect(existsSync(`${archivo}.1`)).toBe(true);
    expect(existsSync(archivo)).toBe(false);
    expect(aplicados.slice(-2).map((a) => a.activo)).toEqual([false, true]);
  });

  it('tope de tamaño: PostgreSQL se apaga cuando su registro crece más del tope', async () => {
    const { r, pgLog, activo } = crear();
    mkdirSync(path.dirname(pgLog), { recursive: true });
    writeFileSync(pgLog, 'inicio\n');
    await r.cambiar(PG, { activo: true, confirmado: true });
    writeFileSync(pgLog, Buffer.alloc(MAX_BYTES_REGISTRO_SQL + 100, 0x41), { flag: 'a' });
    await r.vigilar();
    expect(activo()).toBe(false);
    expect(await r.estado(PG)).toMatchObject({ activo: false, fin: 'tope', conDuracion: true });
  });

  it('borrar exige confirmación; MySQL borra el archivo y PostgreSQL vacía el del servicio', async () => {
    const { r, pgLog } = crear();
    const archivo = rutaRegistroSql(rutas, 'mysql', '8.4');
    mkdirSync(path.dirname(archivo), { recursive: true });
    writeFileSync(archivo, 'x');
    writeFileSync(`${archivo}.1`, 'y');
    await expect(r.borrar(MYSQL, false)).rejects.toMatchObject({ codigo: 'bd.registro_confirmar' });
    expect(existsSync(archivo)).toBe(true);
    await r.borrar(MYSQL, true);
    expect(existsSync(archivo)).toBe(false);
    expect(existsSync(`${archivo}.1`)).toBe(false);
    mkdirSync(path.dirname(pgLog), { recursive: true });
    writeFileSync(pgLog, 'LOG: statement: SELECT 1\n');
    await r.borrar(PG, true);
    expect(readFileSync(pgLog, 'utf8')).toBe('');
  });

  it('al cerrar la app se apaga lo encendido', async () => {
    const { r, activo } = crear();
    await r.cambiar(MYSQL, { activo: true, confirmado: true });
    await r.apagarTodo();
    expect(activo()).toBe(false);
  });
});
