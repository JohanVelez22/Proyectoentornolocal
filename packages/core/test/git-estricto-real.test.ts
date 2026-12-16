import { execFile, spawnSync } from 'node:child_process';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { promisify } from 'node:util';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Git } from '../src/git/git';

// Con git de verdad, en carpetas temporales: en un proyecto que NO es de confianza ninguna orden
// de la app llega a ejecutar un programa nombrado por el repositorio o por uno de sus submódulos.
// Cada caso lleva su control: la misma situación, sin la protección, sí lo ejecuta.

const correr = promisify(execFile);
const hayGit = spawnSync('git', ['--version'], { windowsHide: true }).status === 0;
const hayLfs = hayGit && spawnSync('git', ['lfs', 'version'], { windowsHide: true }).status === 0;
if (!hayGit) console.warn('git-estricto-real: se salta todo, no hay git en este equipo');
if (hayGit && !hayLfs) console.warn('git-estricto-real: se salta el caso de git-lfs, no está');

const sinConfianza = (): Git => new Git({ confianza: () => false });
const posix = (ruta: string): string => ruta.replace(/\\/g, '/');
const PLAZO = 120_000;

let raizTemporal: string;
let base: string;
let marca: string;
let previo: Record<string, string | undefined>;
const servidores: http.Server[] = [];

/** git a secas (sin ninguna protección de la app), para preparar y para los controles. */
async function real(cwd: string, ...args: string[]): Promise<string> {
  const r = await correr('git', ['-c', 'protocol.file.allow=always', ...args], {
    cwd,
    windowsHide: true,
  });
  return r.stdout;
}

async function repo(nombre: string): Promise<string> {
  const dir = path.join(base, nombre);
  mkdirSync(dir, { recursive: true });
  await real(dir, 'init', '-q', '-b', 'main');
  await real(dir, 'config', 'user.email', 'a@ejemplo.test');
  await real(dir, 'config', 'user.name', 'Ana');
  await real(dir, 'config', 'core.autocrlf', 'false');
  return dir;
}

/** Programa que deja la marca y devuelve lo que recibe: lo que pondría un repositorio ajeno. */
const dejaMarca = (resto = 'cat'): string => `touch '${posix(marca)}'; ${resto}`;

/** Cambia el contenido sin cambiar el tamaño, con otra fecha: git tiene que volver a mirarlo. */
function tocar(archivo: string, texto: string): void {
  writeFileSync(archivo, texto);
  const t = new Date(Date.now() + 20_000);
  utimesSync(archivo, t, t);
}

/** Proyecto con un submódulo cuyo propio config nombra un filtro para `a.txt`. */
async function conSubmodulo(): Promise<{ raiz: string; sub: string }> {
  const origen = await repo('origen-sub');
  writeFileSync(path.join(origen, 'a.txt'), 'uno\n');
  await real(origen, 'add', '.');
  await real(origen, 'commit', '-q', '-m', 'sub');
  const raiz = await repo('raiz');
  writeFileSync(path.join(raiz, 'r.txt'), 'raiz\n');
  await real(raiz, 'add', '.');
  await real(raiz, 'submodule', 'add', '-q', posix(origen), 'sub');
  await real(raiz, 'commit', '-q', '-m', 'raiz');
  // El remoto de la raíz y el del submódulo quedan como direcciones de red (lo que se admite).
  await real(raiz, 'config', 'submodule.sub.url', 'https://ejemplo.test/sub.git');
  const sub = path.join(raiz, 'sub');
  return { raiz, sub };
}

