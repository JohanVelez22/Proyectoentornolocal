import { spawnSync } from 'node:child_process';
import { lookup } from 'node:dns/promises';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { devNull } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  Git,
  MENSAJE_CAMBIOS_LOCALES,
  MENSAJE_DIVERGENCIA,
  type OpcionesClonar,
  validarUrlGit,
} from '../src/git/git';
import { nombreEjecutable } from '../src/plataforma/sistema';
import type { Ejecutor, Lanzador, OpcionesLanzar } from '../src/plataforma/tipos';
import { carpetaTemporal } from './temporales';

const TOKEN = 'ghp_TokenDePruebaMuySecreto1234567890';
const BASIC = Buffer.from(`x-access-token:${TOKEN}`).toString('base64');

interface Llamada {
  cmd: string;
  args: string[];
  opts?: { cwd?: string; env?: Record<string, string> };
}

/** Ejecutor falso: responde según el subcomando de git (args unidos por espacios). */
function ejecutorFalso(
  respuestas: Record<string, { codigo?: number; stdout?: string; stderr?: string }>,
  llamadas: Llamada[] = [],
): Ejecutor {
  return async (cmd, args, opts) => {
    llamadas.push({ cmd, args, opts });
    const clave = args.join(' ');
    const r = Object.entries(respuestas).find(([k]) => clave.includes(k))?.[1];
    return { codigo: r?.codigo ?? 0, stdout: r?.stdout ?? '', stderr: r?.stderr ?? '' };
  };
}

/** Lanzador falso: emite las líneas dadas y devuelve el código; puede crear archivos. */
function lanzadorFalso(
  lineas: string[],
  codigo: number,
  llamadas: { cmd: string; args: string[]; opts?: OpcionesLanzar }[],
  efecto?: (args: string[]) => void,
): Lanzador {
  return async (cmd, args, opts) => {
    llamadas.push({ cmd, args, opts });
    efecto?.(args);
    for (const l of lineas) opts?.alLinea?.(l, 'stderr');
    return { codigo };
  };
}

/** Git y gh «instalados» en una carpeta del PATH (rutas completas: nunca el nombre a secas). */
const DIR_GIT = 'C:\\Git\\cmd';
const GIT = path.win32.join(DIR_GIT, nombreEjecutable('git'));
const GH = path.win32.join(DIR_GIT, nombreEjecutable('gh'));
const sinRutas = { existe: (r: string) => r === GIT || r === GH, entorno: { Path: DIR_GIT } };
/** Un equipo sin git ni gh. */
const sinGit = { existe: () => false, entorno: { Path: '' } };
/** Opciones con las que git corre siempre. */
const BASE = ['-c', 'core.fsmonitor=false', '-c', 'protocol.ext.allow=never'];
/** El subcomando de git, después de sus opciones `-c clave=valor`. */
const subcomando = (args: string[]): string => {
  let i = 0;
  while (args[i] === '-c') i += 2;
  return args[i] ?? '';
};

describe('validarUrlGit', () => {
  it('acepta https, git@ y owner/name', () => {
    expect(validarUrlGit('https://github.com/a/b.git')).toEqual({ tipo: 'url' });
    expect(validarUrlGit('git@github.com:a/b.git')).toEqual({ tipo: 'url' });
    expect(validarUrlGit('dueno/repo-1.x')).toEqual({ tipo: 'gh' });
  });

  it.each([
    'file:///C:/repo',
    'ext::sh -c calc',
    '-uhttps://github.com/a/b',
    '--upload-pack=calc',
    'http://github.com/a/b',
    'https://usuario:clave@github.com/a/b',
    'https://github.com/a/b c',
    'git@github.com:a/b\nx',
    'dueno/..',
    'a/b/c',
    '',
  ])('rechaza %j', (url) => {
    expect(() => validarUrlGit(url)).toThrow();
  });
});

