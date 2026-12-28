import { execFile, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Git } from '../src/git/git';

// Casos de la QA funcional de «Git en Proyectos» (1.0.2), con git de verdad en carpetas
// temporales. Cada «it» reproduce un fallo concreto encontrado al probar a mano.

const correr = promisify(execFile);
const hayGit = spawnSync('git', ['--version'], { windowsHide: true }).status === 0;
if (!hayGit) console.warn('git-proyectos-qa: se salta todo, no hay git en este equipo');

const PLAZO = 120_000;
const confiado = (): Git => new Git({ confianza: () => true });

let raizTemporal: string;
let previo: Record<string, string | undefined>;
let n = 0;

async function real(cwd: string, ...args: string[]): Promise<string> {
  const r = await correr('git', ['-c', 'protocol.file.allow=always', ...args], {
    cwd,
    windowsHide: true,
  });
  return r.stdout;
}

async function repo(nombre: string, rama = 'main'): Promise<string> {
  const dir = path.join(raizTemporal, `${nombre}-${++n}`);
  mkdirSync(dir, { recursive: true });
  await real(dir, 'init', '-q', '-b', rama);
  await real(dir, 'config', 'user.email', 'a@ejemplo.test');
  await real(dir, 'config', 'user.name', 'Ana');
  await real(dir, 'config', 'core.autocrlf', 'false');
  return dir;
}

/** Deja un archivo preparado (git add) listo para el commit. */
async function prepararArchivo(dir: string, nombre = 'a.txt', texto = 'uno\n'): Promise<void> {
  writeFileSync(path.join(dir, nombre), texto);
  await real(dir, 'add', '.');
}

beforeAll(() => {
  if (!hayGit) return;
  raizTemporal = mkdtempSync(path.join(os.tmpdir(), 'pel-git-qa-'));
  const global = path.join(raizTemporal, 'gitconfig-global');
  writeFileSync(global, '');
  previo = {
    GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL,
    GIT_CONFIG_NOSYSTEM: process.env.GIT_CONFIG_NOSYSTEM,
  };
  process.env.GIT_CONFIG_GLOBAL = global;
  process.env.GIT_CONFIG_NOSYSTEM = '1';
});
afterAll(() => {
  if (!hayGit) return;
  for (const [k, v] of Object.entries(previo)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  rmSync(raizTemporal, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe.skipIf(!hayGit)('QA Git en Proyectos (1.0.2)', () => {
  it(
    'bug 1: un commit que empieza por «#» se guarda con su texto, no se vacía',
    async () => {
      const dir = await repo('cleanup');
      await prepararArchivo(dir);
      await confiado().commitPreparado(dir, '#12 arregla el inicio de sesión');
      const titulo = (await real(dir, 'log', '-1', '--format=%s')).trim();
      expect(titulo).toBe('#12 arregla el inicio de sesión');
    },
    PLAZO,
  );

  it(
    'bug 1: una línea del cuerpo que empieza por «#» no se borra',
    async () => {
      const dir = await repo('cleanup-cuerpo');
      await prepararArchivo(dir, 'b.txt');
      await confiado().commitPreparado(dir, 'Arregla el login\n\n#12 detalle del fallo');
      const cuerpo = (await real(dir, 'log', '-1', '--format=%B')).trim();
      expect(cuerpo).toContain('#12 detalle del fallo');
    },
    PLAZO,
  );

  it(
    'bug 2: un remoto que no se llama «origin» se reconoce igual',
    async () => {
      const dir = await repo('remoto-upstream');
      await prepararArchivo(dir);
      await real(dir, 'commit', '-q', '-m', 'uno');
      // Único remoto, con otro nombre, y la rama lo sigue.
      await real(dir, 'remote', 'add', 'upstream', 'https://ejemplo.test/repo.git');
      await real(dir, 'config', 'branch.main.remote', 'upstream');
      await real(dir, 'config', 'branch.main.merge', 'refs/heads/main');
      const e = await confiado().estado(dir);
      expect(e.remoto).toBe('https://ejemplo.test/repo.git');
    },
    PLAZO,
  );

  it(
    'bug 2: con un único remoto de otro nombre y sin seguimiento, también se reconoce',
    async () => {
      const dir = await repo('remoto-suelto');
      await prepararArchivo(dir);
      await real(dir, 'commit', '-q', '-m', 'uno');
      await real(dir, 'remote', 'add', 'github', 'https://ejemplo.test/otro.git');
      const e = await confiado().estado(dir);
      expect(e.remoto).toBe('https://ejemplo.test/otro.git');
    },
    PLAZO,
  );

  it(
    'bug 3: el grafo ofrece las ramas que solo están en el remoto',
    async () => {
      const dir = await repo('solo-remota');
      const bare = `${dir}-bare.git`;
      await real(raizTemporal, 'init', '--bare', '-b', 'main', bare.replace(/\\/g, '/'));
      await prepararArchivo(dir);
      await real(dir, 'commit', '-q', '-m', 'uno');
      await real(dir, 'remote', 'add', 'origin', bare.replace(/\\/g, '/'));
      await real(dir, 'push', '-u', 'origin', 'main');
      await real(dir, 'switch', '-c', 'novedad');
      await real(dir, 'push', '-u', 'origin', 'novedad');
      await real(dir, 'switch', 'main');
      await real(dir, 'branch', '-D', 'novedad');
      await real(dir, 'fetch', 'origin');
      // `origin/HEAD` (que `refname:short` deja como «origin» suelto) no debe colarse como rama.
      await real(dir, 'remote', 'set-head', 'origin', '-a');
      const g = await confiado().grafo(dir);
      expect(g.ramasRemotas).toContain('origin/novedad');
      expect(g.ramasRemotas).not.toContain('origin/main');
      expect(g.ramasRemotas.every((n) => n.includes('/'))).toBe(true);
      expect(g.ramas.map((r) => r.nombre)).not.toContain('novedad');
    },
    PLAZO,
  );
});
