import {
  existsSync,
  linkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { esErrorWolf } from '../src/errores';
import {
  errorDeTar,
  extraerArchivoComprimido,
  formatoDeArchivo,
  listarArchivoComprimido,
} from '../src';
import type { Ejecutor } from '../src/plataforma/tipos';

let dir: string;
let rutaTar: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), 'pel-descomprimir-tar-'));
  // Un archivo cualquiera hace de «tar»: solo importa que exista (el ejecutor es de mentira).
  rutaTar = path.join(dir, 'tar-falso.exe');
  writeFileSync(rutaTar, '');
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

interface Miembro {
  nombre: string;
  tipo?: '-' | 'd' | 'l' | 'h';
  /** Un enlace duro que el programa sí deja en disco: como otro nombre de ok.txt o como copia. */
  duroExtraido?: 'enlazado' | 'copia';
  datos?: string;
}

/** Un `tar` de mentira que «lista» y «extrae» el modelo dado, con el mismo formato de salida de bsdtar. */
function tarFalso(
  miembros: Miembro[],
  opciones: { falla?: string; sinBz2?: boolean } = {},
): { exec: Ejecutor; llamadas: string[][] } {
  const llamadas: string[][] = [];
  const exec: Ejecutor = async (cmd, args, o) => {
    llamadas.push([cmd, ...args]);
    if (args[0] === '--version') {
      return {
        codigo: 0,
        stdout: opciones.sinBz2 ? 'bsdtar 3.5' : 'bsdtar 3.8 bz2lib/1.0',
        stderr: '',
      };
    }
    if (opciones.falla) return { codigo: 1, stdout: '', stderr: opciones.falla };
    if (args[0] === '-tf') {
      return {
        codigo: 0,
        stdout: miembros.map((m) => `${m.nombre}${m.tipo === 'd' ? '/' : ''}\r\n`).join(''),
        stderr: '',
      };
    }
    if (args[0] === '-tvf') {
      return {
        codigo: 0,
        stdout: miembros
          .map(
            (m) =>
              `${m.tipo ?? '-'}rw-r--r--  0 0      0          ${Buffer.byteLength(m.datos ?? '')} Jan  1  2020 ${m.nombre}\r\n`,
          )
          .join(''),
        stderr: '',
      };
    }
    if (args[0] === '-xf') {
      const destino = args[args.indexOf('-C') + 1]!;
      expect(o?.cwd).toBe(destino);
      for (const m of miembros) {
        const ruta = path.join(destino, ...m.nombre.split('/'));
        if (m.tipo === 'd') mkdirSync(ruta, { recursive: true });
        else if (m.tipo === 'l' || (m.tipo === 'h' && !m.duroExtraido)) continue;
        else if (m.tipo === 'h' && m.duroExtraido === 'enlazado') {
          // Como el tar real: el enlace duro queda como otro nombre del mismo contenido.
          mkdirSync(path.dirname(ruta), { recursive: true });
          linkSync(path.join(destino, 'ok.txt'), ruta);
        } else {
          mkdirSync(path.dirname(ruta), { recursive: true });
          writeFileSync(ruta, m.datos ?? '');
        }
      }
      return { codigo: 0, stdout: '', stderr: '' };
    }
    return { codigo: 1, stdout: '', stderr: 'orden desconocida' };
  };
  return { exec, llamadas };
}

async function codigoDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (esErrorWolf(e)) return e.codigo;
    throw e;
  }
  return 'sin error';
}

function archivoFalso(nombre: string): string {
  const f = path.join(dir, nombre);
  writeFileSync(f, 'contenido ficticio');
  return f;
}

function arbol(raiz: string): string[] {
  const salida: string[] = [];
  const ir = (d: string, prefijo: string): void => {
    for (const h of readdirSync(d, { withFileTypes: true })) {
      const rel = prefijo ? `${prefijo}/${h.name}` : h.name;
      salida.push(h.isDirectory() ? `${rel}/` : rel);
      if (h.isDirectory()) ir(path.join(d, h.name), rel);
    }
  };
  ir(raiz, '');
  return salida.sort();
}