describe('Git.clonar con un ejecutor falso', () => {
  it('con token: el token no está en args, URL ni salida; va por GIT_CONFIG_*', async () => {
    const dir = await carpetaTemporal('pel-git-');
    const destino = path.join(dir, 'repo');
    const llamadas: { cmd: string; args: string[]; opts?: OpcionesLanzar }[] = [];
    const progreso: string[] = [];
    const git = new Git({
      ...sinRutas,
      lanzar: lanzadorFalso(
        [
          `Cloning into 'repo'... ${TOKEN}`,
          `Authorization: Basic ${BASIC}`,
          'Receiving 1%\rReceiving 100%',
        ],
        0,
        llamadas,
      ),
    });
    await git.clonar('https://github.com/dueno/privado.git', destino, {
      token: TOKEN,
      alProgreso: (l) => progreso.push(l),
    });
    expect(llamadas).toHaveLength(1);
    const { cmd, args, opts } = llamadas[0]!;
    expect(cmd).toBe(GIT);
    expect(args).toEqual([
      'clone',
      '--progress',
      '--',
      'https://github.com/dueno/privado.git',
      destino,
    ]);
    expect(args.join(' ')).not.toContain(TOKEN);
    expect(args.join(' ')).not.toContain(BASIC);
    const env = opts!.env!;
    expect(env.GIT_TERMINAL_PROMPT).toBe('0');
    expect(env.GIT_ASKPASS).toBe('');
    expect(env.SSH_ASKPASS).toBe('');
    expect(env.GIT_CONFIG_COUNT).toBe('3');
    expect(env.GIT_CONFIG_KEY_0).toBe('core.askPass');
    expect(env.GIT_CONFIG_VALUE_0).toBe('');
    expect(env.GIT_CONFIG_KEY_1).toBe('credential.helper');
    expect(env.GIT_CONFIG_VALUE_1).toBe('');
    expect(env.GIT_CONFIG_KEY_2).toBe('http.https://github.com/.extraHeader');
    expect(env.GIT_CONFIG_VALUE_2).toBe(`Authorization: Basic ${BASIC}`);
    // https: no se fuerza el ssh
    expect(env.GIT_SSH_COMMAND).toBeUndefined();
    // el progreso llega en vivo: el lanzador corta también en \r
    expect(opts!.cortarEnRetorno).toBe(true);
    expect(progreso.join('\n')).not.toContain(TOKEN);
    expect(progreso.join('\n')).not.toContain(BASIC);
    expect(progreso).toContain('Receiving 100%');
  });

  it('sin token: sin cabeceras ni credential.helper, sin askpass y ssh en modo lote', async () => {
    const dir = await carpetaTemporal('pel-git-');
    const llamadas: { cmd: string; args: string[]; opts?: OpcionesLanzar }[] = [];
    const git = new Git({ ...sinRutas, lanzar: lanzadorFalso([], 0, llamadas) });
    await git.clonar('git@github.com:dueno/repo.git', path.join(dir, 'r'));
    const env = llamadas[0]!.opts!.env!;
    expect(env.GIT_TERMINAL_PROMPT).toBe('0');
    expect(env.GIT_ASKPASS).toBe('');
    expect(env.GIT_CONFIG_COUNT).toBe('1');
    expect(env.GIT_CONFIG_KEY_0).toBe('core.askPass');
    expect(JSON.stringify(env)).not.toMatch(/extraHeader|credential\.helper/);
    expect(env.GIT_SSH_COMMAND).toBe('ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new');
  });

  it('respeta el GIT_SSH_COMMAND propio del usuario', async () => {
    const dir = await carpetaTemporal('pel-git-');
    const llamadas: { cmd: string; args: string[]; opts?: OpcionesLanzar }[] = [];
    const git = new Git({
      existe: sinRutas.existe,
      entorno: { Path: DIR_GIT, GIT_SSH_COMMAND: 'ssh -i C:/llave' },
      lanzar: lanzadorFalso([], 0, llamadas),
    });
    await git.clonar('git@github.com:dueno/repo.git', path.join(dir, 'r'));
    expect(llamadas[0]!.opts!.env!.GIT_SSH_COMMAND).toBeUndefined();
  });

  it('un clon que supera el plazo se corta y deja todo como estaba', async () => {
    const dir = await carpetaTemporal('pel-git-');
    const destino = path.join(dir, 'lento');
    const git = new Git({
      ...sinRutas,
      plazoClonMs: 30,
      lanzar: async (_c, args, opts) => {
        mkdirSync(args[args.length - 1]!, { recursive: true });
        await new Promise<void>((r) => opts!.senal!.addEventListener('abort', () => r()));
        return { codigo: 1 };
      },
    });
    await expect(git.clonar('https://github.com/a/b', destino)).rejects.toThrow(/plazo/);
    expect(existsSync(destino)).toBe(false);
  });

  it('no manda el token a un host que no es github.com', async () => {
    const dir = await carpetaTemporal('pel-git-');
    const llamadas: { cmd: string; args: string[]; opts?: OpcionesLanzar }[] = [];
    const git = new Git({ ...sinRutas, lanzar: lanzadorFalso([], 0, llamadas) });
    await git.clonar('https://gitlab.com/dueno/repo.git', path.join(dir, 'r'), { token: TOKEN });
    expect(JSON.stringify(llamadas)).not.toContain(BASIC);
    expect(JSON.stringify(llamadas)).not.toContain(TOKEN);
  });

  it('owner/name se clona con gh repo clone (token por GH_TOKEN, nunca en args)', async () => {
    const dir = await carpetaTemporal('pel-git-');
    const destino = path.join(dir, 'repo');
    const llamadas: { cmd: string; args: string[]; opts?: OpcionesLanzar }[] = [];
    const git = new Git({ ...sinRutas, lanzar: lanzadorFalso([], 0, llamadas) });
    await git.clonar('dueno/repo', destino, { token: TOKEN });
    expect(llamadas[0]!.cmd).toBe(GH);
    expect(llamadas[0]!.args).toEqual(['repo', 'clone', 'dueno/repo', destino, '--', '--progress']);
    expect(llamadas[0]!.args.join(' ')).not.toContain(TOKEN);
    expect(llamadas[0]!.opts!.env!.GH_TOKEN).toBe(TOKEN);
    expect(llamadas[0]!.opts!.env!.GH_PROMPT_DISABLED).toBe('1');
  });

  it('rechaza un destino que no está vacío sin lanzar nada', async () => {
    const dir = await carpetaTemporal('pel-git-');
    writeFileSync(path.join(dir, 'x.txt'), 'x');
    const llamadas: { cmd: string; args: string[]; opts?: OpcionesLanzar }[] = [];
    const git = new Git({ ...sinRutas, lanzar: lanzadorFalso([], 0, llamadas) });
    await expect(git.clonar('https://github.com/a/b', dir)).rejects.toThrow(/no está vacía/);
    expect(llamadas).toHaveLength(0);
    expect(existsSync(path.join(dir, 'x.txt'))).toBe(true);
  });

  it('si falla borra solo lo que creó el clon y el error no lleva el token', async () => {
    const dir = await carpetaTemporal('pel-git-');
    const vacia = path.join(dir, 'vacia');
    mkdirSync(vacia);
    const nueva = path.join(dir, 'a', 'b', 'repo');
    const crear = (args: string[]): void => {
      const d = args[args.length - 1]!;
      mkdirSync(path.join(d, '.git'), { recursive: true });
      writeFileSync(path.join(d, '.git', 'config'), '[core]');
    };
    const falla = (): Git =>
      new Git({
        ...sinRutas,
        lanzar: lanzadorFalso([`fatal: Authentication failed ${TOKEN} ${BASIC}`], 128, [], crear),
      });
    const e1 = await falla()
      .clonar('https://github.com/a/b', vacia, { token: TOKEN })
      .catch((e: Error) => e);
    expect(e1).toBeInstanceOf(Error);
    expect((e1 as Error).message).toMatch(/No se pudo clonar/);
    expect((e1 as Error).message).not.toContain(TOKEN);
    expect((e1 as Error).message).not.toContain(BASIC);
    expect(existsSync(vacia)).toBe(true);
    expect(readdirSync(vacia)).toEqual([]);

    await expect(falla().clonar('https://github.com/a/b', nueva)).rejects.toThrow();
    expect(existsSync(path.join(dir, 'a'))).toBe(false);
    expect(existsSync(dir)).toBe(true);
  });

  it('si git no existe lo dice en claro', async () => {
    const dir = await carpetaTemporal('pel-git-');
    const git = new Git({
      ...sinRutas,
      lanzar: async () => {
        throw Object.assign(new Error('spawn git ENOENT'), { code: 'ENOENT' });
      },
    });
    await expect(git.clonar('https://github.com/a/b', path.join(dir, 'r'))).rejects.toThrow(
      /No se encontró git/,
    );
  });
});

