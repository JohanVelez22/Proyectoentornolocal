import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  carpetaDbeaver,
  descifrarDbeaver,
  herramientasPgAdmin,
  lineaPgpass,
  prepararDbeaver,
  registrarEnPgAdmin,
  type ConexionCliente,
} from '../src/bd/clientesVisuales';
import { carpetaTemporal } from './temporales';

const PG: ConexionCliente = {
  id: 'postgresql@17',
  motor: 'postgresql',
  version: '17',
  puerto: 5432,
  usuario: 'postgres',
  clave: 'a:b\\c',
};
const MY: ConexionCliente = {
  id: 'mysql@8.4',
  motor: 'mysql',
  version: '8.4',
  puerto: 3306,
  usuario: 'root',
  clave: 'secreta',
};
let dir: string;
const restringir = vi.fn((): Promise<boolean> => Promise.resolve(true));
beforeEach(async () => {
  dir = await carpetaTemporal('pel-clientes-');
  restringir.mockReset().mockResolvedValue(true);
});

describe('DBeaver', () => {
  const claves = async () =>
    descifrarDbeaver(await readFile(path.join(dir, 'credentials-config-wolfcore.json')));
  const fuentes = async () =>
    JSON.parse(await readFile(path.join(dir, 'data-sources-wolfcore.json'), 'utf8')) as {
      connections: Record<string, { configuration: Record<string, unknown>; color?: string }>;
    };

  it('deja las conexiones listas y no toca las del usuario', async () => {
    const suyo = path.join(dir, 'data-sources.json');
    await writeFile(suyo, 'MIO');
    expect(await prepararDbeaver(dir, [PG, MY], [PG.id, MY.id], { restringir })).toBe(2);
    expect(await readFile(suyo, 'utf8')).toBe('MIO');
    const f = await fuentes();
    expect(f.connections['wolfcore-postgresql@17']?.configuration.url).toBe(
      'jdbc:postgresql://127.0.0.1:5432/postgres',
    );
    expect(f.connections['wolfcore-mysql@8.4']?.configuration.properties).toEqual({
      allowPublicKeyRetrieval: 'true',
    });
    expect((await claves())['wolfcore-postgresql@17']).toEqual({
      '#connection': { user: 'postgres', password: 'a:b\\c' },
    });
    expect(JSON.stringify(f)).not.toContain('secreta');
  });

  it('conserva la apagada, quita la desinstalada y respeta los ajustes del usuario', async () => {
    await prepararDbeaver(dir, [PG, MY], [PG.id, MY.id], { restringir });
    const f = await fuentes();
    f.connections['wolfcore-postgresql@17']!.color = '#123456';
    await writeFile(path.join(dir, 'data-sources-wolfcore.json'), JSON.stringify(f));
    await prepararDbeaver(dir, [{ ...PG, puerto: 5433 }], [PG.id, MY.id], { restringir });
    const g = await fuentes();
    expect(Object.keys(g.connections)).toHaveLength(2);
    expect(g.connections['wolfcore-postgresql@17']).toMatchObject({
      color: '#123456',
      configuration: { port: '5433' },
    });
    await prepararDbeaver(dir, [PG], [PG.id], { restringir });
    expect(Object.keys((await fuentes()).connections)).toEqual(['wolfcore-postgresql@17']);
    expect(Object.keys(await claves())).toEqual(['wolfcore-postgresql@17']);
  });

  it('si no puede proteger el archivo, no escribe la contraseña', async () => {
    restringir.mockResolvedValue(false);
    await expect(prepararDbeaver(dir, [PG], [PG.id], { restringir })).rejects.toThrow('proteger');
    expect(existsSync(path.join(dir, 'credentials-config-wolfcore.json'))).toBe(false);
  });

  it('usa la carpeta de datos de cada sistema', () => {
    expect(carpetaDbeaver('win32', 'C:\\U', { APPDATA: 'C:\\U\\R' })).toBe(
      'C:\\U\\R\\DBeaverData\\workspace6\\General\\.dbeaver',
    );
    expect(carpetaDbeaver('darwin', '/Users/a', {})).toBe(
      '/Users/a/Library/DBeaverData/workspace6/General/.dbeaver',
    );
    expect(carpetaDbeaver('linux', '/home/a', {})).toBe(
      '/home/a/.local/share/DBeaverData/workspace6/General/.dbeaver',
    );
  });
});

describe('pgAdmin', () => {
  it('escapa los dos puntos y la barra en el passfile', () => {
    expect(lineaPgpass(PG)).toBe('127.0.0.1:5432:*:postgres:a\\:b\\\\c');
  });

  it('registra una sola vez y la contraseña nunca va en los argumentos ni en la lista', async () => {
    let lista = '';
    const correr = vi.fn(async (args: string[]) => {
      if (args[0] === 'load-servers') lista = await readFile(args[1]!, 'utf8');
      return 0;
    });
    const d = { carpeta: dir, correr, restringir };
    expect(await registrarEnPgAdmin([PG, MY], d)).toBe(1);
    expect(correr.mock.calls.map((c) => c[0][0])).toEqual(['setup-db', 'load-servers']);
    expect(JSON.stringify(correr.mock.calls)).not.toContain('a:b');
    expect(lista).toContain('"Port": 5432');
    expect(lista).not.toContain('a:b');
    expect(await registrarEnPgAdmin([PG], d)).toBe(0);
    expect(correr).toHaveBeenCalledTimes(2);
  });

  it('si pgAdmin falla, lo intenta de nuevo la próxima vez', async () => {
    await mkdir(dir, { recursive: true });
    const correr = vi.fn((): Promise<number> => Promise.resolve(1));
    const d = { carpeta: dir, correr, restringir };
    await expect(registrarEnPgAdmin([PG], d)).rejects.toThrow('setup-db');
    correr.mockResolvedValue(0);
    expect(await registrarEnPgAdmin([PG], d)).toBe(1);
  });

  it('encuentra su Python en Windows y macOS', () => {
    expect(
      herramientasPgAdmin('win32', 'C:\\pg\\pgsql\\pgAdmin 4\\runtime\\pgAdmin4.exe').setup,
    ).toBe('C:\\pg\\pgsql\\pgAdmin 4\\web\\setup.py');
    expect(
      herramientasPgAdmin('darwin', '/Applications/pgAdmin 4.app/Contents/MacOS/pgAdmin 4').setup,
    ).toBe('/Applications/pgAdmin 4.app/Contents/Resources/web/setup.py');
  });
});
