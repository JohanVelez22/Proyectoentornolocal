import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Git } from '../src/git/git';
import {
  asegurarGitignore,
  secretosEnTexto,
  EXCLUSIONES_OBLIGATORIAS,
  gitignorePropuesto,
  motivoPorNombre,
  PublicadorGithub,
  validarNombreRepo,
} from '../src/git/publicarGithub';
import { ejecutorPorDefecto } from '../src/plataforma/win';
import type { Ejecutor } from '../src/plataforma/tipos';
import { carpetaTemporal } from './temporales';

const GH = 'C:\\Falso\\gh.exe';
const TOKEN = 'ghp_TokenDePruebaMuySecreto1234567890abcd';

describe('reglas de «Publicar en GitHub» (P5)', () => {
  it('motivoPorNombre: .env, claves, id_rsa*, credenciales, volcados y respaldos; .env.example no', () => {
    const casos: [string, number, string | null][] = [
      ['.env', 10, 'archivo_sensible'],
      ['config/.env.production', 10, 'archivo_sensible'],
      ['.env.example', 10, null],
      ['certs/servidor.pem', 10, 'archivo_sensible'],
      ['clave.key', 10, 'archivo_sensible'],
      ['.ssh/id_rsa', 10, 'archivo_sensible'],
      ['id_ed25519_trabajo', 10, 'archivo_sensible'],
      ['credentials.json', 10, 'archivo_sensible'],
      ['.aws/credentials', 10, 'archivo_sensible'],
      ['service-account-prod.json', 10, 'archivo_sensible'],
      ['backup.sql.gz', 10, 'volcado_sql'],
      ['datos.dump', 10, 'volcado_sql'],
      ['esquema.sql', 1000, null],
      ['grande.sql', 6 * 1024 * 1024, 'volcado_sql'],
      ['web.config.bak', 10, 'respaldo'],
      ['respaldo-2026.zip', 10, 'respaldo'],
      ['recursos.zip', 10, null],
      ['src/index.ts', 10, null],
    ];
    for (const [ruta, tam, motivo] of casos) expect(motivoPorNombre(ruta, tam), ruta).toBe(motivo);
  });

  it('secretosEnTexto encuentra tokens y claves por línea, sin devolver el valor; ignora ejemplos', () => {
    const texto = [
      'const a = 1;',
      `const t = "${TOKEN}";`,
      'AWS=AKIAABCDEFGHIJKLMNOP',
      '-----BEGIN OPENSSH PRIVATE KEY-----',
      'API_KEY=your-api-key-here-xxxxxxxxxx',
      'STRIPE_SECRET=sk_live_' + 'a1'.repeat(12),
      'DATABASE_URL=mysql://root:password@localhost/db',
      'DATABASE_URL=postgres://app:Xk92jfL0q@db.internal/app',
      'JWT_SECRET=9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c',
    ].join('\n');
    const r = secretosEnTexto(texto, 20);
    expect(r).toEqual([
      { linea: 2, detalle: 'github' },
      { linea: 3, detalle: 'aws' },
      { linea: 4, detalle: 'privada' },
      { linea: 6, detalle: 'stripe' },
      { linea: 8, detalle: 'url' },
      { linea: 9, detalle: 'asignacion' },
    ]);
    expect(JSON.stringify(r)).not.toContain(TOKEN);
  });

  it('el .gitignore siempre termina con las exclusiones obligatorias (aunque el usuario las quite o niegue)', () => {
    const t = asegurarGitignore('dist/\n!.env\n!*.key\n');
    const lineas = t.split('\n');
    for (const l of EXCLUSIONES_OBLIGATORIAS) expect(lineas).toContain(l);
    // Lo obligatorio va después de las negaciones del usuario: vuelve a excluir.
    expect(lineas.lastIndexOf('.env')).toBeGreaterThan(lineas.indexOf('!.env'));
    expect(lineas.lastIndexOf('*.key')).toBeGreaterThan(lineas.indexOf('!*.key'));
    expect(asegurarGitignore(gitignorePropuesto()).split('.env\n').length).toBe(2);
    // Sin líneas vacías al principio (el bloque obligatorio va al final).
    expect(asegurarGitignore(gitignorePropuesto()).startsWith('#')).toBe(true);
    for (const l of ['node_modules/', 'vendor/', '*.bak'])
      expect(gitignorePropuesto()).toContain(l);
  });

  it('validarNombreRepo', () => {
    expect(validarNombreRepo('mi-proyecto_1.0')).toBe('mi-proyecto_1.0');
    for (const malo of ['', '..', '-x', 'a/b', 'a b', 'x.git', 'ñ', 'a'.repeat(101), 3]) {
      expect(() => validarNombreRepo(malo), String(malo)).toThrow(
        expect.objectContaining({ codigo: 'github.nombre_invalido' }),
      );
    }
  });
});