describe('Git.disponible', () => {
  it('busca en el PATH y en las rutas conocidas y lee la sesión de gh', async () => {
    const llamadas: Llamada[] = [];
    const git = new Git({
      entorno: { Path: 'C:\\otra;C:\\herr' },
      existe: (r) =>
        r === path.win32.join('C:\\herr', 'git.exe') ||
        r === path.win32.join('C:\\Program Files\\GitHub CLI', 'gh.exe'),
      exec: ejecutorFalso(
        {
          'auth status': {
            stdout:
              'github.com\n  ✓ Logged in to github.com account johan-dev (keyring)\n  - Token: gho_****\n',
          },
        },
        llamadas,
      ),
    });
    const d = await git.disponible();
    expect(d).toEqual({
      git: path.win32.join('C:\\herr', 'git.exe'),
      gh: path.win32.join('C:\\Program Files\\GitHub CLI', 'gh.exe'),
      ghSesion: true,
      usuario: 'johan-dev',
    });
    expect(llamadas[0]!.args).toEqual(['auth', 'status', '--hostname', 'github.com']);
  });

  it('sin gh: ghSesion falso y no llama a nada', async () => {
    const llamadas: Llamada[] = [];
    const git = new Git({ ...sinGit, exec: ejecutorFalso({}, llamadas) });
    expect(await git.disponible()).toEqual({ git: null, gh: null, ghSesion: false });
    expect(llamadas).toHaveLength(0);
  });

  it('gh sin sesión', async () => {
    const git = new Git({
      entorno: { Path: 'C:\\gh' },
      existe: (r) => r === path.win32.join('C:\\gh', 'gh.exe'),
      exec: ejecutorFalso({ 'auth status': { codigo: 1, stderr: 'You are not logged in' } }),
    });
    expect(await git.disponible()).toMatchObject({ ghSesion: false, gh: expect.any(String) });
  });
});

const statusV2 = (o: { ab?: string; upstream?: boolean; entradas?: string[]; head?: string }) =>
  [
    '# branch.oid abc',
    `# branch.head ${o.head ?? 'main'}`,
    ...(o.upstream === false
      ? []
      : ['# branch.upstream origin/main', `# branch.ab ${o.ab ?? '+0 -0'}`]),
    ...(o.entradas ?? []),
  ].join('\n');

describe('Git.estado', () => {
  it('lee rama, cambios, adelante/atrás y el remoto sin credenciales', async () => {
    const git = new Git({
      ...sinRutas,
      exec: ejecutorFalso({
        'status --porcelain=v2': {
          stdout: statusV2({
            ab: '+2 -3',
            entradas: ['1 .M N... 100644 100644 100644 a b x.php', '? nuevo.txt'],
          }),
        },
        'config --get branch.main.remote': { stdout: 'origin\n' },
        'remote get-url origin': { stdout: 'https://usuario:ghp_xx@github.com/a/b.git\n' },
      }),
    });
    expect(await git.estado('C:\\p')).toEqual({
      rama: 'main',
      cambiosLocales: 2,
      adelante: 2,
      atras: 3,
      remoto: 'https://github.com/a/b.git',
    });
  });

  it('sin remoto ni upstream y con HEAD suelto', async () => {
    const git = new Git({
      ...sinRutas,
      exec: ejecutorFalso({
        'status --porcelain=v2': { stdout: statusV2({ upstream: false, head: '(detached)' }) },
        'remote get-url origin': { codigo: 2, stderr: 'error: No such remote' },
      }),
    });
    expect(await git.estado('C:\\p')).toEqual({
      rama: null,
      cambiosLocales: 0,
      adelante: 0,
      atras: 0,
      remoto: null,
    });
  });

  it('una carpeta que no es repositorio da un error claro', async () => {
    const git = new Git({
      ...sinRutas,
      exec: ejecutorFalso({ status: { codigo: 128, stderr: 'fatal: not a git repository' } }),
    });
    await expect(git.estado('C:\\p')).rejects.toThrow(/no es un repositorio/i);
  });
});