describe('formatoDeArchivo', () => {
  it('reconoce los formatos por la extensión, sin distinguir mayúsculas', () => {
    expect(formatoDeArchivo('a.7z')).toBe('7z');
    expect(formatoDeArchivo('A.RAR')).toBe('rar');
    expect(formatoDeArchivo('a.tar')).toBe('tar');
    expect(formatoDeArchivo('a.tar.gz')).toBe('tgz');
    expect(formatoDeArchivo('a.TGZ')).toBe('tgz');
    expect(formatoDeArchivo('a.tar.bz2')).toBe('tbz2');
    expect(formatoDeArchivo('a.tar.xz')).toBe('txz');
    expect(formatoDeArchivo('a.zip')).toBe('zip');
    expect(formatoDeArchivo('a.gz')).toBeNull();
    expect(formatoDeArchivo('a.txt')).toBeNull();
  });
});

describe('errorDeTar', () => {
  it('distingue cifrado, formato no admitido y archivo dañado', () => {
    expect(errorDeTar('Passphrase required for this entry', '7z').codigo).toBe(
      'herramientas.descomprimir_cifrado',
    );
    expect(errorDeTar('Encrypted file is unsupported', 'rar').codigo).toBe(
      'herramientas.descomprimir_cifrado',
    );
    const e = errorDeTar('Unrecognized archive format', 'rar');
    expect(e.codigo).toBe('herramientas.descomprimir_formato');
    expect(e.datos).toEqual({ formato: 'RAR' });
    expect(errorDeTar('Damaged tar archive', 'tar').codigo).toBe(
      'herramientas.descomprimir_invalido',
    );
  });
});

