/** Carpetas y repositorios que ya existían: con qué comando arranca su servidor. */
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { detectarProyecto } from '../src/proyectos/detectar';
import { recetaPorDefecto } from '../src/proyectos/recetas';
import type { ProcesoProyecto } from '../src/tipos';

let dir = '';
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'pel-arr-'));
});
afterEach(() => rm(dir, { recursive: true, force: true }));
const pon = async (archivos: Record<string, string>): Promise<void> => {
  for (const [n, t] of Object.entries(archivos)) {
    await mkdir(dirname(join(dir, n)), { recursive: true });
    await writeFile(join(dir, n), t);
  }
};
const paquete = (dep: string, scripts: Record<string, string>): Record<string, string> => ({
  'package.json': JSON.stringify({ scripts, devDependencies: { [dep]: '1' } }),
});
async function comando(): Promise<{ tipo: string; comando: string[] | undefined }> {
  const det = await detectarProyecto(dir);
  const sitio = recetaPorDefecto(det).find((p) => p.tipo === 'sitio-crear');
  const procesos = (sitio?.args?.procesos ?? []) as ProcesoProyecto[];
  return { tipo: det.tipo, comando: procesos[0]?.comando };
}

describe('arranque de un proyecto que ya existía', () => {
  const puerto = ['--port', '{puerto}', '--host', '127.0.0.1'];
  it.each([
    ['vite', { dev: 'vite' }, 'dev', puerto],
    ['vite', { dev: 'vite dev' }, 'dev', puerto],
    ['next', { dev: 'next dev --turbopack' }, 'dev', ['-p', '{puerto}', '-H', '127.0.0.1']],
    ['nuxt', { dev: 'nuxt dev' }, 'dev', puerto],
    ['astro', { dev: 'astro dev' }, 'dev', puerto],
    ['@angular/core', { start: 'ng serve' }, 'start', puerto],
  ])('%s %j', async (dep, scripts, nombre, args) => {
    await pon(paquete(dep, scripts as Record<string, string>));
    expect(await comando()).toEqual({
      tipo: 'node',
      comando: ['npm', 'run', nombre, '--', ...args],
    });
  });

  it('no pasa argumentos a un script que lanza varias cosas a la vez', async () => {
    await pon(paquete('vite', { dev: 'concurrently "vite" "node api.js"' }));
    expect((await comando()).comando).toBeUndefined();
    await pon(paquete('vite', { dev: 'vite build && vite' }));
    expect((await comando()).comando).toBeUndefined();
  });

  it('Express con Vite para los recursos sigue arrancando su servidor', async () => {
    await pon({
      'package.json': JSON.stringify({
        scripts: { start: 'node app.js', dev: 'node app.js' },
        dependencies: { express: '4', vite: '7' },
      }),
    });
    expect((await comando()).comando).toEqual(['npm', 'run', 'start']);
  });

  it('Django y Flask arrancan con su servidor y no con uvicorn', async () => {
    await pon({
      'manage.py': "os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'x.settings')\n",
      'requirements.txt': 'django\n',
    });
    const dj = await comando();
    expect(dj.tipo).toBe('fastapi');
    expect(dj.comando?.slice(1)).toEqual([
      'manage.py',
      'runserver',
      '127.0.0.1:{puerto}',
      '--noreload',
    ]);
    await rm(join(dir, 'manage.py'));
    await pon({ 'app.py': 'from flask import Flask\napp = Flask(__name__)\n' });
    expect((await comando()).comando?.slice(1, 5)).toEqual(['-m', 'flask', '--app', 'app']);
  });
});
