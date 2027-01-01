import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  baseDelProyecto,
  baseDeVariables,
  basesDelProyecto,
  basesDeVariables,
  LIMITE_ENV_BYTES,
} from '../src/bd/baseProyecto';
import { urlAdminerProyecto } from '../src/herramientas/adminer';
import { leerVariablesEnv } from '../src/proyectos/detectar';
import { carpetaTemporal } from './temporales';

const vars = (t: string): Map<string, string> => leerVariablesEnv(t);

describe('baseDeVariables', () => {
  it('Laravel: motor, base y usuario; nunca la clave', () => {
    const b = baseDeVariables(
      vars(
        'DB_CONNECTION=pgsql\nDB_DATABASE=rents\nDB_USERNAME=app\nDB_PASSWORD=clave-de-prueba\n',
      ),
    );
    expect(b).toEqual({ motor: 'postgresql', base: 'rents', usuario: 'app' });
    expect(JSON.stringify(b)).not.toContain('clave-de-prueba');
  });

  it('CI3 con DB_NAME/DB_USER y el puerto como pista del motor', () => {
    expect(
      baseDeVariables(vars('DB_HOST=127.0.0.1\nDB_PORT=5432\nDB_NAME=sys\nDB_USER=u\n')),
    ).toEqual({ motor: 'postgresql', base: 'sys', usuario: 'u' });
    expect(baseDeVariables(vars('DB_NAME=sys\nDB_USER=u\n'))?.motor).toBe('mysql');
  });

  it('CodeIgniter 4 (database.default.*)', () => {
    expect(
      baseDeVariables(
        vars(
          'database.default.database = tienda\ndatabase.default.username = app\ndatabase.default.DBDriver = Postgre\n',
        ),
      ),
    ).toEqual({ motor: 'postgresql', base: 'tienda', usuario: 'app' });
  });

  it('DATABASE_URL: sin la clave que trae la URL', () => {
    const b = baseDeVariables(
      vars('DATABASE_URL=postgresql+psycopg://bot:clave-de-prueba@127.0.0.1:5432/asistente\n'),
    );
    expect(b).toEqual({ motor: 'postgresql', base: 'asistente', usuario: 'bot' });
  });

  it('incompleto, MongoDB o nombres raros: null', () => {
    expect(baseDeVariables(vars('DB_DATABASE=x\n'))).toBeNull();
    expect(
      baseDeVariables(vars('DB_CONNECTION=mongodb\nDB_DATABASE=x\nDB_USERNAME=u\n')),
    ).toBeNull();
    expect(baseDeVariables(vars('DB_DATABASE=a&b\nDB_USERNAME=u\n'))).toBeNull();
    expect(baseDeVariables(vars('APP_NAME=x\n'))).toBeNull();
  });
});