describe('listarArchivoComprimido con tar', () => {
  it('lista con tamaños sin extraer nada y dice el formato', async () => {
    const f = archivoFalso('a.7z');
    const { exec, llamadas } = tarFalso([
      { nombre: 'carpeta', tipo: 'd' },
      { nombre: 'carpeta/uno.txt', datos: 'hola' },
      { nombre: 'dos.txt', datos: '12345678' },
    ]);
    const l = await listarArchivoComprimido(f, {}, { exec, rutaTar });
    expect(l.formato).toBe('7z');
    expect(l.archivos).toBe(2);
    expect(l.carpetas).toBe(1);
    expect(l.bytes).toBe(12);
    expect(l.bloqueos).toEqual([]);
    expect(l.entradas.map((e) => e.nombre)).toEqual(['carpeta', 'carpeta/uno.txt', 'dos.txt']);
    expect(llamadas.map((c) => c[1])).toEqual(['-tf', '-tvf']);
    expect(llamadas.every((c) => c[0] === rutaTar)).toBe(true);
    expect(arbol(dir)).toEqual(['a.7z', 'tar-falso.exe']);
  });

  it('bloquea rutas peligrosas (absoluta, con .. o con unidad)', async () => {
    for (const mala of [
      '/etc/passwd',
      '../fuera.txt',
      'a/../../b.txt',
      'C:\\x.txt',
      '\\\\red\\x',
    ]) {
      const f = archivoFalso('mal.tar');
      const { exec } = tarFalso([{ nombre: 'bien.txt' }, { nombre: mala }]);
      const l = await listarArchivoComprimido(f, {}, { exec, rutaTar });
      expect(l.bloqueos, mala).toContain('ruta');
      expect(l.primerProblema).toBe(mala);
    }
  });

  it('omite enlaces y los cuenta', async () => {
    const f = archivoFalso('a.tar.gz');
    const { exec } = tarFalso([
      { nombre: 'a.txt', datos: 'x' },
      { nombre: 'enlace', tipo: 'l' },
      { nombre: 'duro', tipo: 'h' },
    ]);
    const l = await listarArchivoComprimido(f, {}, { exec, rutaTar });
    expect(l.formato).toBe('tgz');
    expect(l.omitidos).toBe(2);
    expect(l.archivos).toBe(1);
    expect(l.bloqueos).toEqual([]);
  });

  it('bloquea nombres repetidos sin distinguir mayúsculas y los topes', async () => {
    const f = archivoFalso('a.tar');
    const rep = tarFalso([{ nombre: 'A.txt' }, { nombre: 'a.TXT' }]);
    expect((await listarArchivoComprimido(f, {}, { exec: rep.exec, rutaTar })).bloqueos).toContain(
      'duplicada',
    );
    const muchas = tarFalso([{ nombre: 'a' }, { nombre: 'b' }, { nombre: 'c' }]);
    expect(
      (
        await listarArchivoComprimido(
          f,
          { limites: { entradas: 2 } },
          { exec: muchas.exec, rutaTar },
        )
      ).bloqueos,
    ).toContain('entradas');
    const grande = tarFalso([{ nombre: 'a', datos: 'x'.repeat(100) }]);
    expect(
      (await listarArchivoComprimido(f, { limites: { bytes: 50 } }, { exec: grande.exec, rutaTar }))
        .bloqueos,
    ).toContain('bytes');
  });

  it('un enlace con el mismo nombre que un archivo cuenta como nombre repetido', async () => {
    const f = archivoFalso('a.tar');
    for (const miembros of [
      [
        { nombre: 'a.txt', datos: 'x' },
        { nombre: 'A.txt', tipo: 'h' as const },
      ],
      [
        { nombre: 'a.txt', tipo: 'h' as const },
        { nombre: 'a.txt', datos: 'x' },
      ],
    ]) {
      const { exec } = tarFalso(miembros);
      const lista = await listarArchivoComprimido(f, {}, { exec, rutaTar });
      expect(lista.bloqueos).toContain('duplicada');
    }
  });

  it('falla cerrado si el listado detallado no coincide con los nombres', async () => {
    const f = archivoFalso('a.7z');
    const base = tarFalso([{ nombre: 'a' }, { nombre: 'b' }]);
    const exec: Ejecutor = async (cmd, args, o) => {
      const r = await base.exec(cmd, args, o);
      return args[0] === '-tvf' ? { ...r, stdout: r.stdout.split('\n')[0] + '\n' } : r;
    };
    expect(await codigoDe(listarArchivoComprimido(f, {}, { exec, rutaTar }))).toBe(
      'herramientas.descomprimir_formato',
    );
    const rara: Ejecutor = async (c, a, o) => {
      const r = await base.exec(c, a, o);
      return a[0] === '-tvf' ? { ...r, stdout: 'esto no es un listado\nni esto\n' } : r;
    };
    expect(await codigoDe(listarArchivoComprimido(f, {}, { exec: rara, rutaTar }))).toBe(
      'herramientas.descomprimir_formato',
    );
  });

  it('dice que no se admite un formato que este tar no entiende, y que lo cifrado no se abre', async () => {
    const f = archivoFalso('a.rar');
    const sin = tarFalso([], { falla: 'Unrecognized archive format' });
    expect(await codigoDe(listarArchivoComprimido(f, {}, { exec: sin.exec, rutaTar }))).toBe(
      'herramientas.descomprimir_formato',
    );
    const cif = tarFalso([], { falla: 'Passphrase required for this entry' });
    expect(await codigoDe(listarArchivoComprimido(f, {}, { exec: cif.exec, rutaTar }))).toBe(
      'herramientas.descomprimir_cifrado',
    );
  });

  it('sin tar.exe lo dice como formato no admitido', async () => {
    const f = archivoFalso('a.7z');
    const { exec } = tarFalso([]);
    expect(
      await codigoDe(
        listarArchivoComprimido(f, {}, { exec, rutaTar: path.join(dir, 'no-existe.exe') }),
      ),
    ).toBe('herramientas.descomprimir_formato');
  });

  it('un .tar.bz2 con un tar sin bz2lib no se abre', async () => {
    const f = archivoFalso('a.tar.bz2');
    const { exec } = tarFalso([{ nombre: 'a' }], { sinBz2: true });
    expect(await codigoDe(listarArchivoComprimido(f, {}, { exec, rutaTar }))).toBe(
      'herramientas.descomprimir_formato',
    );
  });

  it('señala qué archivos del destino se pisarían', async () => {
    const f = archivoFalso('a.7z');
    const destino = path.join(dir, 'salida');
    mkdirSync(destino);
    writeFileSync(path.join(destino, 'dos.txt'), 'viejo');
    const { exec } = tarFalso([{ nombre: 'uno.txt' }, { nombre: 'dos.txt' }]);
    const l = await listarArchivoComprimido(f, { destino }, { exec, rutaTar });
    expect(l.conflictos).toEqual(['dos.txt']);
  });
});

