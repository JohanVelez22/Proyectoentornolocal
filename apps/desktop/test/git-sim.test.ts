import { describe, expect, it } from 'vitest';
import {
  ancestros,
  commitsHuerfanos,
  ejecutarSim,
  estadoInicial,
  grafoDe,
  MAX_COMMITS_SIM,
  nombreArchivoValido,
  nombreRamaValido,
  resolverReferencia,
  RETOS_SIM,
  tokenizar,
  type EstadoSim,
} from '../src/renderer/utilidades/gitSim';

/** Corre una lista de comandos y devuelve el estado final y la salida de cada uno. */
function correr(comandos: string[], desde: EstadoSim = estadoInicial()) {
  let e = desde;
  const salidas: { linea: string; salida: string[]; error: boolean }[] = [];
  for (const linea of comandos) {
    const r = ejecutarSim(e, linea);
    salidas.push({ linea, salida: r.salida, error: r.error });
    e = r.estado;
  }
  return { e, salidas, ultima: salidas[salidas.length - 1]! };
}

const BASE = ['git init', 'echo hola > notas.txt', 'git add notas.txt', 'git commit -m "primero"'];

describe('tokenizar', () => {
  it('respeta las comillas y rechaza las sin cerrar', () => {
    expect(tokenizar('git commit -m "un mensaje largo"')).toEqual([
      'git',
      'commit',
      '-m',
      'un mensaje largo',
    ]);
    expect(tokenizar("echo 'a b' > f")).toEqual(['echo', 'a b', '>', 'f']);
    expect(tokenizar('git commit -m ""')).toEqual(['git', 'commit', '-m', '']);
    expect(tokenizar('echo "sin cerrar')).toBeNull();
    expect(tokenizar('   ')).toEqual([]);
  });
});

describe('validaciones', () => {
  it('nombres de rama y de archivo', () => {
    expect(nombreRamaValido('feature/login')).toBe(true);
    expect(nombreRamaValido('a..b')).toBe(false);
    expect(nombreRamaValido('-x')).toBe(false);
    expect(nombreRamaValido('con espacio')).toBe(false);
    expect(nombreRamaValido('x.lock')).toBe(false);
    expect(nombreArchivoValido('notas.txt')).toBe(true);
    expect(nombreArchivoValido('../etc/passwd')).toBe(false);
    expect(nombreArchivoValido('C:\\x')).toBe(false);
    expect(nombreArchivoValido('.git')).toBe(false);
  });
});

describe('init, status, add y commit', () => {
  it('sin repositorio, los comandos de git fallan como git', () => {
    const r = ejecutarSim(estadoInicial(), 'git status');
    expect(r.error).toBe(true);
    expect(r.salida[0]).toContain('not a git repository');
  });

  it('init crea main sin commits y repetirlo lo avisa', () => {
    const { e, salidas } = correr(['git init', 'git init']);
    expect(e.iniciado).toBe(true);
    expect(e.ramas).toEqual({ main: null });
    expect(salidas[0]!.salida[0]).toContain('Initialized empty Git repository');
    expect(salidas[1]!.salida[0]).toContain('Reinitialized');
  });

  it('status distingue sin seguimiento, preparado y modificado', () => {
    let { e } = correr(['git init', 'echo a > a.txt']);
    expect(ejecutarSim(e, 'git status').salida.join('\n')).toContain('Untracked files');
    ({ e } = correr(['git add a.txt'], e));
    expect(ejecutarSim(e, 'git status').salida.join('\n')).toContain('new file:   a.txt');
    ({ e } = correr(['git commit -m "uno"', 'echo b > a.txt'], e));
    const s = ejecutarSim(e, 'git status').salida.join('\n');
    expect(s).toContain('Changes not staged for commit');
    expect(s).toContain('modified:   a.txt');
  });

  it('commit guarda lo preparado, mueve la rama y no deja nada pendiente', () => {
    const { e, ultima } = correr(BASE);
    expect(ultima.error).toBe(false);
    expect(ultima.salida[0]).toMatch(/^\[main [0-9a-f]{7}\] primero$/);
    expect(e.orden).toHaveLength(1);
    expect(e.ramas['main']).toBe(e.orden[0]);
    expect(ejecutarSim(e, 'git status').salida.join('\n')).toContain('working tree clean');
  });

  it('commit sin nada preparado o sin mensaje falla', () => {
    expect(correr([...BASE, 'git commit -m "otra vez"']).ultima.error).toBe(true);
    expect(correr(['git init', 'git commit -m "x"']).ultima.salida[0]).toContain(
      'nothing to commit',
    );
    expect(correr([...BASE, 'echo x > b.txt', 'git add b.txt', 'git commit']).ultima.error).toBe(
      true,
    );
    expect(correr([...BASE, 'echo x > b.txt', 'git commit -m "x"']).ultima.salida[0]).toContain(
      'no changes added to commit',
    );
  });

  it('commit -a incluye los archivos ya seguidos pero no los nuevos', () => {
    const { e, ultima } = correr([
      ...BASE,
      'echo cambio > notas.txt',
      'echo nuevo > n.txt',
      'git commit -am "todo"',
    ]);
    expect(ultima.error).toBe(false);
    const c = e.commits[e.ramas['main']!]!;
    expect(c.arbol).toEqual({ 'notas.txt': 'cambio' });
  });

  it('add de un archivo que no existe falla y add . prepara todo', () => {
    expect(correr(['git init', 'git add nada.txt']).ultima.salida[0]).toContain('did not match');
    const { e } = correr(['git init', 'touch a b', 'git add .']);
    expect(Object.keys(e.indice).sort()).toEqual(['a', 'b']);
  });

  it('los ids son deterministas y distintos', () => {
    const a = correr(BASE).e;
    const b = correr(BASE).e;
    expect(a.orden).toEqual(b.orden);
    const c = correr([...BASE, 'echo 2 > notas.txt', 'git commit -am "dos"']).e;
    expect(new Set(c.orden).size).toBe(2);
  });
});