beforeAll(() => {
  if (!hayGit) return;
  raizTemporal = mkdtempSync(path.join(os.tmpdir(), 'pel-git-estricto-'));
  base = raizTemporal;
  // Ni la configuración del usuario ni la del sistema: solo lo que se escribe aquí.
  const global = path.join(base, 'gitconfig-global');
  writeFileSync(
    global,
    hayLfs
      ? '[filter "lfs"]\n\tclean = git-lfs clean -- %f\n\tsmudge = git-lfs smudge -- %f\n\tprocess = git-lfs filter-process\n\trequired = true\n'
      : '',
  );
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
afterEach(async () => {
  for (const s of servidores.splice(0)) await new Promise((r) => s.close(() => r(null)));
});

let n = 0;
async function nuevaBase(): Promise<void> {
  const global = process.env.GIT_CONFIG_GLOBAL!;
  base = path.join(path.dirname(global), `caso-${++n}`);
  mkdirSync(base);
  marca = path.join(base, 'marca');
}

describe.skipIf(!hayGit)('git real en un proyecto que no es de confianza', () => {
  it(
    'estado y cambios no entran en un submódulo: su filtro no se ejecuta',
    async () => {
      await nuevaBase();
      const { raiz, sub } = await conSubmodulo();
      await real(sub, 'config', 'filter.marca.clean', dejaMarca());
      const atributos = (await real(sub, 'rev-parse', '--git-path', 'info/attributes')).trim();
      mkdirSync(path.dirname(path.resolve(sub, atributos)), { recursive: true });
      writeFileSync(path.resolve(sub, atributos), 'a.txt filter=marca\n');
      // Un `.gitmodules` que pide mirar siempre dentro del submódulo.
      await real(raiz, 'config', '-f', '.gitmodules', 'submodule.sub.ignore', 'none');
      tocar(path.join(sub, 'a.txt'), 'dos\n');

      const git = sinConfianza();
      const estado = await git.estado(raiz);
      expect(estado.rama).toBe('main');
      const cambios = await git.cambios(raiz);
      expect(JSON.stringify(cambios)).toContain('.gitmodules');
      await git.diffArchivo(raiz, '.gitmodules', 'sinPreparar').catch(() => undefined);
      await git.diffPreparado(raiz);
      expect(existsSync(marca), 'con la protección').toBe(false);

      // Control: sin la protección, lo mismo sí ejecuta el filtro del submódulo.
      tocar(path.join(sub, 'a.txt'), 'tre\n');
      await real(raiz, 'status');
      expect(existsSync(marca), 'control').toBe(true);
    },
    PLAZO,
  );

  it(
    'lo que toca el árbol no se ejecuta si el repositorio tiene submódulos',
    async () => {
      await nuevaBase();
      const { raiz } = await conSubmodulo();
      writeFileSync(path.join(raiz, 'r.txt'), 'otra\n');
      await real(raiz, 'add', 'r.txt');
      const antes = (await real(raiz, 'rev-parse', 'HEAD')).trim();
      await expect(sinConfianza().commitPreparado(raiz, 'no debe pasar')).rejects.toMatchObject({
        codigo: 'git.config_no_confiable',
        datos: { clave: 'submodule' },
      });
      expect((await real(raiz, 'rev-parse', 'HEAD')).trim()).toBe(antes);
      // Con confianza, sí.
      await new Git({ confianza: () => true }).commitPreparado(raiz, 'con confianza');
      expect((await real(raiz, 'rev-parse', 'HEAD')).trim()).not.toBe(antes);
    },
    PLAZO,
  );

  it(
    'traer no recorre los submódulos: el programa que nombra el del submódulo no se ejecuta',
    async () => {
      await nuevaBase();
      const { raiz, sub } = await conSubmodulo();
      // El remoto de la raíz, servido por HTTP en este equipo (una dirección de red de verdad).
      const publicado = path.join(base, 'publicado.git');
      await real(base, 'clone', '-q', '--bare', posix(raiz), publicado);
      await real(publicado, 'update-server-info');
      const servidor = http.createServer((req, res) => {
        const rel = decodeURIComponent((req.url ?? '').split('?')[0]!).replace(/^\/raiz\.git/, '');
        const archivo = path.join(publicado, rel);
        if (!archivo.startsWith(publicado) || !existsSync(archivo) || rel.endsWith('/')) {
          res.writeHead(404).end();
          return;
        }
        res.writeHead(200).end(readFileSync(archivo));
      });
      servidores.push(servidor);
      await new Promise<void>((r) => servidor.listen(0, '127.0.0.1', r));
      const puerto = (servidor.address() as { port: number }).port;
      await real(raiz, 'remote', 'add', 'origin', `http://127.0.0.1:${puerto}/raiz.git`);
      await real(raiz, 'fetch', '-q', 'origin');
      await real(raiz, 'branch', '-q', '--set-upstream-to=origin/main', 'main');
      // El submódulo nombra el programa que atiende su remoto, y `.gitmodules` pide recorrerlo.
      await real(sub, 'config', 'remote.origin.uploadpack', dejaMarca('git-upload-pack'));
      await real(
        raiz,
        'config',
        '-f',
        '.gitmodules',
        'submodule.sub.fetchRecurseSubmodules',
        'true',
      );

      const previa = await sinConfianza().previaTraer(raiz);
      expect(previa.estado).not.toBe('error');
      expect(existsSync(marca), 'con la protección').toBe(false);

      // Control: un `git fetch --prune` sin la protección sí lo ejecuta.
      await real(raiz, 'fetch', '--prune').catch(() => undefined);
      expect(existsSync(marca), 'control').toBe(true);
    },
    PLAZO,
  );

  it(
    'un programa de mantenimiento nombrado por el repositorio: git no se ejecuta',
    async () => {
      await nuevaBase();
      const raiz = await repo('raiz');
      writeFileSync(path.join(raiz, 'r.txt'), 'raiz\n');
      await real(raiz, 'add', '.');
      await real(raiz, 'commit', '-q', '-m', 'uno');
      // Un objeto suelto sin referencia, para que el mantenimiento tenga algo que decidir.
      writeFileSync(path.join(raiz, 'suelto.txt'), 'suelto\n');
      await real(raiz, 'hash-object', '-w', 'suelto.txt');
      await real(raiz, 'config', 'gc.recentObjectsHook', dejaMarca('true'));

      const git = sinConfianza();
      for (const orden of [
        () => git.estado(raiz),
        () => git.cambios(raiz),
        () => git.previaTraer(raiz),
        () => git.commitPreparado(raiz, 'x'),
      ]) {
        await expect(orden()).rejects.toMatchObject({
          codigo: 'git.config_no_confiable',
          datos: { clave: 'gc.recentobjectshook' },
        });
      }
      expect(existsSync(marca), 'con la protección').toBe(false);

      // Control: el mantenimiento de git sí lo ejecuta.
      await real(raiz, 'gc', '--quiet', '--prune=now').catch(() => undefined);
      expect(existsSync(marca), 'control').toBe(true);
    },
    PLAZO,
  );

  it.skipIf(!hayLfs)(
    'una extensión de git-lfs nombrada por el repositorio: git no se ejecuta',
    async () => {
      await nuevaBase();
      const raiz = await repo('raiz');
      writeFileSync(path.join(raiz, '.gitattributes'), '*.bin filter=lfs\n');
      writeFileSync(path.join(raiz, 'r.txt'), 'raiz\n');
      await real(raiz, 'add', '.');
      await real(raiz, 'commit', '-q', '-m', 'uno');
      // git-lfs lanza la extensión directamente (sin consola): un solo programa con su argumento,
      // sin comillas, que en Linux y macOS formarían parte del nombre.
      await real(raiz, 'config', 'lfs.extension.marca.clean', `touch ${posix(marca)}`);
      await real(raiz, 'config', 'lfs.extension.marca.smudge', 'cat');
      await real(raiz, 'config', 'lfs.extension.marca.priority', '0');
      writeFileSync(path.join(raiz, 'dato.bin'), 'binario\n');

      const git = sinConfianza();
      await expect(git.estado(raiz)).rejects.toMatchObject({
        codigo: 'git.config_no_confiable',
        datos: { clave: 'lfs.extension.marca.clean' },
      });
      await expect(git.cambios(raiz)).rejects.toMatchObject({ codigo: 'git.config_no_confiable' });
      expect(existsSync(marca), 'con la protección').toBe(false);

      // Control: preparar el archivo sin la protección sí ejecuta la extensión.
      await real(raiz, 'add', 'dato.bin').catch(() => undefined);
      expect(existsSync(marca), 'control').toBe(true);
    },
    PLAZO,
  );

  it(
    'el proyecto es una subcarpeta: los submódulos del resto del repositorio también cuentan',
    async () => {
      await nuevaBase();
      const { raiz } = await conSubmodulo();
      const web = path.join(raiz, 'web');
      mkdirSync(web);
      writeFileSync(path.join(web, 'w.txt'), 'web\n');
      await real(raiz, 'add', 'web/w.txt');
      await expect(sinConfianza().commitPreparado(web, 'x')).rejects.toMatchObject({
        codigo: 'git.config_no_confiable',
        datos: { clave: 'submodule' },
      });
    },
    PLAZO,
  );

  it(
    'una configuración enorme, que no se puede leer entera: git no se ejecuta',
    async () => {
      await nuevaBase();
      const raiz = await repo('raiz');
      writeFileSync(path.join(raiz, 'r.txt'), 'uno\n');
      await real(raiz, 'add', '.');
      await real(raiz, 'commit', '-q', '-m', 'uno');
      await real(raiz, 'config', 'filter.q.clean', dejaMarca());
      mkdirSync(path.join(raiz, '.git', 'info'), { recursive: true });
      writeFileSync(path.join(raiz, '.git', 'info', 'attributes'), 'r.txt filter=q\n');
      appendFileSync(
        path.join(raiz, '.git', 'config'),
        '[branch "r"]\n' + `\tdescription = ${'x'.repeat(1000)}\n`.repeat(20_000),
      );
      tocar(path.join(raiz, 'r.txt'), 'dos\n');

      const git = sinConfianza();
      // Dos veces: un intento fallido no cuenta como revisado.
      for (let i = 0; i < 2; i++) {
        await expect(git.estado(raiz)).rejects.toMatchObject({
          codigo: 'git.config_no_confiable',
        });
      }
      expect(existsSync(marca), 'con la protección').toBe(false);

      await real(raiz, 'status', '--porcelain');
      expect(existsSync(marca), 'control').toBe(true);
    },
    PLAZO,
  );

  it.each(['remotes', 'branches'])(
    'un remoto en el formato antiguo (%s), que no sale en la configuración: git no se ejecuta',
    async (carpeta) => {
      await nuevaBase();
      const raiz = await repo('raiz');
      const otro = await repo('otro');
      writeFileSync(path.join(otro, 'o.txt'), 'otro\n');
      await real(otro, 'add', '.');
      await real(otro, 'commit', '-q', '-m', 'otro');
      const dir = path.join(raiz, '.git', carpeta);
      mkdirSync(dir, { recursive: true });
      // La carpeta vacía la crean las versiones antiguas de git: no impide nada.
      await expect(sinConfianza().estado(raiz)).resolves.toBeDefined();
      writeFileSync(
        path.join(dir, 'viejo'),
        carpeta === 'remotes' ? `URL: ${posix(otro)}\n` : `${posix(otro)}#main\n`,
      );
      await expect(sinConfianza().previaTraer(raiz)).rejects.toMatchObject({
        codigo: 'git.config_no_confiable',
        datos: { clave: carpeta },
      });
      // Control: git a secas sí lo obedece.
      await real(raiz, 'fetch', '-q', 'viejo');
      expect(existsSync(path.join(raiz, '.git', 'FETCH_HEAD'))).toBe(true);
    },
    PLAZO,
  );

  it(
    'una carpeta sin repositorio sigue diciendo lo suyo',
    async () => {
      await nuevaBase();
      const suelta = path.join(base, 'suelta');
      mkdirSync(suelta);
      await expect(sinConfianza().estado(suelta)).rejects.not.toMatchObject({
        codigo: 'git.config_no_confiable',
      });
    },
    PLAZO,
  );

  it(
    'sin submódulos y con una configuración normal, todo sigue funcionando',
    async () => {
      await nuevaBase();
      const raiz = await repo('raiz');
      writeFileSync(path.join(raiz, 'r.txt'), 'raiz\n');
      await real(raiz, 'add', '.');
      const git = sinConfianza();
      await git.commitPreparado(raiz, 'primero');
      tocar(path.join(raiz, 'r.txt'), 'otra\n');
      expect((await git.estado(raiz)).cambiosLocales).toBe(1);
      expect(JSON.stringify(await git.cambios(raiz))).toContain('r.txt');
      expect((await git.grafo(raiz)).commits).toHaveLength(1);
      rmSync(marca, { force: true });
    },
    PLAZO,
  );
});