describe('extraerArchivoComprimido con tar', () => {
  const sinTemporales = (raiz: string): string[] =>
    arbol(raiz).filter((x) => x.includes('.extrayendo') || x.endsWith('.anterior'));

  it('exige la confirmación', async () => {
    const f = archivoFalso('a.7z');
    const { exec } = tarFalso([{ nombre: 'a.txt' }]);
    expect(
      await codigoDe(
        extraerArchivoComprimido(
          { archivo: f, confirmado: false as unknown as true },
          { exec, rutaTar },
        ),
      ),
    ).toBe('herramientas.descomprimir_sin_confirmar');
  });

  it('extrae a una carpeta nueva junto al archivo y no deja la temporal', async () => {
    const f = archivoFalso('paquete.tar.gz');
    const { exec, llamadas } = tarFalso([
      { nombre: 'sub', tipo: 'd' },
      { nombre: 'sub/uno.txt', datos: 'hola' },
      { nombre: 'dos.txt', datos: 'mundo' },
      { nombre: 'atajo', tipo: 'l' },
    ]);
    const progresos: number[] = [];
    const r = await extraerArchivoComprimido(
      { archivo: f, confirmado: true, alProgreso: (p) => progresos.push(p.archivosHechos) },
      { exec, rutaTar },
    );
    expect(r.destino).toBe(path.join(dir, 'paquete'));
    expect(r.archivos).toBe(2);
    expect(r.omitidos).toBe(1);
    expect(arbol(r.destino)).toEqual(['dos.txt', 'sub/', 'sub/uno.txt']);
    expect(readFileSync(path.join(r.destino, 'sub', 'uno.txt'), 'utf8')).toBe('hola');
    expect(sinTemporales(r.destino)).toEqual([]);
    expect(progresos.at(-1)).toBe(2);
    const x = llamadas.find((c) => c[1] === '-xf')!;
    expect(x[0]).toBe(rutaTar);
    expect(x[2]).toBe(f);
  });

  it('extrae bien aunque el destino tenga dos nombres (atajo o unión en el camino)', async () => {
    // En la CI fallaba: macOS tiene /var → /private/var y Windows nombres cortos (RUNNER~1). La
    // comprobación final mezclaba la ruta escrita con la real y bloqueaba un archivo legítimo.
    const real = path.join(dir, 'real');
    mkdirSync(real);
    const alias = path.join(dir, 'alias');
    symlinkSync(real, alias, 'junction');
    const f = archivoFalso('p.tar.gz');
    const { exec } = tarFalso([{ nombre: 'a.txt', datos: 'hola' }]);
    const r = await extraerArchivoComprimido(
      { archivo: f, destino: path.join(alias, 'salida'), confirmado: true },
      { exec, rutaTar },
    );
    expect(r.archivos).toBe(1);
    expect(readFileSync(path.join(real, 'salida', 'a.txt'), 'utf8')).toBe('hola');
  });

  it('no extrae NADA si una ruta es peligrosa', async () => {
    const f = archivoFalso('mal.7z');
    const destino = path.join(dir, 'salida');
    const { exec, llamadas } = tarFalso([{ nombre: 'bien.txt' }, { nombre: '../fuera.txt' }]);
    expect(
      await codigoDe(
        extraerArchivoComprimido({ archivo: f, destino, confirmado: true }, { exec, rutaTar }),
      ),
    ).toBe('herramientas.descomprimir_peligroso');
    expect(existsSync(destino)).toBe(false);
    expect(llamadas.some((c) => c[1] === '-xf')).toBe(false);
  });

  it('no pisa sin confirmación y con ella aparta y borra el original', async () => {
    const f = archivoFalso('a.7z');
    const destino = path.join(dir, 'salida');
    mkdirSync(destino);
    writeFileSync(path.join(destino, 'a.txt'), 'viejo');
    const { exec } = tarFalso([{ nombre: 'a.txt', datos: 'nuevo' }, { nombre: 'b.txt' }]);
    expect(
      await codigoDe(
        extraerArchivoComprimido({ archivo: f, destino, confirmado: true }, { exec, rutaTar }),
      ),
    ).toBe('herramientas.descomprimir_pisa');
    expect(readFileSync(path.join(destino, 'a.txt'), 'utf8')).toBe('viejo');
    expect(arbol(destino)).toEqual(['a.txt']);

    const r = await extraerArchivoComprimido(
      { archivo: f, destino, confirmado: true, sobrescribir: true },
      { exec, rutaTar },
    );
    expect(r.sobrescritos).toBe(1);
    expect(readFileSync(path.join(destino, 'a.txt'), 'utf8')).toBe('nuevo');
    expect(arbol(destino)).toEqual(['a.txt', 'b.txt']);
  });

  it('descarta enlaces y rutas raras que tar dejó en la carpeta temporal y deja el destino igual si falla', async () => {
    const f = archivoFalso('a.7z');
    const destino = path.join(dir, 'salida');
    // Declara 1 byte pero «extrae» 100: los bytes REALES mandan.
    const base = tarFalso([{ nombre: 'a.txt', datos: 'x' }]);
    const exec: Ejecutor = async (c, a, o) => {
      const r = await base.exec(c, a, o);
      if (a[0] === '-xf') writeFileSync(path.join(o!.cwd!, 'a.txt'), 'x'.repeat(100));
      return r;
    };
    expect(
      await codigoDe(
        extraerArchivoComprimido(
          { archivo: f, destino, confirmado: true, limites: { bytes: 50 } },
          { exec, rutaTar },
        ),
      ),
    ).toBe('herramientas.descomprimir_demasiado');
    expect(existsSync(destino)).toBe(false);
  });

  it('un enlace duro que el programa sí extrae tampoco llega al destino', async () => {
    const f = archivoFalso('a.tar');
    for (const duroExtraido of ['enlazado', 'copia'] as const) {
      const destino = path.join(dir, `salida-${duroExtraido}`);
      const { exec } = tarFalso([
        { nombre: 'ok.txt', datos: 'x' },
        { nombre: 'otro.txt', datos: 'y' },
        { nombre: 'sub/duro.txt', tipo: 'h', datos: 'z', duroExtraido },
      ]);
      const r = await extraerArchivoComprimido(
        { archivo: f, destino, confirmado: true },
        { exec, rutaTar },
      );
      // Con enlace real, el otro nombre del mismo contenido (ok.txt) tampoco se mueve.
      expect(arbol(destino).filter((n) => n.includes('duro'))).toEqual([]);
      expect(arbol(destino)).toContain('otro.txt');
      expect(r.omitidos).toBeGreaterThanOrEqual(1);
    }
  });

  it('un enlace que apunta fuera nunca se crea en el destino y una bomba de proporción se rechaza', async () => {
    const f = archivoFalso('a.tar');
    const destino = path.join(dir, 'salida');
    const { exec } = tarFalso([
      { nombre: 'ok.txt', datos: 'x' },
      { nombre: 'fuera', tipo: 'l' },
      { nombre: 'duro', tipo: 'h' },
    ]);
    const r = await extraerArchivoComprimido(
      { archivo: f, destino, confirmado: true },
      { exec, rutaTar },
    );
    expect(arbol(destino)).toEqual(['ok.txt']);
    expect(r.omitidos).toBe(2);
    const bomba = tarFalso([{ nombre: 'b.bin', datos: 'x'.repeat(5000) }]);
    expect(
      await codigoDe(
        extraerArchivoComprimido(
          {
            archivo: f,
            destino: path.join(dir, 'b'),
            confirmado: true,
            limites: { proporcion: 2, umbralProporcion: 100 },
          },
          { exec: bomba.exec, rutaTar },
        ),
      ),
    ).toBe('herramientas.descomprimir_demasiado');
    expect(existsSync(path.join(dir, 'b'))).toBe(false);
  });

  it('lo que el listado marcó como enlace duro no llega al destino aunque tar lo deje como archivo', async () => {
    const f = archivoFalso('a.tar');
    const destino = path.join(dir, 'salida');
    const base = tarFalso([
      { nombre: 'sub', tipo: 'd' },
      { nombre: 'sub/original.txt', datos: 'contenido' },
      { nombre: 'sub/Copia.txt', tipo: 'h' },
      { nombre: 'otro.txt', datos: 'x' },
    ]);
    // Como hace el tar real: el enlace duro queda en el disco como un archivo normal más.
    const exec: Ejecutor = async (c, a, o) => {
      const r = await base.exec(c, a, o);
      if (a[0] === '-xf') {
        linkSync(path.join(o!.cwd!, 'sub', 'original.txt'), path.join(o!.cwd!, 'sub', 'copia.txt'));
      }
      return r;
    };
    const lista = await listarArchivoComprimido(f, {}, { exec, rutaTar });
    expect(lista.archivos).toBe(2);
    expect(lista.omitidos).toBe(1);
    const r = await extraerArchivoComprimido(
      { archivo: f, destino, confirmado: true },
      { exec, rutaTar },
    );
    // El original legítimo (que ahora tiene dos enlaces) sí se extrae; el enlace, no.
    expect(arbol(destino)).toEqual(['otro.txt', 'sub/', 'sub/original.txt']);
    expect(readFileSync(path.join(destino, 'sub', 'original.txt'), 'utf8')).toBe('contenido');
    expect(r.archivos).toBe(lista.archivos);
    expect(r.omitidos).toBe(1);
    expect(sinTemporales(destino)).toEqual([]);
  });

  it('un fallo de tar al extraer limpia todo y traduce el motivo', async () => {
    const f = archivoFalso('a.rar');
    const destino = path.join(dir, 'salida');
    const base = tarFalso([{ nombre: 'a.txt' }]);
    const exec: Ejecutor = async (c, a, o) =>
      a[0] === '-xf'
        ? { codigo: 1, stdout: '', stderr: 'Passphrase required' }
        : base.exec(c, a, o);
    expect(
      await codigoDe(
        extraerArchivoComprimido({ archivo: f, destino, confirmado: true }, { exec, rutaTar }),
      ),
    ).toBe('herramientas.descomprimir_cifrado');
    expect(existsSync(destino)).toBe(false);
  });

  it('cancelar durante tar no deja nada', async () => {
    const f = archivoFalso('a.tar');
    const destino = path.join(dir, 'salida');
    const ctl = new AbortController();
    const base = tarFalso([{ nombre: 'a.txt' }]);
    const exec: Ejecutor = async (c, a, o) => {
      if (a[0] === '-xf') {
        ctl.abort();
        return { codigo: 1, stdout: '', stderr: 'terminated' };
      }
      return base.exec(c, a, o);
    };
    const r = await extraerArchivoComprimido(
      { archivo: f, destino, confirmado: true, senal: ctl.signal },
      { exec, rutaTar },
    );
    expect(r.cancelado).toBe(true);
    expect(existsSync(destino)).toBe(false);
  });
});