describe('ramas y cambio de rama', () => {
  it('branch crea, lista y borra; no se borra la actual ni una sin fusionar', () => {
    let { e } = correr([...BASE, 'git branch dev']);
    expect(ejecutarSim(e, 'git branch').salida).toEqual(['  dev', '* main']);
    expect(ejecutarSim(e, 'git branch dev').error).toBe(true);
    expect(ejecutarSim(e, 'git branch -d main').salida[0]).toContain('Cannot delete');
    ({ e } = correr(['git branch -d dev'], e));
    expect(Object.keys(e.ramas)).toEqual(['main']);
    const sinFusion = correr([
      ...BASE,
      'git switch -c x',
      'echo 1 > x.txt',
      'git add x.txt',
      'git commit -m "x"',
      'git switch main',
      'git branch -d x',
    ]);
    expect(sinFusion.ultima.salida[0]).toContain('not fully merged');
    expect(correr([...BASE, 'git branch ra..ma']).ultima.error).toBe(true);
  });

  it('branch sin commits falla como git', () => {
    expect(correr(['git init', 'git branch dev']).ultima.error).toBe(true);
  });

  it('switch -c y checkout -b crean y cambian; cambiar a la actual lo dice', () => {
    let r = correr([...BASE, 'git switch -c a']);
    expect(r.e.cabeza).toEqual({ tipo: 'rama', nombre: 'a' });
    expect(r.ultima.salida[0]).toBe("Switched to a new branch 'a'");
    r = correr(['git checkout -b b', 'git checkout b'], r.e);
    expect(r.salidas[0]!.salida[0]).toBe("Switched to a new branch 'b'");
    expect(r.ultima.salida[0]).toBe("Already on 'b'");
    expect(correr([...BASE, 'git switch nada']).ultima.error).toBe(true);
  });

  it('al cambiar de rama la carpeta de trabajo sigue a la rama', () => {
    const r = correr([
      ...BASE,
      'git switch -c dev',
      'echo otro > dev.txt',
      'git add dev.txt',
      'git commit -m "dev"',
      'ls',
      'git switch main',
      'ls',
    ]);
    const ls = r.salidas.filter((s) => s.linea === 'ls').map((s) => s.salida[0]);
    expect(ls).toEqual(['dev.txt  notas.txt', 'notas.txt']);
  });

  it('con cambios sin confirmar que chocarían, no deja cambiar', () => {
    const r = correr([
      ...BASE,
      'git switch -c dev',
      'echo en-dev > notas.txt',
      'git commit -am "dev"',
      'git switch main',
      'echo sucio > notas.txt',
      'git switch dev',
    ]);
    expect(r.ultima.error).toBe(true);
    expect(r.ultima.salida[0]).toContain('would be overwritten by checkout');
    expect(r.e.cabeza).toEqual({ tipo: 'rama', nombre: 'main' });
  });

  it('checkout de un commit deja la cabeza desvinculada', () => {
    const base = correr([...BASE, 'echo 2 > notas.txt', 'git commit -am "dos"']);
    const primero = base.e.orden[0]!;
    const r = correr([`git checkout ${primero}`], base.e);
    expect(r.e.cabeza).toEqual({ tipo: 'desvinculada', id: primero });
    expect(r.e.trabajo['notas.txt']).toBe('hola');
    expect(ejecutarSim(r.e, 'git status').salida[0]).toContain('HEAD detached at');
  });
});