describe('Git.traerCambios con un ejecutor falso', () => {
  const tocaArbol = (ll: Llamada[]): boolean =>
    ll.some((l) =>
      ['merge', 'pull', 'reset', 'checkout', 'rebase', 'stash'].includes(subcomando(l.args)),
    );

  it('con la rama divergida no toca nada', async () => {
    const llamadas: Llamada[] = [];
    const git = new Git({
      ...sinRutas,
      exec: ejecutorFalso(
        { 'status --porcelain=v2': { stdout: statusV2({ ab: '+1 -2' }) } },
        llamadas,
      ),
    });
    await expect(git.traerCambios('C:\\p')).rejects.toThrow(MENSAJE_DIVERGENCIA);
    expect(llamadas.some((l) => subcomando(l.args) === 'fetch')).toBe(true);
    expect(tocaArbol(llamadas)).toBe(false);
  });

  it('sin rama remota avisa sin tocar nada', async () => {
    const llamadas: Llamada[] = [];
    const git = new Git({
      ...sinRutas,
      exec: ejecutorFalso(
        { 'status --porcelain=v2': { stdout: statusV2({ upstream: false }) } },
        llamadas,
      ),
    });
    await expect(git.traerCambios('C:\\p')).rejects.toThrow(/no sigue a ninguna rama remota/);
    expect(tocaArbol(llamadas)).toBe(false);
  });

  it('al día: no hace merge', async () => {
    const llamadas: Llamada[] = [];
    const git = new Git({
      ...sinRutas,
      exec: ejecutorFalso({ 'status --porcelain=v2': { stdout: statusV2({}) } }, llamadas),
    });
    expect(await git.traerCambios('C:\\p')).toEqual({
      actualizado: false,
      cambios: { composerLock: false, packageLock: false, migraciones: [], requirements: false },
    });
    expect(tocaArbol(llamadas)).toBe(false);
  });

  it('avance rápido: merge --ff-only y detecta qué cambió', async () => {
    const llamadas: Llamada[] = [];
    const git = new Git({
      ...sinRutas,
      exec: ejecutorFalso(
        {
          'status --porcelain=v2': { stdout: statusV2({ ab: '+0 -3' }) },
          'rev-parse HEAD': { stdout: 'aaa111\n' },
          diff: {
            stdout: [
              'composer.lock',
              'web/package-lock.json',
              'database/migrations/2026_11_01_000000_crear_tabla.php',
              'app/migrations/0002_auto.py',
              'app/Database/Migrations/2026-11-01-000000_CrearUsuarios.php',
              'requirements-dev.txt',
              'README.md',
            ].join('\n'),
          },
        },
        llamadas,
      ),
    });
    const r = await git.traerCambios('C:\\p', { token: TOKEN });
    expect(r).toEqual({
      actualizado: true,
      cambios: {
        composerLock: true,
        packageLock: true,
        migraciones: [
          'database/migrations/2026_11_01_000000_crear_tabla.php',
          'app/migrations/0002_auto.py',
          'app/Database/Migrations/2026-11-01-000000_CrearUsuarios.php',
        ],
        requirements: true,
      },
    });
    const merge = llamadas.find((l) => subcomando(l.args) === 'merge')!;
    expect(merge.args).toEqual([...BASE, 'merge', '--ff-only', '@{upstream}']);
    const diff = llamadas.find((l) => l.args.includes('diff'))!;
    expect(diff.args.join(' ')).toContain('aaa111 HEAD');
    // fetch con el token por variable de entorno, nunca en args
    const fetch = llamadas.find((l) => subcomando(l.args) === 'fetch')!;
    expect(fetch.args.join(' ')).not.toContain(TOKEN);
    expect(fetch.opts!.env!.GIT_TERMINAL_PROMPT).toBe('0');
  });

  it('un fallo de fetch no filtra el token', async () => {
    const git = new Git({
      ...sinRutas,
      exec: ejecutorFalso({
        'status --porcelain=v2': { stdout: statusV2({}) },
        fetch: { codigo: 128, stderr: `fatal: https://x:${TOKEN}@github.com ${BASIC}` },
      }),
    });
    const e = (await git.traerCambios('C:\\p', { token: TOKEN }).catch((x: Error) => x)) as Error;
    expect(e.message).toMatch(/No se pudieron traer/);
    expect(e.message).not.toContain(TOKEN);
    expect(e.message).not.toContain(BASIC);
  });

  it('un fetch fallido se clasifica con código estable, no como error en crudo', async () => {
    const con = (stderr: string): Git =>
      new Git({
        ...sinRutas,
        exec: ejecutorFalso({
          'status --porcelain=v2': { stdout: statusV2({}) },
          fetch: { codigo: 128, stderr },
        }),
      });
    await expect(
      con('fatal: Authentication failed for https://github.com/a/b').traerCambios('C:\\p'),
    ).rejects.toMatchObject({ codigo: 'github.sin_sesion' });
    await expect(
      con(
        'fatal: unable to access https://github.com: Could not resolve host: github.com',
      ).traerCambios('C:\\p'),
    ).rejects.toMatchObject({ codigo: 'git.traer_sin_red' });
    await expect(con('fatal: algo raro pasó').traerCambios('C:\\p')).rejects.toMatchObject({
      codigo: 'git.traer_fallo',
    });
  });
});

/* ───────────── Pruebas reales (git local; la de red solo con conexión) ───────────── */

const hayGit = spawnSync('git', ['--version'], { windowsHide: true }).status === 0;
const hayRed = hayGit
  ? await Promise.race([
      lookup('github.com').then(
        () => true,
        () => false,
      ),
      new Promise<boolean>((r) => setTimeout(() => r(false), 3000)),
    ])
  : false;

