import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { serviciosDeCarpeta, serviciosDeSitios } from '../src/topologia/serviciosSitios';
import { carpetaTemporal } from './temporales';

describe('servicios que usa cada proyecto (vista «Diagrama»)', () => {
  it('lee .env (con .env.local por encima): base, Redis y correo; solo ids, sin tocar nada', async () => {
    const d = await carpetaTemporal('pel-topo-');
    const env =
      'DB_CONNECTION=mariadb\nDB_PASSWORD=secreto\nREDIS_HOST=127.0.0.1\nMAIL_HOST=127.0.0.1\n';
    await writeFile(path.join(d, '.env'), env);
    await writeFile(path.join(d, '.env.local'), 'DB_CONNECTION=pgsql\n');
    expect(await serviciosDeCarpeta(d)).toEqual(['postgresql', 'redis', 'mailpit']);
    expect(await readFile(path.join(d, '.env'), 'utf8')).toBe(env);
  });

  it('sin .env usa el ejemplo; sin nada, ninguno; una carpeta que no existe no rompe el resto', async () => {
    const a = await carpetaTemporal('pel-topo-');
    await writeFile(
      path.join(a, '.env.example'),
      'DB_CONNECTION=mysql\nMAIL_MAILER=log\nMAIL_HOST=x\n',
    );
    const b = await carpetaTemporal('pel-topo-');
    expect(
      await serviciosDeSitios([
        { id: 'a', carpeta: a },
        { id: 'b', carpeta: b },
        { id: 'c', carpeta: path.join(b, 'no-existe') },
      ]),
    ).toEqual({ a: ['mysql'], b: [], c: [] });
  });

  it('sin motor en el .env lo saca de CodeIgniter 3, WordPress o las dependencias de Node', async () => {
    const ci = await carpetaTemporal('pel-topo-');
    await mkdir(path.join(ci, 'application', 'config'), { recursive: true });
    await writeFile(path.join(ci, '.env'), 'DB_HOST=localhost\n');
    await writeFile(
      path.join(ci, 'application', 'config', 'database.php'),
      "<?php $db['default'] = array('dbdriver' => 'postgre');",
    );
    const wp = await carpetaTemporal('pel-topo-');
    await writeFile(path.join(wp, 'wp-config.php'), '<?php');
    const node = await carpetaTemporal('pel-topo-');
    await writeFile(
      path.join(node, 'package.json'),
      '{"dependencies":{"mongoose":"8","ioredis":"5"}}',
    );
    expect(await serviciosDeCarpeta(ci)).toEqual(['postgresql']);
    expect(await serviciosDeCarpeta(wp)).toEqual(['mysql']);
    expect(await serviciosDeCarpeta(node)).toEqual(['mongodb', 'redis']);
  });
});