describe('merge', () => {
  it('avance rápido: main se mueve sin commit nuevo', () => {
    const r = correr([
      ...BASE,
      'git switch -c dev',
      'echo x > x.txt',
      'git add x.txt',
      'git commit -m "x"',
      'git switch main',
      'git merge dev',
    ]);
    expect(r.ultima.salida).toContain('Fast-forward');
    expect(r.e.ramas['main']).toBe(r.e.ramas['dev']);
    expect(r.e.orden).toHaveLength(2);
    expect(r.e.trabajo['x.txt']).toBe('x');
  });

  it('ya al día no hace nada', () => {
    const r = correr([...BASE, 'git branch dev', 'git merge dev']);
    expect(r.ultima.salida[0]).toBe('Already up to date.');
  });

  it('ramas que divergen sin tocar lo mismo: commit de fusión con dos padres', () => {
    const r = correr([
      ...BASE,
      'git switch -c dev',
      'echo d > d.txt',
      'git add d.txt',
      'git commit -m "dev"',
      'git switch main',
      'echo m > m.txt',
      'git add m.txt',
      'git commit -m "main"',
      'git merge dev',
    ]);
    expect(r.ultima.error).toBe(false);
    const cab = r.e.commits[r.e.ramas['main']!]!;
    expect(cab.padres).toHaveLength(2);
    expect(Object.keys(cab.arbol).sort()).toEqual(['d.txt', 'm.txt', 'notas.txt']);
    expect(grafoDe(r.e).nodos.find((n) => n.id === cab.id)!.esMerge).toBe(true);
  });

  it('conflicto: marca el archivo, bloquea el commit hasta resolverlo y se puede abortar', () => {
    const base = correr([
      ...BASE,
      'git switch -c dev',
      'echo version-dev > notas.txt',
      'git commit -am "dev"',
      'git switch main',
      'echo version-main > notas.txt',
      'git commit -am "main"',
      'git merge dev',
    ]);
    expect(base.ultima.error).toBe(true);
    expect(base.ultima.salida[0]).toContain('CONFLICT (content): Merge conflict in notas.txt');
    expect(base.e.trabajo['notas.txt']).toContain('<<<<<<< HEAD');
    expect(base.e.fusion).not.toBeNull();
    // Commit con las marcas: no se deja.
    const mal = correr(['git add notas.txt', 'git commit -m "fusion"'], base.e);
    expect(mal.ultima.error).toBe(true);
    // Resuelto: se deja y queda con dos padres.
    const bien = correr(
      ['echo resuelto > notas.txt', 'git add notas.txt', 'git commit -m "fusion"'],
      base.e,
    );
    expect(bien.ultima.error).toBe(false);
    expect(bien.e.fusion).toBeNull();
    expect(bien.e.commits[bien.e.ramas['main']!]!.padres).toHaveLength(2);
    // Abortar vuelve al estado limpio.
    const abort = correr(['git merge --abort', 'git status'], base.e);
    expect(abort.e.fusion).toBeNull();
    expect(abort.ultima.salida.join('\n')).toContain('working tree clean');
  });

  it('no se puede fusionar con cambios sin confirmar ni con una rama que no existe', () => {
    expect(
      correr([...BASE, 'git branch dev', 'echo x > notas.txt', 'git merge dev']).ultima.error,
    ).toBe(true);
    expect(correr([...BASE, 'git merge nada']).ultima.error).toBe(true);
  });
});

