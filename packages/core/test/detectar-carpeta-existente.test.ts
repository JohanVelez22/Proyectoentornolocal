import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { baseDelEnv, detectarProyecto } from '../src/proyectos/detectar';
import { nombreBase } from '../src/proyectos/pasos/comun';
import { recetaPorDefecto } from '../src/proyectos/recetas';
import { carpetaTemporal } from './temporales';

/** Carpeta de proyecto falsa con los archivos dados (ruta relativa → contenido). */
async function proyecto(archivos: Record<string, string>): Promise<string> {
  const base = join(await carpetaTemporal('pel-carpeta-'), 'Mi Proyecto Ñandú');
  for (const [rel, contenido] of Object.entries(archivos)) {
    const ruta = join(base, rel);
    await mkdir(dirname(ruta), { recursive: true });
    await writeFile(ruta, contenido, 'utf8');
  }
  return base;
}

describe('proyecto existente desde una carpeta', () => {
  it('Symfony se sirve desde public/ (no la raíz con .env y config/) y sin pasos de Artisan', async () => {
    const c = await proyecto({
      'bin/console': '#!/usr/bin/env php',
      'public/index.php': '<?php',
      'composer.json': JSON.stringify({
        require: { php: '>=8.2', 'symfony/framework-bundle': '7.1.*' },
      }),
      '.env':
        'APP_ENV=dev\nDATABASE_URL="mysql://app:clave@127.0.0.1:3306/tienda_sf?serverVersion=8.0"\n',
    });
    const det = await detectarProyecto(c, { pgvector: false });
    expect(det).toMatchObject({ tipo: 'laravel', framework: 'symfony', php: '8.2' });
    expect(det.baseEnv).toBe('tienda_sf');
    const tipos = recetaPorDefecto(det).map((p) => p.tipo);
    expect(tipos).toContain('composer-install');
    expect(tipos).not.toContain('key-generate');
    expect(tipos).not.toContain('migrar');
    expect(tipos).not.toContain('storage-link');
    const bd = recetaPorDefecto(det).find((p) => p.tipo === 'bd-crear');
    expect(bd?.args).toMatchObject({ motor: 'mysql', base: 'tienda_sf' });
  });

  it('otro front controller en public/ (Slim) también se sirve desde public/', async () => {
    const c = await proyecto({
      'public/index.php': '<?php',
      'composer.json': JSON.stringify({ require: { 'slim/slim': '^4' } }),
    });
    const det = await detectarProyecto(c, { pgvector: false });
    expect(det).toMatchObject({ tipo: 'laravel', framework: 'php-public' });
  });

  it('PHP con index.php en la raíz sigue siendo «personalizado»', async () => {
    const c = await proyecto({ 'index.php': '<?php', 'public/index.php': '<?php' });
    expect((await detectarProyecto(c, { pgvector: false })).tipo).toBe('personalizado');
  });

  it('Laravel con .env propio: la base de la receta es la de DB_DATABASE, no la del dominio', async () => {
    const c = await proyecto({
      artisan: '',
      'composer.json': JSON.stringify({ require: { php: '^8.3' } }),
      '.env.example': 'DB_CONNECTION=mysql\nDB_DATABASE=laravel\n',
      '.env': 'DB_CONNECTION=mysql\nDB_DATABASE="erp_produccion"\n',
    });
    const det = await detectarProyecto(c, { pgvector: false });
    expect(det.baseEnv).toBe('erp_produccion');
    expect(recetaPorDefecto(det).find((p) => p.tipo === 'bd-crear')?.args).toMatchObject({
      base: 'erp_produccion',
    });
  });

  it('sin .env (solo el de ejemplo) la base sale del dominio, como antes', async () => {
    const c = await proyecto({
      artisan: '',
      '.env.example': 'DB_CONNECTION=mysql\nDB_DATABASE=laravel\n',
    });
    const det = await detectarProyecto(c, { pgvector: false });
    expect(det.baseEnv).toBeNull();
    expect(recetaPorDefecto(det).find((p) => p.tipo === 'bd-crear')?.args).toEqual({
      motor: 'mysql',
    });
  });

  it('un nombre de base raro en el .env no se usa', async () => {
    const c = await proyecto({ '.env': 'DB_DATABASE=../../etc\n' });
    expect(await baseDelEnv(c)).toBeNull();
    const d = await proyecto({ '.env': 'DATABASE_URL=postgresql://u:p@localhost/%E0%A4\n' });
    expect(await baseDelEnv(d)).toBeNull();
  });

  it('el nombre de la base sin extensión, sea cual sea', () => {
    expect(nombreBase({ dominio: 'tienda.test' })).toBe('tienda');
    expect(nombreBase({ dominio: 'mi-tienda.local' })).toBe('mi_tienda');
    expect(nombreBase({ dominio: 'blog.localhost' })).toBe('blog');
    expect(nombreBase({ dominio: 'api.tienda.dev' })).toBe('api_tienda');
  });
});