/* ───────────── Con git real (aislado) y un gh falso: sin red ni cuentas ───────────── */

const hayGit = spawnSync('git', ['--version'], { windowsHide: true }).status === 0;
const previo = { global: process.env.GIT_CONFIG_GLOBAL, sistema: process.env.GIT_CONFIG_NOSYSTEM };
let configTemporal = '';
beforeAll(() => {
  configTemporal = mkdtempSync(path.join(tmpdir(), 'pel-gitcfg-'));
  const archivo = path.join(configTemporal, 'gitconfig');
  writeFileSync(archivo, '[user]\n\tname = Prueba\n\temail = prueba@example.com\n');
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

interface Llamada {
  cmd: string;
  args: string[];
  env?: Record<string, string>;
}

/** gh falso (sin red) + git real; `push` va al remoto local si se da `remoto`. */
function crear(o: { existe?: 'no' | 'vacio' | 'lleno'; fallarPush?: boolean; remoto?: string }): {
  p: PublicadorGithub;
  llamadas: Llamada[];
} {
  const llamadas: Llamada[] = [];
  const exec: Ejecutor = async (cmd, args, opts) => {
    llamadas.push({ cmd, args, env: opts?.env });
    if (cmd === GH) {
      if (args[0] === 'api' && args[1] === 'user')
        return { codigo: 0, stdout: 'johan\n', stderr: '' };
      if (args[0] === 'repo' && args[1] === 'view') {
        if ((o.existe ?? 'no') === 'no') {
          return {
            codigo: 1,
            stdout: '',
            stderr: "GraphQL: Could not resolve to a Repository with the name 'johan/x'.",
          };
        }
        return { codigo: 0, stdout: JSON.stringify({ isEmpty: o.existe === 'vacio' }), stderr: '' };
      }
      if (args[0] === 'repo' && args[1] === 'create') return { codigo: 0, stdout: '', stderr: '' };
      return { codigo: 1, stdout: '', stderr: 'orden de gh no esperada' };
    }
    if (args.includes('push') && (o.fallarPush || !o.remoto)) {
      return { codigo: o.fallarPush ? 1 : 0, stdout: '', stderr: o.fallarPush ? 'rejected' : '' };
    }
    return ejecutorPorDefecto(cmd, args, opts);
  };
  const git = new Git({ exec });
  // gh es falso; git es el del equipo, por su ruta completa (nunca se lanza por el nombre a secas).
  const gitReal = new Git().buscar('git');
  vi.spyOn(git, 'buscar').mockImplementation((n) => (n === 'gh' ? GH : gitReal));
  const p = new PublicadorGithub({
    exec,
    git,
    ...(o.remoto ? { urlRemoto: () => o.remoto! } : {}),
  });
  return { p, llamadas };
}

describe.skipIf(!hayGit)('PublicadorGithub con git real y gh falso', { timeout: 60_000 }, () => {
  async function proyecto(): Promise<string> {
    const dir = await carpetaTemporal('pel-pub-');
    escribir(dir, 'index.php', '<?php echo "hola";\n');
    escribir(dir, 'src/app.js', 'console.log(1);\n');
    escribir(dir, 'node_modules/lib/index.js', 'x\n');
    escribir(dir, 'vendor/autoload.php', '<?php\n');
    escribir(dir, '.env', 'APP_KEY=base64:abc\n');
    escribir(dir, '.env.example', 'APP_KEY=\n');
    return dir;
  }

  it('analizar una carpeta sin git: propone .gitignore, lista lo no ignorado y no cambia nada', async () => {
    const dir = await proyecto();
    escribir(dir, 'config/secretos.js', `module.exports = { t: "${TOKEN}" };\n`);
    const { p } = crear({});
    const a = await p.analizar(dir);
    expect(a.estado).toBe('listo');
    expect(a.esRepositorio).toBe(false);
    expect(a.seleccionable).toBe(true);
    expect(a.gitignore.existe).toBe(false);
    expect(a.gitignore.propuesto).toContain('node_modules/');
    const rutas = a.archivos.map((x) => x.ruta);
    expect(rutas).toEqual(['.env.example', 'config/secretos.js', 'index.php', 'src/app.js']);
    expect(a.hallazgos).toEqual([
      { ruta: 'config/secretos.js', motivo: 'token', linea: 1, detalle: 'github' },
    ]);
    expect(existsSync(path.join(dir, '.git'))).toBe(false);
    expect(existsSync(path.join(dir, '.gitignore'))).toBe(false);
  });

  it('bloquea si se elige un archivo con secretos; sin elegirlo, publica (privado) y sube lo elegido', async () => {
    const dir = await proyecto();
    escribir(dir, 'config/secretos.js', `module.exports = { t: "${TOKEN}" };\n`);
    const base = await carpetaTemporal('pel-pub-remoto-');
    const remoto = path.join(base, 'remoto.git');
    correr(base, 'init', '-q', '--bare', remoto);
    const { p, llamadas } = crear({ remoto });
    const a = await p.analizar(dir);
    const todos = a.archivos.map((x) => x.ruta);
    await expect(
      p.publicar(dir, {
        nombre: 'mi-web',
        visibilidad: 'privado',
        archivos: todos,
        gitignore: a.gitignore.propuesto,
      }),
    ).rejects.toMatchObject({ codigo: 'github.publicar_bloqueado', datos: { cantidad: 1 } });
    // Bloqueado antes de tocar nada.
    expect(existsSync(path.join(dir, '.git'))).toBe(false);
    expect(llamadas.some((l) => l.args.includes('create'))).toBe(false);

    const elegidos = todos.filter((r) => r !== 'config/secretos.js' && r !== 'src/app.js');
    const pasos: string[] = [];
    const r = await p.publicar(dir, {
      nombre: 'mi-web',
      visibilidad: 'privado',
      archivos: elegidos,
      gitignore: a.gitignore.propuesto,
      alPaso: (x) => pasos.push(x),
    });
    expect(r).toEqual({
      url: 'https://github.com/johan/mi-web',
      visibilidad: 'privado',
      archivos: 2,
      rama: 'main',
    });
    expect(pasos).toEqual(['revisar', 'preparar', 'crear', 'subir']);
    const crearRepo = llamadas.find((l) => l.cmd === GH && l.args[1] === 'create')!;
    expect(crearRepo.args).toEqual(['repo', 'create', 'johan/mi-web', '--private']);
    // Lo subido es exactamente lo elegido más el .gitignore (con las exclusiones obligatorias).
    const subido = correr(remoto, 'ls-tree', '-r', '--name-only', 'main').trim().split('\n').sort();
    expect(subido).toEqual(['.env.example', '.gitignore', 'index.php']);
    const ignore = readFileSync(path.join(dir, '.gitignore'), 'utf8');
    for (const l of EXCLUSIONES_OBLIGATORIAS) expect(ignore.split('\n')).toContain(l);
    // Nunca --force ni --all/--tags; ningún token en argumentos.
    for (const l of llamadas) {
      expect(l.args.join(' ')).not.toMatch(/--force|\s-f\b|--all|--tags|--mirror/);
      expect(l.args.join(' ')).not.toContain(TOKEN);
    }
    const push = llamadas.find((l) => l.args.includes('push'))!;
    expect(push.args.slice(-3)).toEqual(
      ['--set-upstream', 'origin', 'refs/heads/main:refs/heads/main'].slice(-3),
    );
    // El archivo no elegido sigue ahí, sin seguir.
    expect(existsSync(path.join(dir, 'src/app.js'))).toBe(true);
  });

  it('público solo con confirmación; un repositorio existente y no vacío detiene todo', async () => {
    const dir = await proyecto();
    const { p } = crear({ existe: 'lleno' });
    const a = await p.analizar(dir);
    const archivos = a.archivos.map((x) => x.ruta);
    await expect(
      p.publicar(dir, { nombre: 'web', visibilidad: 'publico', archivos, gitignore: null }),
    ).rejects.toMatchObject({ codigo: 'github.confirmar_publico' });
    await expect(
      p.publicar(dir, {
        nombre: 'web',
        visibilidad: 'publico',
        confirmarPublico: true,
        archivos,
        gitignore: null,
      }),
    ).rejects.toMatchObject({ codigo: 'github.remoto_no_vacio', datos: { nombre: 'johan/web' } });
    expect(existsSync(path.join(dir, '.git'))).toBe(false);
  });

  it('un repositorio existente y vacío se usa sin crearlo; con token, GH_TOKEN y cabecera (nunca en la URL)', async () => {
    const dir = await proyecto();
    const { p, llamadas } = crear({ existe: 'vacio' });
    const a = await p.analizar(dir);
    await p.publicar(dir, {
      nombre: 'web',
      visibilidad: 'publico',
      confirmarPublico: true,
      archivos: ['index.php'],
      gitignore: a.gitignore.propuesto,
      token: TOKEN,
    });
    expect(llamadas.some((l) => l.cmd === GH && l.args[1] === 'create')).toBe(false);
    const vista = llamadas.find((l) => l.cmd === GH && l.args[1] === 'view')!;
    expect(vista.env?.GH_TOKEN).toBe(TOKEN);
    expect(correr(dir, 'remote', 'get-url', 'origin').trim()).toBe(
      'https://github.com/johan/web.git',
    );
    const push = llamadas.find((l) => l.args.includes('push'))!;
    expect(JSON.stringify(push.args)).not.toContain(TOKEN);
    expect(Object.values(push.env ?? {}).some((v) => v.startsWith('Authorization: Basic '))).toBe(
      true,
    );
  });

  it('un proyecto que ya tiene remoto no se publica; uno con historial bloquea secretos del historial', async () => {
    const dir = await proyecto();
    correr(dir, 'init', '-q');
    correr(dir, 'remote', 'add', 'origin', 'https://github.com/otro/repo.git');
    const { p } = crear({});
    expect((await p.analizar(dir)).estado).toBe('tiene_remoto');
    await expect(
      p.publicar(dir, {
        nombre: 'x',
        visibilidad: 'privado',
        archivos: ['index.php'],
        gitignore: null,
      }),
    ).rejects.toMatchObject({ codigo: 'github.ya_tiene_remoto' });

    const otro = await carpetaTemporal('pel-pub-hist-');
    escribir(otro, 'a.txt', 'a\n');
    escribir(otro, 'id_rsa', 'x\n');
    correr(otro, 'init', '-q');
    correr(otro, 'add', '-A');
    correr(otro, 'commit', '-q', '-m', 'uno');
    correr(otro, 'rm', '-q', 'id_rsa');
    correr(otro, 'commit', '-q', '-m', 'dos');
    const h = await crear({}).p.analizar(otro);
    expect(h.tieneCommits).toBe(true);
    expect(h.seleccionable).toBe(false);
    expect(h.archivos.map((x) => x.ruta)).toEqual(['a.txt']);
    expect(h.hallazgos).toEqual([{ ruta: 'id_rsa', motivo: 'historial' }]);
    await expect(
      crear({}).p.publicar(otro, {
        nombre: 'x',
        visibilidad: 'privado',
        archivos: [],
        gitignore: null,
      }),
    ).rejects.toMatchObject({ codigo: 'github.publicar_bloqueado' });
  });

  it('rechaza archivos que no estaban en la lista y un push fallido no se reintenta a la fuerza', async () => {
    const dir = await proyecto();
    const { p, llamadas } = crear({ fallarPush: true });
    const a = await p.analizar(dir);
    await expect(
      p.publicar(dir, {
        nombre: 'x',
        visibilidad: 'privado',
        archivos: ['../fuera.txt'],
        gitignore: null,
      }),
    ).rejects.toMatchObject({ codigo: 'github.archivo_no_permitido' });
    await expect(
      p.publicar(dir, {
        nombre: 'x',
        visibilidad: 'privado',
        archivos: ['index.php'],
        gitignore: a.gitignore.propuesto,
      }),
    ).rejects.toMatchObject({ codigo: 'github.publicar_fallo', datos: { paso: 'subir' } });
    const push = llamadas.filter((l) => l.args.includes('push'));
    expect(push).toHaveLength(1);
    // Con la sesión de gh: gh como ayudante de credenciales solo para github.com y este proceso.
    const env = push[0]!.env ?? {};
    const pares = Object.keys(env)
      .filter((k) => k.startsWith('GIT_CONFIG_KEY_'))
      .map((k) => [env[k], env[k.replace('KEY', 'VALUE')]]);
    expect(pares).toContainEqual(['credential.https://github.com.helper', '']);
    expect(pares).toContainEqual([
      'credential.https://github.com.helper',
      `!'C:/Falso/gh.exe' auth git-credential`,
    ]);
  });
});