describe('basesDeVariables (lista; el caso de una sola base no cambia)', () => {
  it('una sola base: la misma que baseDeVariables, en una lista', () => {
    const t = 'DB_CONNECTION=mysql\nDB_DATABASE=tienda\nDB_USERNAME=app\nDB_PASSWORD=x\n';
    expect(basesDeVariables(vars(t))).toEqual([{ motor: 'mysql', base: 'tienda', usuario: 'app' }]);
  });

  it('sin base: lista vacía', () => {
    expect(basesDeVariables(vars('APP_NAME=x\n'))).toEqual([]);
    expect(basesDeVariables(vars('DB_DATABASE=x\n'))).toEqual([]);
  });

  it('CodeIgniter 4 con varios grupos: una base por grupo, sin duplicados', () => {
    const t =
      'database.default.database = app\ndatabase.default.username = u\ndatabase.default.DBDriver = Postgre\n' +
      'database.ventas.database = ventas\ndatabase.ventas.username = u\ndatabase.ventas.DBDriver = Postgre\n' +
      'database.informes.database = app\ndatabase.informes.username = u\ndatabase.informes.DBDriver = Postgre\n';
    expect(basesDeVariables(vars(t))).toEqual([
      { motor: 'postgresql', base: 'app', usuario: 'u' },
      { motor: 'postgresql', base: 'ventas', usuario: 'u' },
    ]);
  });

  it('un grupo sin motor SQL (mongodb) se omite; queda solo el válido', () => {
    const t =
      'database.default.database = app\ndatabase.default.username = u\ndatabase.default.DBDriver = MySQLi\n' +
      'database.cache.database = cache\ndatabase.cache.username = u\ndatabase.cache.DBDriver = mongodb\n';
    expect(basesDeVariables(vars(t))).toEqual([{ motor: 'mysql', base: 'app', usuario: 'u' }]);
  });

  it('basesDelProyecto lee el .env de la carpeta', async () => {
    const dir = await carpetaTemporal('pel-bases-multi-');
    expect(await basesDelProyecto(dir)).toEqual([]);
    writeFileSync(
      path.join(dir, '.env'),
      'database.default.database = a\ndatabase.default.username = u\ndatabase.default.DBDriver = MySQLi\n' +
        'database.log.database = b\ndatabase.log.username = u\ndatabase.log.DBDriver = MySQLi\n',
    );
    expect(await basesDelProyecto(dir)).toEqual([
      { motor: 'mysql', base: 'a', usuario: 'u' },
      { motor: 'mysql', base: 'b', usuario: 'u' },
    ]);
  });
});

describe('baseDelProyecto y urlAdminerProyecto', () => {
  it('lee el .env de la carpeta; la URL lleva servidor, usuario y base, nunca la clave', async () => {
    const dir = path.join(await carpetaTemporal('pel-basepro-'), 'WolfCore System');
    mkdirSync(dir, { recursive: true });
    expect(await baseDelProyecto(dir)).toBeNull();
    writeFileSync(
      path.join(dir, '.env'),
      'DB_CONNECTION=mysql\nDB_DATABASE=ricambio_demo\nDB_USERNAME=app\nDB_PASSWORD=clave-de-prueba\n',
    );
    const b = await baseDelProyecto(dir);
    expect(b).toEqual({ motor: 'mysql', base: 'ricambio_demo', usuario: 'app' });
    const url = urlAdminerProyecto(b!, 3307);
    expect(url).toBe('http://127.0.0.1:8090/?server=127.0.0.1:3307&username=app&db=ricambio_demo');
    expect(url).not.toContain('clave-de-prueba');
    expect(url).not.toMatch(/password/i);
    expect(urlAdminerProyecto({ motor: 'postgresql', base: 'b', usuario: 'u' }, 5433)).toBe(
      'http://127.0.0.1:8090/?pgsql=127.0.0.1:5433&username=u&db=b',
    );
  });
});

describe('entradas raras del .env', () => {
  it('DATABASE_URL con un % suelto no lanza: null', () => {
    expect(baseDeVariables(vars('DATABASE_URL=mysql://u%zz@h/base\n'))).toBeNull();
    expect(baseDeVariables(vars('DATABASE_URL=mysql://u@h/ba%E0se\n'))).toBeNull();
  });

  it('un .env enorme solo se lee hasta el tope (lo que sigue no cuenta)', async () => {
    const dir = await carpetaTemporal('pel-basepro-grande-');
    writeFileSync(
      path.join(dir, '.env'),
      `DB_CONNECTION=mysql\n${'#'.repeat(LIMITE_ENV_BYTES)}\nDB_DATABASE=b\nDB_USERNAME=u\n`,
    );
    expect(await baseDelProyecto(dir)).toBeNull();
    writeFileSync(path.join(dir, '.env'), 'DB_CONNECTION=mysql\nDB_DATABASE=b\nDB_USERNAME=u\n');
    expect(await baseDelProyecto(dir)).toEqual({ motor: 'mysql', base: 'b', usuario: 'u' });
  });
});