const correr = (cwd: string, ...args: string[]): string => {
  const r = spawnSync('git', args, { cwd, windowsHide: true, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
};

const commit = (cwd: string, archivo: string, contenido: string): void => {
  mkdirSync(path.dirname(path.join(cwd, archivo)), { recursive: true });
  writeFileSync(path.join(cwd, archivo), contenido);
  correr(cwd, 'add', '-A');
  correr(cwd, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', archivo);
};

describe.skipIf(!hayGit)('Git real (local)', { timeout: 30_000 }, () => {
  /** Remoto bare + clon "trabajo" (el del usuario) + clon "otro" que empuja commits. */
  async function preparar(): Promise<{ trabajo: string; otro: string }> {
    const dir = await carpetaTemporal('pel-git-real-');
    const remoto = path.join(dir, 'remoto.git');
    correr(dir, 'init', '-q', '--bare', '-b', 'main', remoto);
    const otro = path.join(dir, 'otro');
    correr(dir, 'clone', '-q', remoto, otro);
    correr(otro, 'checkout', '-q', '-b', 'main');
    commit(otro, 'README.md', 'hola');
    correr(otro, 'push', '-q', '-u', 'origin', 'main');
    const trabajo = path.join(dir, 'trabajo');
    correr(dir, 'clone', '-q', remoto, trabajo);
    return { trabajo, otro };
  }

  it('GIT_CONFIG_* llega a git: el extraHeader se lee para github.com y no queda en config', async () => {
    const { trabajo } = await preparar();
    const git = new Git();
    const env = git.entornoGit(TOKEN, 'https://github.com/a/b');
    const r = spawnSync(
      'git',
      ['config', '--get-urlmatch', 'http.extraHeader', 'https://github.com/a/b'],
      { cwd: trabajo, windowsHide: true, encoding: 'utf8', env: { ...process.env, ...env } },
    );
    expect(r.stdout.trim()).toBe(`Authorization: Basic ${BASIC}`);
    const otroHost = spawnSync(
      'git',
      ['config', '--get-urlmatch', 'http.extraHeader', 'https://evil.example/a/b'],
      { cwd: trabajo, windowsHide: true, encoding: 'utf8', env: { ...process.env, ...env } },
    );
    expect(otroHost.stdout.trim()).toBe('');
    expect(readFileSync(path.join(trabajo, '.git', 'config'), 'utf8')).not.toContain(BASIC);
  });

  it('traerCambios: avance rápido detecta composer.lock y migraciones', async () => {
    const { trabajo, otro } = await preparar();
    commit(otro, 'composer.lock', '{}');
    commit(otro, 'database/migrations/2026_crear.php', '<?php');
    correr(otro, 'push', '-q');
    const git = new Git();
    const r = await git.traerCambios(trabajo);
    expect(r.actualizado).toBe(true);
    expect(r.cambios.composerLock).toBe(true);
    expect(r.cambios.migraciones).toEqual(['database/migrations/2026_crear.php']);
    expect(existsSync(path.join(trabajo, 'composer.lock'))).toBe(true);
    expect(await git.estado(trabajo)).toMatchObject({ rama: 'main', atras: 0, adelante: 0 });
  });

  it('traerCambios con cambios locales: no toca el archivo ni HEAD', async () => {
    const { trabajo, otro } = await preparar();
    commit(otro, 'composer.lock', '{}');
    commit(otro, 'README.md', 'de otro');
    correr(otro, 'push', '-q');
    writeFileSync(path.join(trabajo, 'README.md'), 'mio');
    const antes = correr(trabajo, 'rev-parse', 'HEAD');
    const git = new Git();
    await expect(git.traerCambios(trabajo)).rejects.toThrow(MENSAJE_CAMBIOS_LOCALES);
    expect(readFileSync(path.join(trabajo, 'README.md'), 'utf8')).toBe('mio');
    expect(correr(trabajo, 'rev-parse', 'HEAD')).toBe(antes);
    expect(existsSync(path.join(trabajo, 'composer.lock'))).toBe(false);
  });

  it('traerCambios con la rama divergida: no toca nada', async () => {
    const { trabajo, otro } = await preparar();
    commit(otro, 'remoto.txt', 'r');
    correr(otro, 'push', '-q');
    commit(trabajo, 'local.txt', 'l');
    const antes = correr(trabajo, 'rev-parse', 'HEAD');
    const git = new Git();
    await expect(git.traerCambios(trabajo)).rejects.toThrow(MENSAJE_DIVERGENCIA);
    expect(correr(trabajo, 'rev-parse', 'HEAD')).toBe(antes);
    expect(existsSync(path.join(trabajo, 'remoto.txt'))).toBe(false);
  });
});

// Un repo público minúsculo y estable; el clon va contra la red de verdad.
const REPO_RED = 'https://github.com/octocat/Hello-World.git';
const pausaRed = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
// Reintenta el clon ante un fallo TRANSITORIO de red (estancamiento/timeout), no ante uno esperado
// (p. ej. un token rechazado), que decide `esperado`. Cada intento lleva un plazo acotado para que
// un estancamiento se corte y se reintente, en vez de agotar el plazo del test.
async function clonarConReintentos(
  destino: string,
  opc: OpcionesClonar,
  esperado: (e: Error) => boolean = () => false,
  intentos = 3,
): Promise<Error | null> {
  const git = new Git({ plazoClonMs: 40_000 });
  let ultimo: Error | null = null;
  for (let i = 1; i <= intentos; i++) {
    const e = await git.clonar(REPO_RED, destino, opc).then(
      () => null,
      (x: Error) => x,
    );
    if (e === null || esperado(e)) return e;
    ultimo = e;
    await rm(destino, { recursive: true, force: true }).catch(() => undefined);
    if (i < intentos) await pausaRed(2000 * i);
  }
  throw new Error(
    `Clon de red con fallo transitorio tras ${intentos} intentos: ${ultimo?.message}`,
  );
}

// Sin red, los dos tests salen como SKIPPED en el log (nunca «passed»); no se saltan en silencio:
// se deja constancia del motivo una sola vez.
if (!hayRed) console.info('[git.test] «Git real con red» SE SALTA: sin acceso a github.com');

describe('Git real con red', () => {
  it.skipIf(!hayRed)(
    'clona un repositorio público pequeño en una carpeta temporal',
    async () => {
      const dir = await carpetaTemporal('pel-git-red-');
      const destino = path.join(dir, 'hola mundo');
      const progreso: string[] = [];
      await clonarConReintentos(destino, { alProgreso: (l) => progreso.push(l) });
      const git = new Git();
      expect(existsSync(path.join(destino, 'README'))).toBe(true);
      expect(await git.estado(destino)).toMatchObject({ remoto: REPO_RED, cambiosLocales: 0 });
      expect(progreso.length).toBeGreaterThan(0);
      const config = readFileSync(path.join(destino, '.git', 'config'), 'utf8');
      expect(config).not.toMatch(/extraheader|Authorization/i);
    },
    160_000,
  );

  it.skipIf(!hayRed)(
    'con un token rechazado: falla sin colgarse, sin filtrar el token y sin dejar la carpeta',
    async () => {
      const dir = await carpetaTemporal('pel-git-red-');
      const destino = path.join(dir, 'repo');
      const progreso: string[] = [];
      // El rechazo del token es el resultado ESPERADO (no se reintenta); un estancamiento de red sí.
      const e = await clonarConReintentos(
        destino,
        { token: TOKEN, alProgreso: (l) => progreso.push(l) },
        (x) => /rechazó el acceso/.test(x.message),
      );
      expect(e).toBeInstanceOf(Error);
      expect(e?.message).toMatch(/rechazó el acceso/);
      for (const t of [e?.message ?? '', ...progreso]) {
        expect(t).not.toContain(TOKEN);
        expect(t).not.toContain(BASIC);
      }
      expect(existsSync(destino)).toBe(false);
    },
    160_000,
  );
});

describe('Git.versionado', () => {
  const gitReal = (cwd: string, ...args: string[]): void => {
    const r = spawnSync('git', args, { cwd, windowsHide: true, stdio: 'ignore' });
    if (r.status !== 0) throw new Error(`git ${args.join(' ')} falló`);
  };

  it.skipIf(!hayGit)(
    'con un repositorio real: false sin agregar, true con el .env en el índice',
    async () => {
      const dir = await carpetaTemporal('pel-git-ver-');
      gitReal(dir, 'init', '-q');
      writeFileSync(path.join(dir, '.env'), 'APP=1\n');
      const git = new Git();
      expect(await git.versionado(dir)).toBe(false);
      gitReal(dir, 'add', '.env');
      expect(await git.versionado(dir)).toBe(true);
    },
  );

  it('carpeta sin repositorio: false sin llamar a git', async () => {
    const llamadas: string[][] = [];
    const git = new Git({
      ...sinRutas,
      exec: async (_c, a) => {
        llamadas.push(a);
        return { codigo: 0, stdout: '.env\0', stderr: '' };
      },
    });
    expect(await git.versionado(path.join('C:', 'no', 'repo'))).toBe(false);
    expect(llamadas).toEqual([]);
  });

  it('git ausente o con error: null (desconocido), nunca false', async () => {
    const git = new Git({
      entorno: { Path: '' },
      existe: (r) => r.endsWith('.git'),
      exec: async () => ({ codigo: 1, stdout: '', stderr: 'spawn git ENOENT' }),
    });
    expect(await git.versionado(path.join('C:', 'repo'))).toBeNull();
  });

  it('usa ls-files sin shell, con el archivo tras "--"', async () => {
    const llamadas: { args: string[]; cwd?: string }[] = [];
    const git = new Git({
      entorno: { Path: DIR_GIT },
      existe: (r) => r.endsWith('.git') || r === GIT,
      exec: async (_c, a, o) => {
        llamadas.push({ args: a, ...(o?.cwd ? { cwd: o.cwd } : {}) });
        return { codigo: 0, stdout: '', stderr: '' };
      },
    });
    const carpeta = path.join('C:', 'repo');
    expect(await git.versionado(carpeta)).toBe(false);
    expect(llamadas).toEqual([{ args: [...BASE, 'ls-files', '-z', '--', '.env'], cwd: carpeta }]);
  });
});

/* ───────────── Sin git instalado no se lanza nada (M3) ───────────── */

describe('Git sin git instalado', () => {
  it('ninguna operación lanza un programa por su nombre a secas', async () => {
    const llamadas: Llamada[] = [];
    const lanzadas: { cmd: string; args: string[] }[] = [];
    const git = new Git({
      ...sinGit,
      existe: (r) => r.endsWith('.git'),
      exec: ejecutorFalso({}, llamadas),
      lanzar: lanzadorFalso([], 0, lanzadas),
    });
    const dir = await carpetaTemporal('pel-git-');
    for (const operacion of [
      () => git.estado('C:\\p'),
      () => git.traerCambios('C:\\p'),
      () => git.cambios('C:\\p'),
      () => git.grafo('C:\\p'),
      () => git.clonar('https://github.com/a/b.git', path.join(dir, 'r')),
    ]) {
      await expect(operacion()).rejects.toMatchObject({ codigo: 'git.no_encontrado' });
    }
    await expect(git.clonar('dueno/repo', path.join(dir, 'g'))).rejects.toMatchObject({
      codigo: 'git.gh_no_encontrado',
    });
    // El gestor de .env pregunta si git sigue el archivo: sin git, «no se sabe».
    expect(await git.versionado('C:\\p')).toBeNull();
    expect(llamadas).toEqual([]);
    expect(lanzadas).toEqual([]);
  });
});

/* ───────────── Proyectos que no son de confianza (M2) ───────────── */

describe('Git en un proyecto que no es de confianza', () => {
  const ESTRICTOS = [
    ...BASE,
    '-c',
    `core.hooksPath=${devNull}`,
    '-c',
    'safe.bareRepository=explicit',
    // Sin entrar en submódulos (su configuración no se revisa) ni mantenimiento automático.
    '-c',
    'submodule.recurse=false',
    '-c',
    'fetch.recurseSubmodules=false',
    '-c',
    'push.recurseSubmodules=no',
    '-c',
    'diff.ignoreSubmodules=all',
    '-c',
    'status.submoduleSummary=false',
    '-c',
    'gc.auto=0',
    '-c',
    'maintenance.auto=false',
  ];
  const config = (pares: Record<string, string>): string =>
    Object.entries(pares)
      .map(([k, v]) => `${k}\n${v}\0`)
      .join('');
  const NORMAL = {
    'core.repositoryformatversion': '0',
    'core.filemode': 'false',
    'core.bare': 'false',
    'core.logallrefupdates': 'true',
    'core.symlinks': 'false',
    'core.ignorecase': 'true',
    'remote.origin.url': 'https://github.com/dueno/repo.git',
    'remote.origin.fetch': '+refs/heads/*:refs/remotes/origin/*',
    'branch.main.remote': 'origin',
    'branch.main.merge': 'refs/heads/main',
    'user.name': 'Ana',
    'user.email': 'ana@ejemplo.test',
    // husky: se admite porque sin confianza los hooks van siempre apagados.
    'core.hookspath': '.husky/_',
    'lfs.repositoryformatversion': '0',
    'lfs.url': 'https://github.com/dueno/repo.git/info/lfs',
    'lfs.https://github.com/dueno/repo.git/info/lfs.access': 'basic',
    'remote.otro.url': 'git@github.com:dueno/repo.git',
    'gc.auto': '0',
    'pull.rebase': 'true',
    'color.ui': 'auto',
    'gui.wmstate': 'normal',
  };

  function armar(
    confiado: boolean,
    local: Record<string, string>,
  ): { git: Git; llamadas: Llamada[] } {
    const llamadas: Llamada[] = [];
    const git = new Git({
      ...sinRutas,
      confianza: () => confiado,
      exec: ejecutorFalso(
        {
          'config --local': { stdout: config(local) },
          'rev-parse --git-common-dir': { stdout: '.git\n' },
          'status --porcelain=v2': { stdout: statusV2({}) },
        },
        llamadas,
      ),
    });
    return { git, llamadas };
  }

  it('con una configuración normal corre sin hooks y sin tratar carpetas sueltas como repositorio', async () => {
    const { git, llamadas } = armar(false, NORMAL);
    await git.estado('C:\\p');
    // Primero se lee la configuración (sin seguir inclusiones); luego, cada orden va con los límites.
    expect(llamadas[0]!.args).toEqual([
      ...ESTRICTOS,
      'config',
      '--local',
      '--no-includes',
      '--list',
      '-z',
    ]);
    for (const l of llamadas) expect(l.args.slice(0, ESTRICTOS.length)).toEqual(ESTRICTOS);
    expect(llamadas.map((l) => subcomando(l.args))).toEqual([
      'config',
      'rev-parse',
      'status',
      'remote',
    ]);
  });

  it.each([
    ['core.fsmonitor ajeno se admite porque siempre se pisa', { 'core.fsmonitor': 'x.exe' }, null],
    ['un filtro', { 'filter.x.clean': 'x.exe' }, 'filter.x.clean'],
    ['un proceso de filtro', { 'filter.lfs.process': 'x.exe' }, 'filter.lfs.process'],
    ['un controlador de diff', { 'diff.x.textconv': 'x.exe' }, 'diff.x.textconv'],
    ['un diff externo', { 'diff.external': 'x.exe' }, 'diff.external'],
    ['un controlador de merge', { 'merge.x.driver': 'x.exe' }, 'merge.x.driver'],
    ['la orden de ssh', { 'core.sshCommand': 'x.exe' }, 'core.sshCommand'],
    ['el editor', { 'core.editor': 'x.exe' }, 'core.editor'],
    ['el paginador', { 'core.pager': 'x.exe' }, 'core.pager'],
    ['un ayudante de credenciales', { 'credential.helper': '!x.exe' }, 'credential.helper'],
    ['una inclusión', { 'include.path': '../otro' }, 'include.path'],
    [
      'una inclusión condicional',
      { 'includeIf.gitdir:C:/.path': 'x' },
      'includeIf.gitdir:C:/.path',
    ],
    ['un alias', { 'alias.st': '!x.exe' }, 'alias.st'],
    ['una reescritura de URL', { 'url.x.insteadOf': 'https://github.com/' }, 'url.x.insteadOf'],
    ['un remoto con otro transporte', { 'remote.origin.url': 'ext::x.exe' }, 'remote.origin.url'],
    [
      'un remoto que parece una opción',
      { 'remote.origin.url': '--upload-pack=x' },
      'remote.origin.url',
    ],
    [
      'el programa del servidor remoto',
      { 'remote.origin.uploadpack': 'x.exe' },
      'remote.origin.uploadpack',
    ],
    [
      'la configuración por árbol de trabajo',
      { 'extensions.worktreeConfig': 'true' },
      'extensions.worktreeConfig',
    ],
    ['otro árbol de trabajo', { 'core.worktree': 'C:/otro' }, 'core.worktree'],
    ['la firma de commits', { 'gpg.program': 'x.exe' }, 'gpg.program'],
    ['la actualización de un submódulo', { 'submodule.x.update': '!x.exe' }, 'submodule.x.update'],
    // Claves exactas, no secciones enteras: lo que nombra un programa dentro de una sección
    // conocida tampoco pasa.
    ['una extensión de git-lfs', { 'lfs.extension.x.clean': 'x.exe' }, 'lfs.extension.x.clean'],
    [
      'un agente de transferencia de git-lfs',
      { 'lfs.customtransfer.x.path': 'x.exe' },
      'lfs.customtransfer.x.path',
    ],
    [
      'el agente de transferencia elegido',
      { 'lfs.standalonetransferagent': 'x' },
      'lfs.standalonetransferagent',
    ],
    ['otro almacén de git-lfs', { 'lfs.storage': 'C:/otro' }, 'lfs.storage'],
    ['un programa del mantenimiento', { 'gc.recentObjectsHook': 'x.exe' }, 'gc.recentObjectsHook'],
    ['una estrategia de merge', { 'pull.twohead': 'x' }, 'pull.twohead'],
    ['un controlador de merge por defecto', { 'merge.default': 'x' }, 'merge.default'],
    ['una herramienta de merge', { 'merge.tool': 'x' }, 'merge.tool'],
    ['un archivo de orden de diff', { 'diff.orderFile': 'C:/x' }, 'diff.orderFile'],
    ['el navegador de la ayuda', { 'help.browser': 'x' }, 'help.browser'],
    ['una plantilla de repositorio', { 'init.templateDir': 'C:/x' }, 'init.templateDir'],
    [
      'recorrer submódulos al traer',
      { 'fetch.recurseSubmodules': 'true' },
      'fetch.recurseSubmodules',
    ],
    ['recorrer submódulos', { 'submodule.recurse': 'true' }, 'submodule.recurse'],
    ['un paquete de otro origen', { 'fetch.bundleURI': 'https://x.test/b' }, 'fetch.bundleURI'],
    [
      'un remoto en otro equipo de la red',
      { 'remote.origin.url': '//equipo/r' },
      'remote.origin.url',
    ],
    ['un remoto que es un archivo', { 'remote.origin.url': 'file:///C:/x' }, 'remote.origin.url'],
    [
      'un remoto que es una carpeta',
      { 'remote.origin.url': 'C:\\otro\\repo' },
      'remote.origin.url',
    ],
    ['git-lfs hacia un archivo', { 'lfs.url': 'file:///C:/x' }, 'lfs.url'],
    [
      'otro modo de identificarse ante git-lfs',
      { 'lfs.https://x.test/r.git/info/lfs.access': 'negotiate' },
      'lfs.https://x.test/r.git/info/lfs.access',
    ],
    [
      'una rama que sigue a un remoto sin dirección (sería una carpeta del proyecto)',
      { 'branch.main.remote': 'carpeta' },
      'branch.main.remote',
    ],
    [
      'un remoto sin dirección',
      { 'remote.carpeta.fetch': '+refs/heads/*:refs/remotes/carpeta/*' },
      'remote.carpeta.fetch',
    ],
    ['una rama que sigue a otra local se admite', { 'branch.x.remote': '.' }, null],
    [
      'las claves que escribe gh en el remoto se admiten (gh-resolved)',
      { 'remote.origin.gh-resolved': 'base' },
      null,
    ],
    [
      'las claves que escribe gh en la rama se admiten (gh-merge-base)',
      { 'branch.main.gh-merge-base': 'origin/main' },
      null,
    ],
    [
      'una rama que sigue a una dirección de red se admite',
      { 'branch.x.remote': 'https://github.com/otro/repo.git' },
      null,
    ],
    [
      'una rama que sigue a otro equipo de la red',
      { 'branch.main.remote': '//equipo/r' },
      'branch.main.remote',
    ],
    [
      'una rama que publica en una carpeta',
      { 'branch.x.pushRemote': '../r' },
      'branch.x.pushRemote',
    ],
    [
      'un submódulo en otro equipo de la red',
      { 'submodule.x.url': '//equipo/r' },
      'submodule.x.url',
    ],
  ])('%s', async (_nombre, extra, clave) => {
    const { git, llamadas } = armar(false, { ...NORMAL, ...extra });
    if (clave === null) {
      await expect(git.estado('C:\\p')).resolves.toBeDefined();
      return;
    }
    for (const operacion of [
      () => git.estado('C:\\p'),
      () => git.cambios('C:\\p'),
      () => git.traerCambios('C:\\p', { token: TOKEN }),
    ]) {
      await expect(operacion()).rejects.toMatchObject({
        codigo: 'git.config_no_confiable',
        datos: { clave },
      });
    }
    // Solo se leyó la configuración: ninguna otra orden de git, y el token no salió.
    expect(llamadas.map((l) => subcomando(l.args))).toEqual(['config', 'config', 'config']);
    expect(JSON.stringify(llamadas)).not.toContain(BASIC);
    // «¿Git sigue el .env?»: no se sabe, y tampoco se ejecuta nada.
    expect(
      await new Git({
        ...sinRutas,
        confianza: () => false,
        existe: (r) => r === GIT || r.endsWith('.git'),
        exec: ejecutorFalso(
          { 'config --local': { stdout: config({ ...NORMAL, ...extra }) } },
          llamadas,
        ),
      }).versionado('C:\\p'),
    ).toBeNull();
  });

  it.each([
    ['la revisión se corta (plazo o salida demasiado grande)', 1, 0],
    ['la revisión se corta y la comprobación también', 1, 1],
    ['git se niega a leerla pero sí trabaja en la carpeta', 128, 0],
    ['git se niega a leerla y la comprobación se corta', 128, 1],
  ])('%s: no se ejecuta nada ni se da por revisado', async (_n, deConfig, deCarpeta) => {
    const llamadas: Llamada[] = [];
    const git = new Git({
      ...sinRutas,
      confianza: () => false,
      exec: ejecutorFalso(
        {
          'config --local': { codigo: deConfig },
          'rev-parse --git-common-dir': { codigo: deCarpeta, stdout: '.git\n' },
        },
        llamadas,
      ),
    });
    for (let i = 0; i < 2; i++) {
      await expect(git.estado('C:\\p')).rejects.toMatchObject({
        codigo: 'git.config_no_confiable',
      });
    }
    expect(llamadas.map((l) => subcomando(l.args))).toEqual([
      'config',
      'rev-parse',
      'config',
      'rev-parse',
    ]);
  });

  it('en un proyecto de confianza git obedece su configuración: ni se lee ni se apagan los hooks', async () => {
    const { git, llamadas } = armar(true, {
      ...NORMAL,
      'filter.lfs.process': 'git-lfs filter-process',
    });
    await git.estado('C:\\p');
    // status, luego el nombre del remoto (config branch.<rama>.remote) y, al no haberlo en la
    // config NORMAL, la lista de remotos: ya no se da por hecho «origin».
    expect(llamadas.map((l) => subcomando(l.args))).toEqual(['status', 'config', 'remote']);
    for (const l of llamadas) {
      expect(l.args.slice(0, BASE.length)).toEqual(BASE);
      expect(l.args.join(' ')).not.toContain('hooksPath');
    }
  });

  it.skipIf(!hayGit)(
    'con git real: el hook de un repositorio sin confianza no corre al hacer commit; con confianza, sí',
    async () => {
      const real = (cwd: string, ...args: string[]): void => {
        const r = spawnSync('git', args, { cwd, windowsHide: true, stdio: 'ignore' });
        if (r.status !== 0) throw new Error(`git ${args.join(' ')} falló`);
      };
      for (const confiado of [false, true]) {
        const dir = await carpetaTemporal('pel-git-hook-');
        real(dir, 'init', '-q');
        real(dir, 'config', 'user.email', 'a@ejemplo.test');
        real(dir, 'config', 'user.name', 'Ana');
        writeFileSync(
          path.join(dir, '.git', 'hooks', 'pre-commit'),
          '#!/bin/sh\necho corrio > hook.out\n',
          { mode: 0o755 },
        );
        writeFileSync(path.join(dir, 'a.txt'), 'a\n');
        real(dir, 'add', 'a.txt');
        await new Git({ confianza: () => confiado }).commitPreparado(dir, 'primero');
        expect(existsSync(path.join(dir, 'hook.out')), `confiado=${confiado}`).toBe(confiado);
      }
    },
    60_000,
  );
});