describe('log y reset', () => {
  it('log muestra los commits de nuevo a viejo con las etiquetas de rama y HEAD', () => {
    const r = correr([
      ...BASE,
      'echo 2 > notas.txt',
      'git commit -am "segundo"',
      'git log --oneline',
    ]);
    expect(r.ultima.salida).toHaveLength(2);
    expect(r.ultima.salida[0]).toMatch(/^[0-9a-f]{7} \(HEAD -> main\) segundo$/);
    expect(r.ultima.salida[1]).toMatch(/^[0-9a-f]{7} primero$/);
    expect(correr(['git init', 'git log']).ultima.error).toBe(true);
    const largo = correr([...BASE, 'git log']);
    expect(largo.ultima.salida.join('\n')).toContain('    primero');
  });

  it('log --all incluye otras ramas', () => {
    const r = correr([
      ...BASE,
      'git switch -c dev',
      'echo d > d.txt',
      'git add d.txt',
      'git commit -m "dev"',
      'git switch main',
      'git log --oneline --all',
    ]);
    expect(r.ultima.salida).toHaveLength(2);
    expect(r.ultima.salida[0]).toContain('dev');
  });

  it('reset --soft mueve la rama y deja lo preparado; --mixed lo despreparo; --hard borra los cambios', () => {
    const dos = [...BASE, 'echo 2 > notas.txt', 'git commit -am "segundo"'];
    const soft = correr([...dos, 'git reset --soft HEAD~1']);
    expect(soft.e.orden).toHaveLength(2);
    expect(soft.e.ramas['main']).toBe(soft.e.orden[0]);
    expect(soft.e.indice['notas.txt']).toBe('2');
    const mixed = correr([...dos, 'git reset HEAD~1']);
    expect(mixed.e.indice['notas.txt']).toBe('hola');
    expect(mixed.e.trabajo['notas.txt']).toBe('2');
    const hard = correr([...dos, 'git reset --hard HEAD~1']);
    expect(hard.e.trabajo['notas.txt']).toBe('hola');
    expect(hard.ultima.salida[0]).toContain('HEAD is now at');
    expect(commitsHuerfanos(hard.e)).toHaveLength(1);
  });

  it('reset a algo que no existe falla; reset sin argumentos quita lo preparado', () => {
    expect(correr([...BASE, 'git reset --hard HEAD~5']).ultima.error).toBe(true);
    expect(correr([...BASE, 'git reset nada']).ultima.error).toBe(true);
    const r = correr([...BASE, 'echo x > y.txt', 'git add y.txt', 'git reset']);
    expect(r.e.indice['y.txt']).toBeUndefined();
    expect(r.e.trabajo['y.txt']).toBe('x');
  });

  it('resolverReferencia entiende HEAD~n, HEAD^, ramas e ids cortos', () => {
    const r = correr([
      ...BASE,
      'echo 2 > notas.txt',
      'git commit -am "dos"',
      'echo 3 > notas.txt',
      'git commit -am "tres"',
    ]).e;
    const [a, b, c] = r.orden;
    expect(resolverReferencia(r, 'HEAD')).toBe(c);
    expect(resolverReferencia(r, 'HEAD~1')).toBe(b);
    expect(resolverReferencia(r, 'HEAD^')).toBe(b);
    expect(resolverReferencia(r, 'HEAD~2')).toBe(a);
    expect(resolverReferencia(r, 'HEAD~3')).toBeUndefined();
    expect(resolverReferencia(r, 'main')).toBe(c);
    expect(resolverReferencia(r, a!.slice(0, 5))).toBe(a);
    expect(resolverReferencia(r, 'zzzz')).toBeUndefined();
    expect(ancestros(r, c!).size).toBe(3);
  });
});

