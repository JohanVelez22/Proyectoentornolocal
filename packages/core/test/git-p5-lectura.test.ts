import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Git } from '../src/git/git';
import {
  interpretarLog,
  interpretarRamas,
  interpretarRefs,
  interpretarStatusZ,
  SEP_CAMPO,
  SEP_REGISTRO,
} from '../src/git/lectura';
import { carpetaTemporal } from './temporales';

const H1 = 'a'.repeat(40);
const H2 = 'b'.repeat(40);
const H3 = 'c'.repeat(40);

describe('interpretación de la salida de git (P5)', () => {
  it('interpretarRefs separa HEAD, ramas locales, remotas y etiquetas (sin origin/HEAD)', () => {
    expect(interpretarRefs('HEAD -> main, origin/main, origin/HEAD, tag: v1.0, feature')).toEqual([
      { tipo: 'head', nombre: 'HEAD' },
      { tipo: 'local', nombre: 'main' },
      { tipo: 'remota', nombre: 'origin/main' },
      { tipo: 'etiqueta', nombre: 'v1.0' },
      { tipo: 'local', nombre: 'feature' },
    ]);
    expect(interpretarRefs('HEAD')).toEqual([{ tipo: 'head', nombre: 'HEAD' }]);
    expect(interpretarRefs('upstream/dev', ['origin', 'upstream'])).toEqual([
      { tipo: 'remota', nombre: 'upstream/dev' },
    ]);
  });

  it('interpretarLog lee hash, padres, autor, fecha, refs y un asunto con caracteres raros', () => {
    const reg = (id: string, padres: string, deco: string, asunto: string): string =>
      [id, padres, 'Jóhan', '2026-12-01T10:00:00+01:00', deco, asunto].join(SEP_CAMPO) +
      SEP_REGISTRO;
    const salida = `${reg(H3, `${H1} ${H2}`, 'HEAD -> main', 'Merge «rama» | 100%')}\n${reg(H2, H1, '', 'b')}\n${reg(H1, '', 'tag: v1', 'a')}\n`;
    const c = interpretarLog(salida);
    expect(c).toHaveLength(3);
    expect(c[0]).toMatchObject({
      id: H3,
      corto: 'ccccccc',
      padres: [H1, H2],
      autor: 'Jóhan',
      asunto: 'Merge «rama» | 100%',
    });
    expect(c[2]!.padres).toEqual([]);
    expect(c[2]!.refs).toEqual([{ tipo: 'etiqueta', nombre: 'v1' }]);
    // Un registro sin hash válido se descarta.
    expect(interpretarLog(`zzz${SEP_CAMPO}${SEP_REGISTRO}`)).toEqual([]);
  });

  it('interpretarRamas lee la rama actual, su upstream y adelante/atrás/desaparecida', () => {
    const s = [
      ['main', '*', 'origin/main', 'ahead 2, behind 1'],
      ['vieja', ' ', 'origin/vieja', 'gone'],
      ['local', ' ', '', ''],
    ]
      .map((x) => x.join(SEP_CAMPO))
      .join('\n');
    expect(interpretarRamas(s)).toEqual([
      {
        nombre: 'main',
        actual: true,
        upstream: 'origin/main',
        adelante: 2,
        atras: 1,
        desaparecida: false,
      },
      {
        nombre: 'vieja',
        actual: false,
        upstream: 'origin/vieja',
        adelante: 0,
        atras: 0,
        desaparecida: true,
      },
      {
        nombre: 'local',
        actual: false,
        upstream: null,
        adelante: 0,
        atras: 0,
        desaparecida: false,
      },
    ]);
  });

  it('interpretarStatusZ separa preparados, sin preparar, sin seguir y conflictos (rutas con espacios)', () => {
    const z = [
      '# branch.oid ' + H1,
      '# branch.head main',
      '1 M. N... 100644 100644 100644 ' + H1 + ' ' + H2 + ' src/a b.ts',
      '1 .M N... 100644 100644 100644 ' + H1 + ' ' + H1 + ' léame.md',
      '1 MM N... 100644 100644 100644 ' + H1 + ' ' + H2 + ' ambos.txt',
      '2 R. N... 100644 100644 100644 ' + H1 + ' ' + H1 + ' R100 nuevo.txt',
      'viejo.txt',
      'u UU N... 100644 100644 100644 100644 ' + H1 + ' ' + H2 + ' ' + H3 + ' choque.txt',
      '? sin seguir.txt',
      '',
    ].join('\0');
    const r = interpretarStatusZ(z);
    expect(r.rama).toBe('main');
    expect(r.cambios).toEqual([
      { ruta: 'src/a b.ts', zona: 'preparado', estado: 'M' },
      { ruta: 'léame.md', zona: 'sinPreparar', estado: 'M' },
      { ruta: 'ambos.txt', zona: 'preparado', estado: 'M' },
      { ruta: 'ambos.txt', zona: 'sinPreparar', estado: 'M' },
      { ruta: 'nuevo.txt', zona: 'preparado', estado: 'R', origen: 'viejo.txt' },
      { ruta: 'choque.txt', zona: 'conflicto', estado: 'U' },
      { ruta: 'sin seguir.txt', zona: 'sinSeguir', estado: '?' },
    ]);
  });
});

