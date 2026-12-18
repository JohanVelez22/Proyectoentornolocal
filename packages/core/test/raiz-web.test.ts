import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { detectarProyecto } from '../src/proyectos/detectar';
import { generadorCli, IDS_PLANTILLA_CLI } from '../src/proyectos/generadores/cli';
import { raicesWeb, ubicarProyecto } from '../src/proyectos/raizWeb';
import { detectarSitio } from '../src/sitios/detectar';
import { raizDeSitio, raizWebValida, SitioSchema } from '../src/tipos';

let base: string;
beforeEach(() => {
  base = mkdtempSync(path.join(os.tmpdir(), 'raiz-web-'));
});
afterEach(() => rmSync(base, { recursive: true, force: true }));

/** Crea los archivos (vacíos o con `{}`) y devuelve la ruta de la carpeta base. */
function crear(...archivos: string[]): void {
  for (const a of archivos) {
    const f = path.join(base, a);
    mkdirSync(path.dirname(f), { recursive: true });
    writeFileSync(f, a.endsWith('.json') ? '{}' : '');
  }
}
const en = (...p: string[]): string => path.join(base, ...p);

describe('la raíz del proyecto', () => {
  it('elegir public/ de un Laravel usa la carpeta del proyecto', async () => {
    crear('tienda/artisan', 'tienda/composer.json', 'tienda/public/index.php');
    expect(await ubicarProyecto(en('tienda', 'public'))).toEqual({
      carpeta: en('tienda'),
      motivo: 'publica',
      publica: 'public',
    });
    const d = await detectarSitio(en('tienda', 'public'));
    expect(d).toMatchObject({ tipo: 'laravel', carpeta: en('tienda'), motivoCarpeta: 'publica' });
  });

  it('un zip extraído (tienda/tienda/artisan) usa la carpeta de dentro', async () => {
    crear('zip/tienda/artisan', 'zip/tienda/public/index.php', 'doble/a/b/artisan');
    expect((await ubicarProyecto(en('zip'))).carpeta).toBe(en('zip', 'tienda'));
    expect((await ubicarProyecto(en('doble'))).carpeta).toBe(en('doble', 'a', 'b'));
  });

  it('con dudas no se mueve: varios proyectos, carpeta con su propia página o vacía', async () => {
    crear('dos/a/artisan', 'dos/b/package.json', 'propia/index.html', 'propia/x/artisan');
    mkdirSync(en('vacia'));
    for (const c of ['dos', 'propia', 'vacia']) {
      expect(await ubicarProyecto(en(c))).toEqual({
        carpeta: en(c),
        motivo: null,
        publica: null,
      });
    }
  });

  it('una carpeta «public» suelta (sin proyecto encima) se sirve tal cual', async () => {
    crear('cosas/public/index.html');
    expect((await ubicarProyecto(en('cosas', 'public'))).motivo).toBeNull();
  });
});

describe('la carpeta que se abre en el navegador', () => {
  it.each([
    ['public/index.html', 'estatico', 'public'],
    ['dist/index.html', 'estatico', 'dist'],
    ['public_html/index.php', 'personalizado', 'public_html'],
    ['htdocs/index.php', 'personalizado', 'htdocs'],
  ])('%s → %s servido desde %s', async (archivo, tipo, raizWeb) => {
    crear(archivo);
    expect(await detectarProyecto(base)).toMatchObject({ tipo, raizWeb });
  });

  it('un proyecto de Composer con web/index.php se sirve como controlador frontal', async () => {
    crear('composer.json', 'web/index.php');
    expect(await detectarProyecto(base)).toMatchObject({ tipo: 'laravel', raizWeb: 'web' });
    crear('web/core/install.php');
    expect(await detectarProyecto(base)).toMatchObject({ tipo: 'personalizado', raizWeb: 'web' });
  });

  it('con página en la raíz no se toca nada', async () => {
    crear('index.html', 'public/index.html');
    const d = await detectarProyecto(base);
    expect(d.tipo).toBe('estatico');
    expect(d.raizWeb).toBeUndefined();
    expect(await raicesWeb(base)).toEqual(['public']);
  });

  it('raizDeSitio usa la elegida, y si no la del tipo', () => {
    const s = { carpeta: 'C:\\p\\tienda\\', raizWeb: null };
    expect(raizDeSitio({ ...s, tipo: 'laravel' })).toBe('C:\\p\\tienda/public');
    expect(raizDeSitio({ ...s, tipo: 'laravel', raizWeb: 'web' })).toBe('C:\\p\\tienda/web');
    expect(raizDeSitio({ ...s, tipo: 'estatico', raizWeb: 'dist' })).toBe('C:\\p\\tienda/dist');
    expect(raizDeSitio({ ...s, tipo: 'estatico' })).toBe('C:\\p\\tienda\\');
  });

  it('nunca sale de la carpeta del proyecto', () => {
    for (const mala of ['..', '../x', 'a/../b', '/etc', 'C:/x', 'a\\b', '.git', 'a b', 'a"b', ''])
      expect(raizWebValida(mala)).toBe(false);
    const s = SitioSchema.parse({
      id: 'a',
      nombre: 'a',
      dominio: 'a.test',
      carpeta: 'C:/a',
      tipo: 'estatico',
      raizWeb: '../../Windows',
    });
    expect(s.raizWeb).toBeNull();
  });
});

describe('recetas de las plantillas con comando oficial', () => {
  it.each(IDS_PLANTILLA_CLI)('%s no repite el id de ningún paso', (id) => {
    const pasos = generadorCli(id).pasos({
      tipo: id,
      nombre: 'demo',
      carpeta: 'C:/demo',
      base: null,
      opciones: {},
    });
    expect(new Set(pasos.map((p) => p.id)).size).toBe(pasos.length);
  });
});
