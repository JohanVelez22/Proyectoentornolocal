import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { Git } from '../src/git/git';
import { GuardadorGit } from '../src/git/guardarGit';
import { UnionGit, validarRama } from '../src/git/unionGit';
import { ejecutorPorDefecto } from '../src/plataforma/win';
import { carpetaTemporal } from './temporales';

/** Dos equipos y un remoto de verdad en carpetas temporales: nada sale de aquí. */
const git = (cwd: string, ...a: string[]): string => {
  const r = spawnSync('git', a, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const LINEAS = ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', ''];
const con = (cambios: Record<number, string>): string =>
  LINEAS.map((l, i) => cambios[i] ?? l).join('\n');

describe('unir y cambiar de rama (repositorios reales)', () => {
  let mio: string;
  let otro: string;
  let u: UnionGit;
  let lector: Git;
  let g: GuardadorGit;
  const poner = (r: string, ruta: string, t: string | Buffer): void =>
    writeFileSync(path.join(r, ruta), t);
  const leer = (ruta: string): string => readFileSync(path.join(mio, ruta), 'utf8');
  const guardar = (r: string, m: string): void => {
    git(r, 'add', '-A');
    git(r, 'commit', '-m', m);
  };

  beforeEach(async () => {
    const base = await carpetaTemporal('union-git-');
    const remoto = path.join(base, 'remoto.git');
    mio = path.join(base, 'mío ñ');
    otro = path.join(base, 'otro');
    git(base, 'init', '--bare', '-b', 'main', remoto);
    for (const c of [mio, otro]) {
      mkdirSync(c);
      git(c, 'init', '-b', 'main');
      git(c, 'config', 'user.name', 'Ana');
      git(c, 'config', 'user.email', 'ana@ejemplo.test');
      git(c, 'config', 'core.autocrlf', 'false');
      git(c, 'remote', 'add', 'origin', remoto);
    }
    poner(mio, 'índice.txt', con({}));
    poner(mio, 'a.txt', 'a\n');
    guardar(mio, 'inicio');
    git(mio, 'push', '-u', 'origin', 'main');
    git(otro, 'pull', 'origin', 'main');
    git(otro, 'branch', '-u', 'origin/main');
    lector = new Git({ exec: ejecutorPorDefecto });
    g = new GuardadorGit({
      exec: ejecutorPorDefecto,
      git: lector,
      entornoPush: () => lector.entornoGit(),
    });
    u = new UnionGit(lector, g);
  });

  it('cambios en archivos distintos: se unen solos y después se puede subir', async () => {
    poner(otro, 'b.txt', 'b\n');
    guardar(otro, 'de otro');
    git(otro, 'push', 'origin', 'main');
    poner(mio, 'a.txt', 'a mía\n');
    guardar(mio, 'mío');
    expect((await g.subir(mio, { confirmado: true })).estado).toBe('traer_primero');
    const p = await u.previa(mio);
    expect(p).toMatchObject({ estado: 'limpia', adelante: 1, atras: 1, conflictos: [] });
    await expect(
      u.unir(mio, { destino: p.destino!, elecciones: {}, confirmado: false }),
    ).rejects.toThrow();
    expect(await u.unir(mio, { destino: p.destino!, elecciones: {}, confirmado: true })).toEqual({
      estado: 'unida',
      conflictos: [],
    });
    expect(existsSync(path.join(mio, 'b.txt'))).toBe(true);
    expect(leer('a.txt')).toBe('a mía\n');
    expect((await g.subir(mio, { confirmado: true })).estado).toBe('subido');
  });

  it('las mismas líneas: pide elegir, y lo que no choca se conserva de los dos', async () => {
    poner(otro, 'índice.txt', con({ 0: 'UNO de otro', 8: 'NUEVE de otro' }));
    guardar(otro, 'de otro');
    git(otro, 'push', 'origin', 'main');
    poner(mio, 'índice.txt', con({ 0: 'UNO mío' }));
    guardar(mio, 'mío');
    const antes = git(mio, 'rev-parse', 'HEAD');
    const p = await u.previa(mio);
    expect(p).toMatchObject({ estado: 'conflictos', conflictos: ['índice.txt'] });
    // Sin elegir no se toca nada.
    expect(
      await u.unir(mio, { destino: p.destino!, elecciones: {}, confirmado: true }),
    ).toMatchObject({ estado: 'faltan_elecciones' });
    expect(git(mio, 'rev-parse', 'HEAD')).toBe(antes);
    expect(git(mio, 'status', '--porcelain')).toBe('');
    await u.unir(mio, {
      destino: p.destino!,
      elecciones: { 'índice.txt': 'mio' },
      confirmado: true,
    });
    expect(leer('índice.txt')).toBe(con({ 0: 'UNO mío', 8: 'NUEVE de otro' }));
    expect(git(mio, 'status', '--porcelain')).toBe('');
    expect(readdirSync(mio).filter((x) => x.startsWith('.merge_file'))).toEqual([]);
  });

  it('borrado en un lado y binarios: gana entero el lado elegido', async () => {
    poner(mio, 'foto.bin', Buffer.from([0, 1, 2, 3]));
    guardar(mio, 'foto');
    git(mio, 'push');
    git(otro, 'pull');
    poner(otro, 'a.txt', 'a de otro\n');
    poner(otro, 'foto.bin', Buffer.from([0, 9, 9, 9]));
    guardar(otro, 'de otro');
    git(otro, 'push', 'origin', 'main');
    git(mio, 'rm', 'a.txt');
    poner(mio, 'foto.bin', Buffer.from([0, 7, 7, 7]));
    guardar(mio, 'mío');
    const p = await u.previa(mio);
    expect([...p.conflictos].sort()).toEqual(['a.txt', 'foto.bin']);
    await u.unir(mio, {
      destino: p.destino!,
      elecciones: { 'a.txt': 'mio', 'foto.bin': 'suyo' },
      confirmado: true,
    });
    expect(existsSync(path.join(mio, 'a.txt'))).toBe(false);
    expect([...readFileSync(path.join(mio, 'foto.bin'))]).toEqual([0, 9, 9, 9]);
  });

  it('con cambios sin guardar no une, y traer solo se niega si tocaría esos archivos', async () => {
    poner(otro, 'b.txt', 'b\n');
    guardar(otro, 'de otro');
    git(otro, 'push', 'origin', 'main');
    poner(mio, 'a.txt', 'a sin guardar\n');
    // Avance rápido que no toca a.txt: se puede traer y el cambio sigue ahí.
    expect((await lector.previaTraer(mio)).estado).toBe('avance');
    expect((await lector.traerCambios(mio)).actualizado).toBe(true);
    expect(leer('a.txt')).toBe('a sin guardar\n');
    poner(otro, 'a.txt', 'a de otro\n');
    guardar(otro, 'choca');
    git(otro, 'push', 'origin', 'main');
    expect((await lector.previaTraer(mio)).estado).toBe('cambios_locales');
    await expect(lector.traerCambios(mio)).rejects.toMatchObject({ codigo: 'git.cambios_locales' });
    expect((await u.previa(mio)).estado).toBe('cambios_locales');
    expect(leer('a.txt')).toBe('a sin guardar\n');
  });

  it('crea ramas y cambia de una a otra, también a las que solo están en el remoto', async () => {
    git(otro, 'switch', '-c', 'solo-remota');
    git(otro, 'push', '-u', 'origin', 'solo-remota');
    git(mio, 'fetch');
    await u.crear(mio, 'mejora/pago');
    expect(git(mio, 'branch', '--show-current')).toBe('mejora/pago');
    await expect(u.crear(mio, 'mejora/pago')).rejects.toMatchObject({ codigo: 'git.rama_existe' });
    // Un nombre con tildes y ñ es válido para git y no debe rechazarse.
    await u.crear(mio, 'corrección/añadir-función');
    expect(git(mio, 'branch', '--show-current')).toBe('corrección/añadir-función');
    await u.cambiar(mio, 'solo-remota');
    expect(git(mio, 'rev-parse', '--abbrev-ref', '@{upstream}')).toBe('origin/solo-remota');
    await u.cambiar(mio, 'main');
    await u.cambiar(mio, 'corrección/añadir-función');
    await u.cambiar(mio, 'main');
    // A una rama que SOLO está en el remoto se cambia por su nombre completo «remoto/rama»,
    // comprobado contra el listado vivo de `git branch -r`; git crea la local que la sigue.
    git(mio, 'branch', '-D', 'solo-remota');
    await u.cambiar(mio, 'origin/solo-remota');
    expect(git(mio, 'branch', '--show-current')).toBe('solo-remota');
    expect(git(mio, 'rev-parse', '--abbrev-ref', '@{upstream}')).toBe('origin/solo-remota');
    // Un «remoto/rama» que no está en el listado vivo no se usa con --track (nombre libre).
    await u.cambiar(mio, 'main');
    await expect(u.cambiar(mio, 'origin/inventada')).rejects.toMatchObject({
      codigo: 'git.rama_fallo',
    });
    await expect(u.cambiar(mio, 'no-existe')).rejects.toMatchObject({ codigo: 'git.rama_fallo' });
    for (const bien of ['versión-2', 'función', 'corrección', 'ñandú', 'release/1.0'])
      expect(validarRama(bien)).toBe(bien);
    for (const mala of ['-f', 'a..b', 'a b', 'x.lock', 'HEAD', 'a/', '@{u}', '', null])
      expect(() => validarRama(mala)).toThrow();
  });
});
