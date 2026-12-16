import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  aplicarEnvTraslado,
  calcularEnvTraslado,
  EnvTraslado,
  planEnvTraslado,
  type DatosEnvTraslado,
  type OpcionesCalculoEnv,
} from '../src/bd/envTraslado';
import { MAX_RESPALDOS_ENV } from '../src/ia/envIa';

const MYSQL: OpcionesCalculoEnv = {
  familia: 'mysql',
  puertoOrigen: 3306,
  puertoDestino: 3307,
  hostTcp: false,
};
const PG: OpcionesCalculoEnv = {
  familia: 'postgresql',
  puertoOrigen: 5432,
  puertoDestino: 5433,
  hostTcp: false,
};

const calcular = (texto: string | Buffer, o: OpcionesCalculoEnv = MYSQL) => {
  const r = calcularEnvTraslado(typeof texto === 'string' ? Buffer.from(texto, 'utf8') : texto, o);
  if (r.motivo !== null) throw new Error(`no se pudo: ${r.motivo}`);
  return r;
};
const motivo = (texto: string | Buffer, o: OpcionesCalculoEnv = MYSQL) =>
  calcularEnvTraslado(typeof texto === 'string' ? Buffer.from(texto, 'utf8') : texto, o).motivo;

describe('calcularEnvTraslado: solo cambia lo necesario', () => {
  it('conserva byte a byte lo que no toca: BOM, CRLF, comentarios, comillas, orden y espacios', () => {
    const antes =
      '﻿# Configuración de la tienda (ñandú)\r\n' +
      'APP_NAME="Mi Tienda"\r\n' +
      '\r\n' +
      "DB_CONNECTION='mysql'\r\n" +
      'DB_HOST=127.0.0.1\r\n' +
      '# DB_PORT=3306\r\n' +
      '  DB_PORT = "3306"   # el de siempre\r\n' +
      'DB_DATABASE=tienda\r\n' +
      'DB_PASSWORD="Cl4ve 3306 #secreta"\r\n' +
      'OTRO_PUERTO=3306\r\n' +
      'SIN_SALTO_FINAL=1';
    const r = calcular(antes);
    expect(r.nuevo.equals(Buffer.from(antes.replace('= "3306"', '= "3307"'), 'utf8'))).toBe(true);
    // Los tres bytes de la marca siguen al principio.
    expect([...r.nuevo.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(r.cambios).toEqual([{ linea: 7, variable: 'DB_PORT', antes: '3306', despues: '3307' }]);
  });

  it('conserva los saltos LF y un archivo en latin1 (no lo vuelve a codificar)', () => {
    const antes = Buffer.concat([
      Buffer.from('# a', 'latin1'),
      Buffer.from([0xf1, 0xe9]), // «ñé» en latin1: no es UTF-8 válido
      Buffer.from('\nexport DB_PORT=3306\nDB_DATABASE=x\n', 'latin1'),
    ]);
    const r = calcular(antes);
    const esperado = Buffer.from(antes);
    esperado.write('7', antes.indexOf('3306') + 3, 'latin1');
    expect(r.nuevo.equals(esperado)).toBe(true);
    expect(r.nuevo.includes('\r')).toBe(false);
  });

  it('cambia el puerto dentro de DATABASE_URL y nunca muestra la clave', () => {
    const antes =
      'DATABASE_URL="postgresql://ana:S3creta%21@127.0.0.1:5432/tienda?sslmode=disable&password=Otra" # dsn\n';
    const r = calcular(antes, PG);
    expect(r.nuevo.toString('utf8')).toBe(antes.replace(':5432/', ':5433/'));
    expect(r.cambios).toEqual([
      {
        linea: 1,
        variable: 'DATABASE_URL',
        antes: 'postgresql://ana:************@127.0.0.1:5432/tienda?…',
        despues: 'postgresql://ana:************@127.0.0.1:5433/tienda?…',
      },
    ]);
    expect(JSON.stringify(r.cambios)).not.toMatch(/S3creta|Otra/);
  });

  it('cambia DB_PORT y la URL a la vez, y el formato de CodeIgniter 4', () => {
    const r = calcular(
      'DB_PORT=3306\nDATABASE_URL=mysql://u:p@localhost:3306/tienda\nDB_DATABASE=tienda\n',
    );
    expect(r.cambios.map((c) => [c.linea, c.variable])).toEqual([
      [1, 'DB_PORT'],
      [2, 'DATABASE_URL'],
    ]);
    const ci4 = 'database.default.hostname = localhost\ndatabase.default.port = 3306\n';
    expect(calcular(ci4).nuevo.toString()).toBe(ci4.replace('3306', '3307'));
  });

  it('no toca una URL de otro motor, de otro equipo o con otro puerto', () => {
    const lineas = [
      'DB_HOST=127.0.0.1',
      'DB_PORT=3306',
      'REDIS_URL=redis://127.0.0.1:3306',
      'DATABASE_URL=postgresql://u:p@127.0.0.1:3306/x',
      'LECTURAS_URL=mysql://u:p@db.example.com:3306/x',
    ].join('\n');
    const r = calcular(lineas);
    expect(r.cambios.map((c) => c.variable)).toEqual(['DB_PORT']);
    expect(r.nuevo.toString()).toBe(lineas.replace('DB_PORT=3306', 'DB_PORT=3307'));
  });

  it('solo cambia un valor que hoy es el de la instancia anterior', () => {
    expect(motivo('DB_HOST=127.0.0.1\nDB_PORT=3999\n')).toBe('valor_distinto');
    expect(motivo('DB_HOST=127.0.0.1\nDB_DATABASE=x\n')).toBe('sin_puerto');
    expect(motivo('DB_HOST=db.example.com\nDB_PORT=3306\n')).toBe('valor_distinto');
    expect(motivo('DB_PORT=${PUERTO}\n')).toBe('sin_puerto');
    // La primera definición es la que vale: si no es la del origen, no se toca la segunda.
    expect(motivo('DB_PORT=3999\nDB_PORT=3306\n')).toBe('valor_distinto');
  });

  it('se niega con un archivo que no puede editar sin riesgo (UTF-16 o enorme)', () => {
    expect(motivo(Buffer.from('﻿DB_PORT=3306\n', 'utf16le'))).toBe('no_legible');
    expect(motivo(`DB_PORT=3306\n${'#'.repeat(300 * 1024)}`)).toBe('no_legible');
  });

  it('cambia localhost por 127.0.0.1 solo donde hace falta (MySQL sin TCP por localhost)', () => {
    const env = 'DB_HOST=localhost\nDB_PORT=3306\n';
    expect(calcular(env).nuevo.toString()).toBe('DB_HOST=localhost\nDB_PORT=3307\n');
    const tcp = calcular(env, { ...MYSQL, hostTcp: true });
    expect(tcp.nuevo.toString()).toBe('DB_HOST=127.0.0.1\nDB_PORT=3307\n');
    expect(tcp.cambios[0]).toEqual({
      linea: 1,
      variable: 'DB_HOST',
      antes: 'localhost',
      despues: '127.0.0.1',
    });
    const pg = 'DB_CONNECTION=pgsql\nDB_HOST=localhost\nDB_PORT=5432\n';
    expect(calcular(pg, { ...PG, hostTcp: true }).nuevo.toString()).toBe(
      pg.replace('5432', '5433'),
    );
  });
});

describe('plan y escritura del .env de un proyecto', () => {
  let raiz: string;
  let carpeta: string;
  let respaldos: string;
  const ENV =
    '# tienda\r\nDB_CONNECTION=mysql\r\nDB_HOST=127.0.0.1\r\nDB_PORT=3306\r\nDB_DATABASE=tienda\r\nDB_USERNAME=u\r\nDB_PASSWORD=SecretoDelEnv\r\n';

  const datos = (extra: Partial<DatosEnvTraslado['sitio']> = {}): DatosEnvTraslado => ({
    sitio: { id: 'tienda', nombre: 'Tienda', carpeta, confiado: true, ...extra },
    origen: { id: 'mysql@8.0', servicio: 'mysql', puerto: 3306 },
    destino: { id: 'mysql@8.4', servicio: 'mysql', puerto: 3307 },
    hostTcp: false,
  });
  const env = (): Promise<string> => readFile(path.join(carpeta, '.env'), 'utf8');

  beforeEach(async () => {
    raiz = await mkdtemp(path.join(os.tmpdir(), 'wolf-env-traslado-'));
    carpeta = path.join(raiz, 'proyecto');
    respaldos = path.join(raiz, 'datos', 'respaldos-env');
    await mkdir(carpeta, { recursive: true });
    await writeFile(path.join(carpeta, '.env'), ENV);
  });
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true });
  });

  it('el plan dice qué archivo y qué líneas cambian, sin la clave, y no escribe', async () => {
    const p = await planEnvTraslado(datos());
    expect(p).toMatchObject({
      sitioId: 'tienda',
      proyecto: 'Tienda',
      archivo: path.join(carpeta, '.env'),
      base: 'tienda',
      origen: 'mysql@8.0',
      destino: 'mysql@8.4',
      puertoOrigen: 3306,
      puertoDestino: 3307,
      motivo: null,
      cambios: [{ linea: 4, variable: 'DB_PORT', antes: '3306', despues: '3307' }],
      cacheLaravel: false,
    });
    expect(p.huella).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(p)).not.toContain('SecretoDelEnv');
    expect(await env()).toBe(ENV);
  });

  it('sin confirmación explícita o con otra huella no escribe nada', async () => {
    const p = await planEnvTraslado(datos());
    for (const confirmado of [undefined, false, 'si', 1]) {
      await expect(
        aplicarEnvTraslado(datos(), {
          confirmado: confirmado as never,
          huella: p.huella!,
          carpetaRespaldos: respaldos,
        }),
      ).rejects.toMatchObject({ codigo: 'bd.env_sin_confirmar' });
    }
    await expect(
      aplicarEnvTraslado(datos(), {
        confirmado: true,
        huella: 'otra',
        carpetaRespaldos: respaldos,
      }),
    ).rejects.toMatchObject({ codigo: 'bd.env_cambio' });
    expect(await env()).toBe(ENV);
    await expect(readdir(respaldos)).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('si el .env cambió después de la vista previa, no lo pisa', async () => {
    const p = await planEnvTraslado(datos());
    const editado = ENV.replace('DB_USERNAME=u', 'DB_USERNAME=otro');
    await writeFile(path.join(carpeta, '.env'), editado);
    await expect(
      aplicarEnvTraslado(datos(), {
        confirmado: true,
        huella: p.huella!,
        carpetaRespaldos: respaldos,
      }),
    ).rejects.toMatchObject({ codigo: 'bd.env_cambio' });
    expect(await env()).toBe(editado);
  });

  it('escribe solo el puerto, deja copia del anterior fuera del proyecto y no deja temporales', async () => {
    await mkdir(path.join(carpeta, 'bootstrap', 'cache'), { recursive: true });
    await writeFile(path.join(carpeta, 'bootstrap', 'cache', 'config.php'), '<?php return [];');
    const p = await planEnvTraslado(datos());
    expect(p.cacheLaravel).toBe(true);
    const r = await aplicarEnvTraslado(datos(), {
      confirmado: true,
      huella: p.huella!,
      carpetaRespaldos: respaldos,
    });
    expect(r).toEqual({
      archivo: path.join(carpeta, '.env'),
      cambios: [{ linea: 4, variable: 'DB_PORT', antes: '3306', despues: '3307' }],
      respaldo: true,
      cacheLaravel: true,
    });
    expect(await env()).toBe(ENV.replace('DB_PORT=3306', 'DB_PORT=3307'));
    const copias = await readdir(respaldos);
    expect(copias).toHaveLength(1);
    expect(copias[0]).toMatch(/^env-tienda-\d{8}-\d{6}-\d{3}-[0-9a-f]{6}\.respaldo$/);
    expect(await readFile(path.join(respaldos, copias[0]!), 'utf8')).toBe(ENV);
    expect((await readdir(carpeta)).sort()).toEqual(['.env', 'bootstrap']);
    // Ya apunta a la nueva: repetirlo no tiene nada que cambiar.
    expect((await planEnvTraslado(datos())).motivo).toBe('valor_distinto');
  });

  it('las copias del .env siguen el tope común por proyecto', async () => {
    for (let i = 0; i < MAX_RESPALDOS_ENV + 2; i++) {
      await writeFile(path.join(carpeta, '.env'), ENV);
      const p = await planEnvTraslado(datos());
      await aplicarEnvTraslado(datos(), {
        confirmado: true,
        huella: p.huella!,
        carpetaRespaldos: respaldos,
      });
    }
    expect(await readdir(respaldos)).toHaveLength(MAX_RESPALDOS_ENV);
  });

  it('un proyecto sin marcar como de confianza no se toca: se explica', async () => {
    const d = datos({ confiado: false });
    const p = await planEnvTraslado(d);
    expect(p).toMatchObject({ motivo: 'no_confiado', cambios: [], huella: null });
    await expect(
      aplicarEnvTraslado(d, { confirmado: true, huella: 'x', carpetaRespaldos: respaldos }),
    ).rejects.toMatchObject({ codigo: 'bd.env_no_confiado' });
    expect(await env()).toBe(ENV);
  });

  it('explica cada caso que hay que hacer a mano', async () => {
    await writeFile(path.join(carpeta, '.env.local'), 'DB_PORT=3306\n');
    expect((await planEnvTraslado(datos())).motivo).toBe('env_local');
    // Un .env.local que no habla del servidor no estorba.
    await writeFile(path.join(carpeta, '.env.local'), 'APP_DEBUG=true\n');
    expect((await planEnvTraslado(datos())).motivo).toBeNull();
    await rm(path.join(carpeta, '.env.local'));

    await rm(path.join(carpeta, '.env'));
    expect((await planEnvTraslado(datos())).motivo).toBe('sin_env');
    await writeFile(
      path.join(carpeta, 'wp-config.php'),
      "<?php define('DB_NAME', 'tienda'); define('DB_HOST', '127.0.0.1:3306');",
    );
    const wp = await planEnvTraslado(datos());
    expect(wp.motivo).toBe('wp_config');
    await expect(
      aplicarEnvTraslado(datos(), { confirmado: true, huella: 'x', carpetaRespaldos: respaldos }),
    ).rejects.toMatchObject({ codigo: 'bd.env_no_aplicable' });
  });

  it('rechaza un .env que es un enlace simbólico y no toca su destino', async (ctx) => {
    const fuera = path.join(raiz, 'fuera.env');
    await writeFile(fuera, ENV);
    await rm(path.join(carpeta, '.env'));
    try {
      await symlink(fuera, path.join(carpeta, '.env'), 'file');
    } catch {
      // Windows sin permiso para crear enlaces simbólicos.
      ctx.skip();
      return;
    }
    expect((await planEnvTraslado(datos())).motivo).toBe('no_normal');
    await expect(
      aplicarEnvTraslado(datos(), { confirmado: true, huella: 'x', carpetaRespaldos: respaldos }),
    ).rejects.toMatchObject({ codigo: 'bd.env_enlace' });
    expect(await readFile(fuera, 'utf8')).toBe(ENV);
  });

  describe('EnvTraslado: el núcleo resuelve el proyecto y las instancias', () => {
    const instancias = [
      { id: 'mysql@8.0', servicio: 'mysql', puerto: 3306 },
      { id: 'mysql@8.4', servicio: 'mysql', puerto: 3307 },
      { id: 'mariadb@11.4', servicio: 'mariadb', puerto: 3308 },
      { id: 'postgresql@17', servicio: 'postgresql', puerto: 5432 },
      { id: 'redis@actual', servicio: 'redis', puerto: 6379 },
    ];
    let bases: string[];
    const crear = (): EnvTraslado =>
      new EnvTraslado({
        sitios: async () => [{ id: 'tienda', nombre: 'Tienda', carpeta, confiado: true }],
        instancias: async () => instancias,
        bases: async (id) => (id === 'mysql@8.4' || id === 'mariadb@11.4' ? bases : []),
        carpetaRespaldos: () => respaldos,
        hostTcp: false,
      });
    beforeEach(() => {
      bases = ['tienda'];
    });

    it('de punta a punta: plan y escritura con los puertos que conoce el núcleo', async () => {
      const e = crear();
      const p = await e.plan('tienda', 'mysql@8.0', 'mysql@8.4');
      expect(p.cambios).toEqual([
        { linea: 4, variable: 'DB_PORT', antes: '3306', despues: '3307' },
      ]);
      await expect(
        e.aplicar('tienda', 'mysql@8.0', 'mysql@8.4', {
          confirmado: false as never,
          huella: p.huella!,
        }),
      ).rejects.toMatchObject({ codigo: 'bd.env_sin_confirmar' });
      const r = await e.aplicar('tienda', 'mysql@8.0', 'mysql@8.4', {
        confirmado: true,
        huella: p.huella!,
      });
      expect(r.respaldo).toBe(true);
      expect(await env()).toBe(ENV.replace('DB_PORT=3306', 'DB_PORT=3307'));
    });

    it('MySQL a MariaDB es la misma familia', async () => {
      const p = await crear().plan('tienda', 'mysql@8.0', 'mariadb@11.4');
      expect(p.cambios[0]).toMatchObject({ despues: '3308' });
    });

    it('solo si la base del proyecto está en la instancia nueva', async () => {
      bases = ['otra'];
      await expect(crear().plan('tienda', 'mysql@8.0', 'mysql@8.4')).rejects.toMatchObject({
        codigo: 'bd.env_base_no_copiada',
        datos: { base: 'tienda', destino: 'mysql@8.4' },
      });
      await expect(
        crear().aplicar('tienda', 'mysql@8.0', 'mysql@8.4', { confirmado: true, huella: 'x' }),
      ).rejects.toMatchObject({ codigo: 'bd.env_base_no_copiada' });
      expect(await env()).toBe(ENV);
    });

    it('rechaza un proyecto que no existe e instancias que no son dos del mismo motor', async () => {
      const e = crear();
      await expect(e.plan('nadie', 'mysql@8.0', 'mysql@8.4')).rejects.toMatchObject({
        codigo: 'proyectos.no_existe',
      });
      for (const [o, d] of [
        ['mysql@8.0', 'postgresql@17'],
        ['mysql@8.0', 'mysql@8.0'],
        ['mysql@8.0', 'mysql@9.9'],
        ['redis@actual', 'redis@actual'],
      ] as const) {
        await expect(e.plan('tienda', o, d)).rejects.toMatchObject({ codigo: 'bd.env_instancias' });
      }
    });
  });
});
