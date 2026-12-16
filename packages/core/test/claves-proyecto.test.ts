import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { clavesDeProyectos, coincideNativa, huellaNativa } from '../src/bd/clavesProyecto';

let raiz: string;
beforeEach(() => {
  raiz = mkdtempSync(path.join(tmpdir(), 'wolf-claves-'));
});
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

function proyecto(nombre: string, archivos: Record<string, string>): { carpeta: string } {
  const carpeta = path.join(raiz, nombre);
  mkdirSync(carpeta);
  for (const [a, t] of Object.entries(archivos)) writeFileSync(path.join(carpeta, a), t);
  return { carpeta };
}

describe('claves con que los proyectos entran en una base', () => {
  it('lee .env, .env.local, DATABASE_URL y wp-config.php, solo de los proyectos de esa base', async () => {
    const sitios = [
      proyecto('laravel', {
        '.env': 'DB_CONNECTION=mysql\nDB_DATABASE=tienda\nDB_USERNAME=u\nDB_PASSWORD="a b#1"\n',
        '.env.local': 'DB_PASSWORD=local-2\n',
      }),
      proyecto('symfony', { '.env': 'DATABASE_URL=mysql://u:p%40ss@127.0.0.1:3306/tienda\n' }),
      proyecto('wp', {
        'wp-config.php': "<?php define('DB_NAME', 'tienda'); define('DB_PASSWORD', 'wp-3');",
      }),
      proyecto('otra', {
        '.env': 'DB_CONNECTION=mysql\nDB_DATABASE=otra\nDB_USERNAME=u\nDB_PASSWORD=ajena\n',
      }),
      proyecto('pg', {
        '.env': 'DB_CONNECTION=pgsql\nDB_DATABASE=tienda\nDB_USERNAME=u\nDB_PASSWORD=pg\n',
      }),
      { carpeta: path.join(raiz, 'no-existe') },
    ];
    expect((await clavesDeProyectos(sitios, 'tienda')).sort()).toEqual(
      ['a b#1', 'local-2', 'p@ss', 'wp-3'].sort(),
    );
  });

  it('reconoce la huella antigua y solo acepta su clave', () => {
    // Valor conocido de MySQL: PASSWORD('password').
    const huella = '*2470C0C06DEE42FD1618BB99005ADCA2EC9D1E19';
    expect(
      huellaNativa(
        `CREATE USER \`u\`@\`%\` IDENTIFIED WITH 'mysql_native_password' AS '${huella}'`,
      ),
    ).toBe(huella);
    expect(coincideNativa('password', huella)).toBe(true);
    expect(coincideNativa('Password', huella)).toBe(false);
    expect(
      huellaNativa("CREATE USER `u`@`%` IDENTIFIED WITH 'caching_sha2_password' AS 0x2441"),
    ).toBeNull();
    expect(huellaNativa(null)).toBeNull();
  });
});
