import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  baseDeWpConfig,
  leerBaseDeclarada,
  relacionarBases,
  type InstanciaSql,
} from '../src/bd/relacionProyectos';
import { carpetaTemporal } from './temporales';

async function carpeta(archivos: Record<string, string>): Promise<string> {
  const c = join(await carpetaTemporal('pel-relbd-'), 'Proyecto Ñ');
  await mkdir(c, { recursive: true });
  for (const [n, t] of Object.entries(archivos)) await writeFile(join(c, n), t, 'utf8');
  return c;
}

const MYSQL: InstanciaSql = {
  id: 'mysql',
  servicio: 'mysql',
  puerto: 3306,
  encendida: true,
  predeterminada: true,
};
const PG: InstanciaSql = {
  id: 'postgresql',
  servicio: 'postgresql',
  puerto: 5432,
  encendida: false,
  predeterminada: true,
};

describe('base declarada por el proyecto (solo lectura, sin clave)', () => {
  it('Laravel: DB_CONNECTION, DB_DATABASE, DB_HOST y DB_PORT del .env', async () => {
    const c = await carpeta({
      '.env':
        'DB_CONNECTION=mysql\nDB_HOST=127.0.0.1\nDB_PORT=3306\nDB_DATABASE=tienda\nDB_USERNAME=tienda\nDB_PASSWORD=secreta\n',
    });
    const b = await leerBaseDeclarada(c);
    expect(b).toEqual({
      motor: 'mysql',
      nombre: 'tienda',
      host: '127.0.0.1',
      puerto: 3306,
      origen: '.env',
    });
    expect(JSON.stringify(b)).not.toContain('secreta');
  });

  it('Symfony: DATABASE_URL de .env.local por encima de .env', async () => {
    const c = await carpeta({
      '.env': 'DATABASE_URL="mysql://app:x@127.0.0.1:3306/vieja"\n',
      '.env.local':
        'DATABASE_URL="postgresql://app:clave@127.0.0.1:5433/blog_sf?serverVersion=16"\n',
    });
    const b = await leerBaseDeclarada(c);
    expect(b).toMatchObject({ motor: 'postgresql', nombre: 'blog_sf', puerto: 5433 });
    expect(JSON.stringify(b)).not.toContain('clave');
  });

  it('WordPress: DB_NAME y DB_HOST (con puerto) de wp-config.php; DB_PASSWORD no se lee', async () => {
    const c = await carpeta({
      'wp-config.php': `<?php\ndefine( 'DB_NAME', 'wp_blog' );\ndefine( 'DB_USER', 'root' );\ndefine( 'DB_PASSWORD', 'muysecreta' );\ndefine( 'DB_HOST', 'localhost:3307' );\n`,
    });
    const b = await leerBaseDeclarada(c);
    expect(b).toEqual({
      motor: 'mysql',
      nombre: 'wp_blog',
      host: 'localhost',
      puerto: 3307,
      origen: 'wp-config.php',
    });
    expect(JSON.stringify(b)).not.toContain('muysecreta');
    expect(baseDeWpConfig(`define("DB_NAME", "x");`)).toMatchObject({ nombre: 'x', puerto: null });
  });

  it('sin base: ni .env con base ni wp-config.php', async () => {
    expect(await leerBaseDeclarada(await carpeta({ 'index.html': '' }))).toBeNull();
    expect(await leerBaseDeclarada(await carpeta({ '.env': 'APP_NAME=x\n' }))).toBeNull();
  });
});

describe('relación proyecto ↔ base', () => {
  const listar = async (id: string) =>
    id === 'mysql'
      ? [
          { nombre: 'tienda', tamanoBytes: 2048 },
          { nombre: 'otra', tamanoBytes: 10 },
        ]
      : [];

  it('existe, no existe, apagado, externa, sin servidor y sin base', async () => {
    const carpetas: Record<string, Awaited<ReturnType<typeof leerBaseDeclarada>>> = {
      a: { motor: 'mysql', nombre: 'Tienda', host: '127.0.0.1', puerto: 3306, origen: '.env' },
      b: { motor: 'mysql', nombre: 'no_hay', host: null, puerto: null, origen: '.env' },
      c: { motor: 'postgresql', nombre: 'pg', host: null, puerto: null, origen: '.env' },
      d: { motor: 'mysql', nombre: 'prod', host: 'db.empresa.com', puerto: 3306, origen: '.env' },
      e: { motor: 'mysql', nombre: 'x', host: null, puerto: 3399, origen: '.env' },
      f: null,
    };
    let listados = 0;
    const r = await relacionarBases(
      Object.keys(carpetas).map((id) => ({ id, carpeta: id })),
      {
        leerBase: async (c) => carpetas[c] ?? null,
        instancias: async () => [MYSQL, PG],
        listar: async (id) => {
          listados++;
          return listar(id);
        },
      },
    );
    const por = Object.fromEntries(r.map((x) => [x.sitioId, x]));
    expect(por.a).toMatchObject({
      estado: 'existe',
      tamanoBytes: 2048,
      instancia: { id: 'mysql' },
    });
    expect(por.b).toMatchObject({ estado: 'no_existe', tamanoBytes: null });
    expect(por.c).toMatchObject({ estado: 'apagado', instancia: { id: 'postgresql' } });
    expect(por.d).toMatchObject({ estado: 'externa', instancia: null });
    expect(por.e).toMatchObject({ estado: 'sin_servidor' });
    expect(por.f).toMatchObject({ estado: 'sin_base', base: null });
    // Cada servidor encendido se lista una sola vez.
    expect(listados).toBe(1);
  });

  it('un proyecto «mysql» lo sirve MariaDB si es lo que hay en ese puerto', async () => {
    const r = await relacionarBases([{ id: 's', carpeta: 's' }], {
      leerBase: async () => ({
        motor: 'mysql',
        nombre: 'tienda',
        host: 'localhost',
        puerto: 3307,
        origen: '.env',
      }),
      instancias: async () => [
        MYSQL,
        { id: 'mariadb', servicio: 'mariadb', puerto: 3307, encendida: true, predeterminada: true },
      ],
      listar: async (id) => (id === 'mariadb' ? [{ nombre: 'tienda', tamanoBytes: 5 }] : []),
    });
    expect(r[0]).toMatchObject({ estado: 'existe', instancia: { id: 'mariadb' } });
  });
});