/* ───────────── Con git real, aislado de la configuración del usuario ───────────── */

const hayGit = spawnSync('git', ['--version'], { windowsHide: true }).status === 0;

// Nunca la configuración real: global en un archivo temporal y sin la del sistema.
const previo = {
  global: process.env.GIT_CONFIG_GLOBAL,
  sistema: process.env.GIT_CONFIG_NOSYSTEM,
};
let configTemporal = '';
beforeAll(() => {
  configTemporal = mkdtempSync(path.join(tmpdir(), 'pel-gitcfg-'));
  const archivo = path.join(configTemporal, 'gitconfig');
  writeFileSync(
    archivo,
    '[user]\n\tname = Prueba\n\temail = prueba@example.com\n[init]\n\tdefaultBranch = main\n',
  );
  process.env.GIT_CONFIG_GLOBAL = archivo;
  process.env.GIT_CONFIG_NOSYSTEM = '1';
});
afterAll(() => {
  if (previo.global === undefined) delete process.env.GIT_CONFIG_GLOBAL;
  else process.env.GIT_CONFIG_GLOBAL = previo.global;
  if (previo.sistema === undefined) delete process.env.GIT_CONFIG_NOSYSTEM;
  else process.env.GIT_CONFIG_NOSYSTEM = previo.sistema;
  rmSync(configTemporal, { recursive: true, force: true });
});