describe('seguridad y límites', () => {
  it('no ejecuta nada fuera del simulador: pipes, punto y coma o comandos de verdad', () => {
    for (const l of [
      'git log | cat',
      'git status; ls',
      'echo a && echo b',
      'rm -rf /',
      'del x',
      'curl http://x',
      'powershell',
    ]) {
      const r = ejecutarSim(estadoInicial(), l);
      expect(r.error, l).toBe(true);
    }
  });

  it('solo acepta nombres de archivo simples (nada de rutas ni carpetas)', () => {
    expect(ejecutarSim(estadoInicial(), 'touch ../fuera.txt').error).toBe(true);
    expect(ejecutarSim(estadoInicial(), 'echo x > C:\\Windows\\x').error).toBe(true);
    expect(ejecutarSim(estadoInicial(), 'echo x > /etc/passwd').error).toBe(true);
    expect(ejecutarSim(estadoInicial(), 'cat ../x').error).toBe(true);
  });

  it('la entrada larga o con comillas sin cerrar se rechaza y el estado no cambia', () => {
    const e = estadoInicial();
    const r = ejecutarSim(e, 'echo ' + 'a'.repeat(500));
    expect(r.error).toBe(true);
    expect(r.estado).toBe(e);
    expect(ejecutarSim(e, 'echo "x').error).toBe(true);
  });

  it('un comando de git que no se soporta lo dice sin romper nada', () => {
    const r = ejecutarSim({ ...estadoInicial(), iniciado: true }, 'git push origin main');
    expect(r.error).toBe(true);
    expect(r.salida[0]).toContain('not supported');
  });

  it('el estado anterior nunca se modifica (funciones puras)', () => {
    const antes = correr(BASE).e;
    const foto = JSON.stringify(antes);
    for (const l of [
      'git switch -c z',
      'echo z > z.txt',
      'git add z.txt',
      'git commit -m "z"',
      'git reset --hard HEAD~1',
      'git branch -D main',
    ]) {
      ejecutarSim(antes, l);
    }
    expect(JSON.stringify(antes)).toBe(foto);
  });

  it('el repositorio de práctica tiene tope de commits', () => {
    let e = correr(BASE).e;
    for (let i = 0; i < MAX_COMMITS_SIM + 5; i++) {
      e = ejecutarSim(e, `echo ${i} > notas.txt`).estado;
      e = ejecutarSim(e, `git commit -am "c${i}"`).estado;
    }
    expect(e.orden.length).toBe(MAX_COMMITS_SIM);
  });
});

describe('grafoDe (diagrama)', () => {
  it('una sola línea de historia: columnas crecientes en un carril', () => {
    const r = correr([...BASE, 'echo 2 > notas.txt', 'git commit -am "dos"']).e;
    const g = grafoDe(r);
    expect(g.nodos.map((n) => [n.x, n.y])).toEqual([
      [0, 0],
      [1, 0],
    ]);
    expect(g.aristas).toHaveLength(1);
    expect(g.nodos[1]!.esCabeza).toBe(true);
    expect(g.nodos[1]!.etiquetas).toEqual(['HEAD -> main']);
  });

  it('una rama que diverge ocupa otro carril y la fusión une los dos', () => {
    const r = correr([
      ...BASE,
      'git switch -c dev',
      'echo d > d.txt',
      'git add d.txt',
      'git commit -m "dev"',
      'git switch main',
      'echo m > m.txt',
      'git add m.txt',
      'git commit -m "main"',
      'git merge dev',
    ]).e;
    const g = grafoDe(r);
    expect(g.carriles).toBe(2);
    const merge = g.nodos.find((n) => n.esMerge)!;
    expect(g.aristas.filter((a) => a.de === merge.id)).toHaveLength(2);
    const dev = g.nodos.find((n) => n.mensaje === 'dev')!;
    const main = g.nodos.find((n) => n.mensaje === 'main')!;
    expect(dev.y).not.toBe(main.y);
    expect(merge.x).toBe(Math.max(dev.x, main.x) + 1);
  });

  it('sin commits no hay nada que dibujar', () => {
    expect(grafoDe(estadoInicial()).nodos).toEqual([]);
    expect(grafoDe(correr(['git init']).e).nodos).toEqual([]);
  });
});

describe('retos guiados', () => {
  it('cada reto se supera con los comandos de su pista, en orden, y no antes', () => {
    let e = estadoInicial();
    for (const [i, reto] of RETOS_SIM.entries()) {
      expect(reto.cumplido(e), `${reto.id} no debería estar cumplido todavía`).toBe(false);
      for (const c of reto.pista) {
        const r = ejecutarSim(e, c);
        expect(r.error, `${reto.id}: ${c} → ${r.salida.join(' / ')}`).toBe(false);
        e = r.estado;
      }
      expect(reto.cumplido(e), `${reto.id} debería cumplirse (${i + 1})`).toBe(true);
    }
  });

  it('los retos son seis y tienen ids únicos', () => {
    expect(RETOS_SIM).toHaveLength(6);
    expect(new Set(RETOS_SIM.map((r) => r.id)).size).toBe(6);
  });
});
