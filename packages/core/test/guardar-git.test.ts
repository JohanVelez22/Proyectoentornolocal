import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { Git } from '../src/git/git';
import { GuardadorGit } from '../src/git/guardarGit';
import { ejecutorPorDefecto } from '../src/plataforma/win';
import { carpetaTemporal } from './temporales';

/** El ciclo completo con git de verdad y un remoto en una carpeta: nada sale del equipo. */
const git = (cwd: string, ...a: string[]): string => {
  const r = spawnSync('git', a, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const TOKEN = 'ghp_' + 'TokenDePruebaMuySecreto1234567890abcd';

describe('preparar, firmar y subir (repositorio real)', () => {
  let raiz: string;
  let remoto: string;
  let g: GuardadorGit;
  let lector: Git;
  const escribir = (r: string, t: string): void => {
    mkdirSync(path.dirname(path.join(raiz, r)), { recursive: true });
    writeFileSync(path.join(raiz, r), t);
  };

  beforeEach(async () => {
    const base = await carpetaTemporal('guardar-git-');
    raiz = path.join(base, 'mi proyecto ñ');
    remoto = path.join(base, 'remoto.git');
    mkdirSync(raiz);
    git(base, 'init', '--bare', '-b', 'main', remoto);
    git(raiz, 'init', '-b', 'main');
    lector = new Git({ exec: ejecutorPorDefecto });
    g = new GuardadorGit({
      exec: ejecutorPorDefecto,
      git: lector,
      entornoPush: () => lector.entornoGit(),
    });
  });

  it('prepara, saca, firma, guarda y sube; repetir no sube nada', async () => {
    escribir('índice.php', '<?php echo 1;');
    escribir('src/[a].js', 'let a = 1;');
    expect(await g.preparar(raiz, ['índice.php', 'src/[a].js'], true)).toEqual({
      hechos: 2,
      bloqueados: [],
    });
    // Sin commits todavía también se puede sacar, y el archivo sigue ahí.
    expect((await g.preparar(raiz, ['src/[a].js'], false)).hechos).toBe(1);
    expect(existsSync(path.join(raiz, 'src/[a].js'))).toBe(true);
    expect(await g.guardarIdentidad(raiz, 'Ana Prueba', 'ana@ejemplo.test')).toEqual({
      nombre: 'Ana Prueba',
      correo: 'ana@ejemplo.test',
    });
    await lector.commitPreparado(raiz, 'Primer commit');
    expect(git(raiz, 'log', '-1', '--format=%an|%s')).toBe('Ana Prueba|Primer commit');
    expect((await g.subir(raiz, { confirmado: true })).estado).toBe('sin_remoto');

    git(raiz, 'remote', 'add', 'origin', remoto);
    await expect(g.subir(raiz, { confirmado: false })).rejects.toThrow();
    expect(await g.subir(raiz, { confirmado: true })).toMatchObject({
      estado: 'subido',
      commits: 1,
      destino: 'origin/main',
    });
    expect(git(remoto, 'log', '-1', '--format=%s', 'main')).toBe('Primer commit');
    expect((await g.subir(raiz, { confirmado: true })).estado).toBe('al_dia');

    // Con historial, sacar un archivo modificado no pierde lo escrito.
    escribir('índice.php', '<?php echo 2;');
    await g.preparar(raiz, ['índice.php'], true);
    await g.preparar(raiz, ['índice.php'], false);
    expect(readFileSync(path.join(raiz, 'índice.php'), 'utf8')).toBe('<?php echo 2;');
    // Borrar también es un cambio que se guarda.
    rmSync(path.join(raiz, 'índice.php'));
    expect((await g.preparar(raiz, ['índice.php'], true)).hechos).toBe(1);
  });

  it('las claves no entran en el commit ni salen aunque ya estén en el historial', async () => {
    git(raiz, 'remote', 'add', 'origin', remoto);
    await g.guardarIdentidad(raiz, 'Ana', 'ana@ejemplo.test');
    escribir('.env', 'DB_PASSWORD=secreta');
    escribir('config.js', `const t = "${TOKEN}";`);
    escribir('ok.txt', 'hola');
    const r = await g.preparar(raiz, ['.env', 'config.js', 'ok.txt'], true);
    expect(r.hechos).toBe(1);
    expect(r.bloqueados.map((b) => b.ruta).sort()).toEqual(['.env', 'config.js']);
    expect(git(raiz, 'diff', '--cached', '--name-only')).toBe('ok.txt');

    git(raiz, 'add', '-f', 'config.js');
    git(raiz, 'commit', '-qm', 'con clave');
    escribir('config.js', 'const t = "";');
    git(raiz, 'commit', '-qam', 'sin clave');
    const s = await g.subir(raiz, { confirmado: true });
    expect(s.estado).toBe('bloqueado');
    expect(s.bloqueados).toMatchObject([{ ruta: 'config.js', motivo: 'historial' }]);
    expect(JSON.stringify(s)).not.toContain(TOKEN);
    expect(git(remoto, 'for-each-ref')).toBe('');
  });

  it('lo que ya estaba en el repositorio no vuelve a bloquear, y lo nuevo se puede admitir', async () => {
    git(raiz, 'remote', 'add', 'origin', remoto);
    await g.guardarIdentidad(raiz, 'Ana', 'ana@ejemplo.test');
    escribir('prueba.js', `const t = "${TOKEN}";\n`);
    git(raiz, 'add', '-A');
    git(raiz, 'commit', '-qm', 'ejemplo');
    // Primera subida: hay que decir que no es de verdad.
    expect((await g.subir(raiz, { confirmado: true })).estado).toBe('bloqueado');
    expect((await g.subir(raiz, { confirmado: true, admitidos: ['prueba.js'] })).estado).toBe(
      'subido',
    );
    // Cambiar otra línea del mismo archivo ya no pregunta nada, ni moviendo la de antes.
    escribir('prueba.js', `// nota\n  const t = "${TOKEN}";\nlet b = 1;\n`);
    expect(await g.preparar(raiz, ['prueba.js'], true)).toEqual({ hechos: 1, bloqueados: [] });
    await lector.commitPreparado(raiz, 'otra línea');
    expect((await g.subir(raiz, { confirmado: true })).estado).toBe('subido');
    // Una clave nueva en ese archivo sí se detiene, salvo que se admita.
    escribir('prueba.js', `const t = "${TOKEN}";\nconst u = "${TOKEN}zz";\n`);
    expect((await g.preparar(raiz, ['prueba.js'], true)).bloqueados).toHaveLength(1);
    expect((await g.preparar(raiz, ['prueba.js'], true, ['prueba.js'])).hechos).toBe(1);
    // Un .env o una clave privada no se admiten nunca.
    escribir('.env', 'A=1');
    escribir('llave.txt', ['-----BEGIN', 'PRIVATE KEY-----'].join(' '));
    const r = await g.preparar(raiz, ['.env', 'llave.txt'], true, ['.env', 'llave.txt']);
    expect(r.hechos).toBe(0);
  });

  it('si el remoto avanzó, pide traer primero y no lo pisa', async () => {
    git(raiz, 'remote', 'add', 'origin', remoto);
    await g.guardarIdentidad(raiz, 'Ana', 'ana@ejemplo.test');
    escribir('a.txt', '1');
    await g.preparar(raiz, ['a.txt'], true);
    await lector.commitPreparado(raiz, 'uno');
    await g.subir(raiz, { confirmado: true });
    const otra = path.join(path.dirname(raiz), 'otra');
    git(path.dirname(raiz), 'clone', '-q', remoto, otra);
    writeFileSync(path.join(otra, 'b.txt'), '2');
    git(otra, 'add', '.');
    git(otra, '-c', 'user.name=Luis', '-c', 'user.email=l@e.test', 'commit', '-qm', 'de Luis');
    git(otra, 'push', '-q');
    escribir('c.txt', '3');
    await g.preparar(raiz, ['c.txt'], true);
    await lector.commitPreparado(raiz, 'mío');
    expect((await g.subir(raiz, { confirmado: true })).estado).toBe('traer_primero');
    expect(git(remoto, 'log', '-1', '--format=%s', 'main')).toBe('de Luis');
  });

  it('rechaza rutas que no están en la lista y firmas peligrosas', async () => {
    await expect(g.preparar(raiz, ['../fuera.txt'], true)).rejects.toThrow();
    await expect(g.guardarIdentidad(raiz, '--global', 'a@b.c')).rejects.toThrow();
    await expect(g.guardarIdentidad(raiz, 'Ana', 'no-es-correo')).rejects.toThrow();
  });
});