const correr = (cwd: string, ...args: string[]): string => {
  const r = spawnSync('git', args, { cwd, windowsHide: true, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
};
const escribir = (cwd: string, archivo: string, contenido: string): void => {
  mkdirSync(path.dirname(path.join(cwd, archivo)), { recursive: true });
  writeFileSync(path.join(cwd, archivo), contenido);
};
const commit = (cwd: string, archivo: string, contenido: string): void => {
  escribir(cwd, archivo, contenido);
  correr(cwd, 'add', '-A');
  correr(cwd, 'commit', '-q', '-m', archivo);
};

describe.skipIf(!hayGit)(
  'Git real: diagrama, cambios, diff y vista previa (P5)',
  { timeout: 60_000 },
  () => {
    async function preparar(): Promise<{ trabajo: string; otro: string }> {
      const dir = await carpetaTemporal('pel-p5-');
      const remoto = path.join(dir, 'remoto.git');
      correr(dir, 'init', '-q', '--bare', '-b', 'main', remoto);
      const otro = path.join(dir, 'otro');
      correr(dir, 'clone', '-q', remoto, otro);
      correr(otro, 'checkout', '-q', '-b', 'main');
      commit(otro, 'README.md', 'hola\n');
      correr(otro, 'push', '-q', '-u', 'origin', 'main');
      const trabajo = path.join(dir, 'trabajo');
      correr(dir, 'clone', '-q', remoto, trabajo);
      return { trabajo, otro };
    }

    it('grafo: commits de todas las ramas, la fusión con dos padres, HEAD y el upstream', async () => {
      const { trabajo } = await preparar();
      correr(trabajo, 'switch', '-q', '-c', 'tema');
      commit(trabajo, 'tema.txt', 't\n');
      correr(trabajo, 'switch', '-q', 'main');
      commit(trabajo, 'main.txt', 'm\n');
      correr(trabajo, 'merge', '-q', '--no-ff', '-m', 'fusion', 'tema');
      const g = await new Git().grafo(trabajo);
      expect(g.ramaActual).toBe('main');
      expect(g.cabeza).toMatch(/^[0-9a-f]{40}$/);
      expect(g.commits[0]!.id).toBe(g.cabeza);
      expect(g.commits[0]!.padres).toHaveLength(2);
      expect(g.commits[0]!.refs).toContainEqual({ tipo: 'head', nombre: 'HEAD' });
      const remota = g.commits.find((c) => c.refs.some((r) => r.tipo === 'remota'));
      expect(remota?.refs).toContainEqual({ tipo: 'remota', nombre: 'origin/main' });
      const main = g.ramas.find((r) => r.nombre === 'main')!;
      expect(main).toMatchObject({ actual: true, upstream: 'origin/main', adelante: 3, atras: 0 });
      expect(g.truncado).toBe(false);
      // Tope de commits.
      const corto = await new Git().grafo(trabajo, 2);
      expect(corto.commits).toHaveLength(2);
      expect(corto.truncado).toBe(true);
    });

    it('grafo de un repositorio sin commits: vacío y sin error', async () => {
      const dir = await carpetaTemporal('pel-p5-vacio-');
      correr(dir, 'init', '-q');
      const g = await new Git().grafo(dir);
      expect(g.commits).toEqual([]);
      expect(g.cabeza).toBeNull();
    });

    it('cambios y diff: preparado, sin preparar y sin seguir; .env sin contenido; ruta ajena rechazada', async () => {
      const { trabajo } = await preparar();
      escribir(trabajo, 'README.md', 'hola\nmundo\n');
      escribir(trabajo, 'nuevo.txt', 'línea nueva\nclave=ghp_' + 'A'.repeat(36) + '\n');
      escribir(trabajo, 'prep.txt', 'p\n');
      escribir(trabajo, '.env', 'DB_PASSWORD=muysecreta\n');
      correr(trabajo, 'add', 'prep.txt');
      const git = new Git();
      const c = await git.cambios(trabajo);
      expect(c.rama).toBe('main');
      expect(c.cambios).toEqual(
        expect.arrayContaining([
          { ruta: 'README.md', zona: 'sinPreparar', estado: 'M' },
          { ruta: 'prep.txt', zona: 'preparado', estado: 'A' },
          { ruta: 'nuevo.txt', zona: 'sinSeguir', estado: '?' },
          { ruta: '.env', zona: 'sinSeguir', estado: '?' },
        ]),
      );
      const d1 = await git.diffArchivo(trabajo, 'README.md', 'sinPreparar');
      expect(d1.diff).toContain('+mundo');
      const d2 = await git.diffArchivo(trabajo, 'prep.txt', 'preparado');
      expect(d2.diff).toContain('+p');
      const d3 = await git.diffArchivo(trabajo, 'nuevo.txt', 'sinSeguir');
      expect(d3.diff).toContain('+línea nueva');
      // El token del archivo nuevo sale enmascarado.
      expect(d3.diff).not.toContain('A'.repeat(36));
      const env = await git.diffArchivo(trabajo, '.env', 'sinSeguir');
      expect(env).toMatchObject({ sensible: true, diff: '' });
      // Nada fuera de la lista: ni rutas con .. ni archivos sin cambios.
      await expect(
        git.diffArchivo(trabajo, '../otro/README.md', 'sinSeguir'),
      ).rejects.toMatchObject({
        codigo: 'git.ruta_sin_cambios',
      });
      await expect(git.diffArchivo(trabajo, 'README.md', 'preparado')).rejects.toMatchObject({
        codigo: 'git.ruta_sin_cambios',
      });
    });

    it('previaTraer muestra los entrantes sin avanzar; traerCambios con destino avanza justo hasta él', async () => {
      const { trabajo, otro } = await preparar();
      commit(otro, 'uno.txt', '1\n');
      commit(otro, 'dos.txt', '2\n');
      correr(otro, 'push', '-q');
      const git = new Git();
      const antes = correr(trabajo, 'rev-parse', 'HEAD').trim();
      const p = await git.previaTraer(trabajo);
      expect(p.estado).toBe('avance');
      expect(p.atras).toBe(2);
      expect(p.entrantes.map((e) => e.asunto)).toEqual(['dos.txt', 'uno.txt']);
      expect(p.upstream).toBe('origin/main');
      // La vista previa no tocó la rama.
      expect(correr(trabajo, 'rev-parse', 'HEAD').trim()).toBe(antes);
      // Mientras tanto llega otro commit: se trae solo lo revisado.
      commit(otro, 'tres.txt', '3\n');
      correr(otro, 'push', '-q');
      correr(trabajo, 'fetch', '-q');
      const r = await git.traerCambios(trabajo, { destino: p.destino! });
      expect(r.actualizado).toBe(true);
      expect(correr(trabajo, 'rev-parse', 'HEAD').trim()).toBe(p.destino);
      // Un destino que no es del remoto se rechaza.
      await expect(git.traerCambios(trabajo, { destino: 'f'.repeat(40) })).rejects.toMatchObject({
        codigo: 'git.destino_invalido',
      });
      await expect(git.traerCambios(trabajo, { destino: 'no-es-hash' })).rejects.toMatchObject({
        codigo: 'git.destino_invalido',
      });
    });

    it('previaTraer avisa de cambios locales y de divergencia sin tocar nada', async () => {
      const { trabajo, otro } = await preparar();
      commit(otro, 'remoto.txt', 'r\n');
      correr(otro, 'push', '-q');
      escribir(trabajo, 'README.md', 'cambiado\n');
      const git = new Git();
      expect((await git.previaTraer(trabajo)).estado).toBe('cambios_locales');
      correr(trabajo, 'checkout', '-q', '--', 'README.md');
      commit(trabajo, 'local.txt', 'l\n');
      const p = await git.previaTraer(trabajo);
      expect(p.estado).toBe('divergida');
      await expect(git.traerCambios(trabajo, { destino: p.destino! })).rejects.toMatchObject({
        codigo: 'git.divergencia',
      });
    });

    it('un archivo sin seguir que el avance pisaría da un mensaje claro y no toca nada', async () => {
      const { trabajo, otro } = await preparar();
      commit(otro, 'choca.txt', 'remoto\n');
      correr(otro, 'push', '-q');
      escribir(trabajo, 'choca.txt', 'local sin seguir\n');
      const e = await new Git().traerCambios(trabajo).catch((x: unknown) => x);
      expect(e).toMatchObject({ codigo: 'git.sin_seguir_pisados' });
    });

    it('sin rama remota: estado sin_upstream, sin fetch', async () => {
      const dir = await carpetaTemporal('pel-p5-solo-');
      correr(dir, 'init', '-q');
      commit(dir, 'a.txt', 'a\n');
      expect((await new Git().previaTraer(dir)).estado).toBe('sin_upstream');
    });
  },
);
