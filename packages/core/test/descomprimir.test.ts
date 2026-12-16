import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { esErrorWolf } from '../src/errores';
import {
  extraerArchivo,
  listarArchivo,
  revisarNombre,
  type ProgresoDescompresion,
} from '../src/herramientas/descomprimir';
import { EXTERNOS_ENLACE, zipCasero, type EntradaCasera } from './zip-casero';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), 'pel-descomprimir-'));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

function hacerZip(nombre: string, entradas: EntradaCasera[]): string {
  const ruta = path.join(dir, nombre);
  writeFileSync(ruta, zipCasero(entradas));
  return ruta;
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

/** Todo lo que hay bajo una carpeta, relativo y con `/` (para comparar igual en los 3 sistemas). */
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

const ABRIR = { confirmado: true } as const;

describe('revisarNombre: rutas dentro de un archivo comprimido', () => {
  const razon = (n: string): string | null => {
    const r = revisarNombre(n);
    return 'razon' in r ? r.razon : null;
  };

  it('acepta nombres normales y los normaliza', () => {
    expect(revisarNombre('a/b/c.txt')).toEqual({ ruta: 'a/b/c.txt', carpeta: false });
    expect(revisarNombre('a/b/')).toEqual({ ruta: 'a/b', carpeta: true });
    expect(revisarNombre('./a//b.txt')).toEqual({ ruta: 'a/b.txt', carpeta: false });
    expect(revisarNombre('a\\b\\c.txt')).toEqual({ ruta: 'a/b/c.txt', carpeta: false });
    expect(revisarNombre('ñandú/ü.txt')).toEqual({ ruta: 'ñandú/ü.txt', carpeta: false });
  });

  it.each([
    ['', 'vacia'],
    ['./', 'vacia'],
    ['/etc/passwd', 'absoluta'],
    ['\\Windows\\system32', 'absoluta'],
    ['C:/Windows/x.dll', 'unidad'],
    ['c:x.txt', 'unidad'],
    ['//servidor/recurso/x', 'unc'],
    ['\\\\servidor\\recurso\\x', 'unc'],
    ['\\\\?\\C:\\x', 'unc'],
    ['../fuera.txt', 'subida'],
    ['a/../../fuera.txt', 'subida'],
    ['a\\..\\..\\fuera.txt', 'subida'],
    ['a/b\u0000.txt', 'nul'],
    ['con', 'reservado'],
    ['carpeta/NUL.txt', 'reservado'],
    ['Aux.tar.gz', 'reservado'],
    ['com1', 'reservado'],
    ['LPT9.log', 'reservado'],
    ['archivo.txt:secreto', 'flujo'],
    ['archivo.txt::$DATA', 'flujo'],
    ['a/b:c/d', 'flujo'],
    ['que?.txt', 'caracteres'],
    ['a*b', 'caracteres'],
    ['a|b', 'caracteres'],
    ['a\u0001b', 'caracteres'],
    ['punto.', 'final'],
    ['espacio ', 'final'],
    ['x'.repeat(256), 'larga'],
    [`${'d/'.repeat(600)}x`, 'larga'],
  ])('rechaza %j (%s)', (nombre, esperada) => {
    expect(razon(nombre)).toBe(esperada);
  });

  it('un nombre que solo se parece a uno reservado sí vale', () => {
    expect(razon('console.txt')).toBeNull();
    expect(razon('com10.txt')).toBeNull();
    expect(razon('auxiliar/x')).toBeNull();
  });
});

describe('listarArchivo', () => {
  it('lista nombres, tamaños y totales sin extraer nada', async () => {
    const zip = hacerZip('a.zip', [
      { nombre: 'docs/' },
      { nombre: 'docs/uno.txt', datos: 'hola' },
      { nombre: 'dos.txt', datos: '0123456789', metodo: 8 },
    ]);
    const l = await listarArchivo(zip);
    expect(l.formato).toBe('zip');
    expect(l.entradas.map((e) => [e.nombre, e.tam, e.carpeta, e.estado])).toEqual([
      ['docs', 0, true, 'ok'],
      ['docs/uno.txt', 4, false, 'ok'],
      ['dos.txt', 10, false, 'ok'],
    ]);
    expect(l.archivos).toBe(2);
    expect(l.bytes).toBe(14);
    expect(l.bloqueos).toEqual([]);
    expect(arbol(dir)).toEqual(['a.zip']);
  });

  it('señala rutas peligrosas, cifradas y duplicadas', async () => {
    const zip = hacerZip('mala.zip', [
      { nombre: '../fuera.txt', datos: 'x' },
      { nombre: 'ok.txt', datos: 'x' },
      { nombre: 'OK.TXT', datos: 'x' },
      { nombre: 'secreta.txt', datos: 'x', flags: 1 },
    ]);
    const l = await listarArchivo(zip);
    // P11a: una entrada con contraseña ya no bloquea (se puede dar la contraseña): se marca.
    expect(l.entradas.map((e) => e.estado)).toEqual(['ruta', 'ok', 'duplicada', 'ok']);
    expect(l.entradas[3]?.cifrada).toBe(true);
    expect(l.cifradas).toBe(1);
    expect(l.entradas[0]?.razon).toBe('subida');
    expect([...l.bloqueos].sort()).toEqual(['duplicada', 'ruta']);
  });

  it('un archivo que no es un zip es un error del catalogo, no una excepcion generica', async () => {
    const f = path.join(dir, 'x.zip');
    writeFileSync(f, 'esto no es un zip');
    expect(await codigoDe(listarArchivo(f))).toBe('herramientas.descomprimir_invalido');
  });

  it('un formato que necesita 7-Zip lo dice (por la extension, sin abrirlo)', async () => {
    for (const nombre of ['a.7z', 'a.rar', 'a.tar.gz', 'a.tgz']) {
      const f = path.join(dir, nombre);
      writeFileSync(f, 'x');
      expect(await codigoDe(listarArchivo(f))).toBe('herramientas.descomprimir_necesita_7zip');
    }
  });

  it('marca el exceso de entradas, de bytes y de proporcion', async () => {
    const muchas = hacerZip('muchas.zip', [
      { nombre: 'a', datos: 'x' },
      { nombre: 'b', datos: 'x' },
      { nombre: 'c', datos: 'x' },
    ]);
    expect((await listarArchivo(muchas, { limites: { entradas: 2 } })).bloqueos).toContain(
      'entradas',
    );
    expect((await listarArchivo(muchas, { limites: { bytes: 2 } })).bloqueos).toContain('bytes');
    const bomba = hacerZip('bomba.zip', [
      { nombre: 'ceros', datos: Buffer.alloc(200_000), metodo: 8 },
    ]);
    expect(
      (await listarArchivo(bomba, { limites: { proporcion: 50, umbralProporcion: 1000 } }))
        .bloqueos,
    ).toContain('proporcion');
    expect((await listarArchivo(bomba)).bloqueos).toEqual([]);
  });

  it('cuenta los enlaces simbolicos como omitidos', async () => {
    const zip = hacerZip('enlaces.zip', [
      { nombre: 'real.txt', datos: 'x' },
      { nombre: 'enlace', datos: '/etc/passwd', externos: EXTERNOS_ENLACE, anfitrion: 3 },
    ]);
    const l = await listarArchivo(zip);
    expect(l.entradas[1]?.estado).toBe('enlace');
    expect(l.omitidos).toBe(1);
    expect(l.bloqueos).toEqual([]);
    expect(l.archivos).toBe(1);
  });

  it('con una carpeta destino existente dice que archivos se pisarian', async () => {
    const zip = hacerZip('p.zip', [
      { nombre: 'nuevo.txt', datos: 'n' },
      { nombre: 'viejo.txt', datos: 'v' },
    ]);
    const destino = path.join(dir, 'salida');
    mkdirSync(destino);
    writeFileSync(path.join(destino, 'viejo.txt'), 'antes');
    const l = await listarArchivo(zip, { destino });
    expect(l.conflictos).toEqual(['viejo.txt']);
    expect((await listarArchivo(zip)).conflictos).toEqual([]);
  });
});

describe('extraerArchivo', () => {
  it('por omision crea una carpeta NUEVA junto al archivo (y otra distinta la siguiente vez)', async () => {
    const zip = hacerZip('Proyecto.zip', [
      { nombre: 'src/' },
      { nombre: 'src/a.txt', datos: 'AAA' },
      { nombre: 'b.txt', datos: 'BBB', metodo: 8 },
    ]);
    const r1 = await extraerArchivo({ archivo: zip, ...ABRIR });
    expect(r1.destino).toBe(path.join(dir, 'Proyecto'));
    expect(readFileSync(path.join(r1.destino, 'src', 'a.txt'), 'utf8')).toBe('AAA');
    expect(readFileSync(path.join(r1.destino, 'b.txt'), 'utf8')).toBe('BBB');
    expect(r1.archivos).toBe(2);
    expect(r1.bytes).toBe(6);
    const r2 = await extraerArchivo({ archivo: zip, ...ABRIR });
    expect(r2.destino).toBe(path.join(dir, 'Proyecto (1)'));
  });

  it('sin confirmado === true no escribe nada', async () => {
    const zip = hacerZip('a.zip', [{ nombre: 'a.txt', datos: 'x' }]);
    for (const confirmado of [undefined, false, 1, 'true'] as unknown[]) {
      expect(await codigoDe(extraerArchivo({ archivo: zip, confirmado } as never))).toBe(
        'herramientas.descomprimir_sin_confirmar',
      );
    }
    expect(arbol(dir)).toEqual(['a.zip']);
  });

  it('una ruta que sale de la carpeta bloquea TODO y no crea nada, ni dentro ni fuera', async () => {
    const zip = hacerZip('zipslip.zip', [
      { nombre: 'bien.txt', datos: 'x' },
      { nombre: '../../fuera.txt', datos: 'x' },
    ]);
    const destino = path.join(dir, 'a', 'b');
    mkdirSync(destino, { recursive: true });
    expect(await codigoDe(extraerArchivo({ archivo: zip, destino, ...ABRIR }))).toBe(
      'herramientas.descomprimir_peligroso',
    );
    expect(arbol(dir)).toEqual(['a/', 'a/b/', 'zipslip.zip']);
  });

  it.each([
    '/tmp/absoluta.txt',
    'C:\\Windows\\x.txt',
    '\\\\servidor\\recurso\\x.txt',
    'CON.txt',
    'doc.txt:oculto',
  ])('bloquea %j', async (nombre) => {
    const zip = hacerZip('x.zip', [{ nombre, datos: 'x' }]);
    expect(await codigoDe(extraerArchivo({ archivo: zip, ...ABRIR }))).toBe(
      'herramientas.descomprimir_peligroso',
    );
    expect(arbol(dir)).toEqual(['x.zip']);
  });

  it('no crea enlaces simbolicos: se omiten y se cuentan', async () => {
    const zip = hacerZip('e.zip', [
      { nombre: 'enlace', datos: '../../etc', externos: EXTERNOS_ENLACE, anfitrion: 3 },
      { nombre: 'real.txt', datos: 'ok' },
    ]);
    const r = await extraerArchivo({ archivo: zip, ...ABRIR });
    expect(r.omitidos).toBe(1);
    expect(arbol(r.destino)).toEqual(['real.txt']);
  });

  it('un archivo cifrado, sin contraseña, se rechaza con un motivo claro', async () => {
    const zip = hacerZip('c.zip', [{ nombre: 'a.txt', datos: 'x', flags: 1 }]);
    expect(await codigoDe(extraerArchivo({ archivo: zip, ...ABRIR }))).toBe(
      'herramientas.descomprimir_falta_contrasena',
    );
    expect(arbol(dir)).toEqual(['c.zip']);
  });

  it('los topes de entradas, bytes y proporcion cortan antes de escribir', async () => {
    const zip = hacerZip('t.zip', [
      { nombre: 'a', datos: Buffer.alloc(5000), metodo: 8 },
      { nombre: 'b', datos: 'x' },
    ]);
    expect(
      await codigoDe(extraerArchivo({ archivo: zip, limites: { entradas: 1 }, ...ABRIR })),
    ).toBe('herramientas.descomprimir_demasiado');
    expect(
      await codigoDe(extraerArchivo({ archivo: zip, limites: { bytes: 100 }, ...ABRIR })),
    ).toBe('herramientas.descomprimir_demasiado');
    expect(
      await codigoDe(
        extraerArchivo({
          archivo: zip,
          limites: { proporcion: 10, umbralProporcion: 100 },
          ...ABRIR,
        }),
      ),
    ).toBe('herramientas.descomprimir_demasiado');
    expect(arbol(dir)).toEqual(['t.zip']);
  });

  it('B1: el archivo se abre una sola vez; si lo cambian entre el análisis y la extracción, no se extrae lo nuevo', async () => {
    const original = hacerZip('o.zip', [{ nombre: 'a.txt', datos: 'ORIGINAL' }]);
    const otro = zipCasero([{ nombre: 'a.txt', datos: 'CAMBIADO' }]);
    const destino = path.join(dir, 'salida');
    mkdirSync(destino);
    const r = await extraerArchivo({
      archivo: original,
      destino,
      ...ABRIR,
      // Un programa ajeno sustituye el archivo justo después del análisis.
      despuesDelAnalisis: () => {
        const nuevo = path.join(dir, 'nuevo.zip');
        writeFileSync(nuevo, otro);
        try {
          renameSync(nuevo, original);
        } catch {
          // Windows no deja sustituir un archivo abierto: eso también protege.
        }
      },
    });
    expect(r.cancelado).toBe(false);
    expect(readFileSync(path.join(destino, 'a.txt'), 'utf8')).toBe('ORIGINAL');
  });

  it('B1: si el contenido cambia en el sitio tras el análisis, la extracción vuelve a contar entradas y proporción', async () => {
    const zip = hacerZip('b.zip', [{ nombre: 'a.txt', datos: 'hola' }]);
    const muchas = zipCasero(
      Array.from({ length: 10 }, (_, i) => ({ nombre: `f${i}`, datos: 'x' })),
    );
    expect(
      await codigoDe(
        extraerArchivo({
          archivo: zip,
          limites: { entradas: 3 },
          ...ABRIR,
          despuesDelAnalisis: () => writeFileSync(zip, muchas),
        }),
      ),
    ).toBe('herramientas.descomprimir_demasiado');
    expect(arbol(dir)).toEqual(['b.zip']);
    // Lo mismo con la proporción de compresión.
    const mansa = hacerZip('m.zip', [{ nombre: 'a.txt', datos: 'hola' }]);
    const bomba = zipCasero([{ nombre: 'z.bin', datos: Buffer.alloc(200_000), metodo: 8 }]);
    expect(
      await codigoDe(
        extraerArchivo({
          archivo: mansa,
          limites: { proporcion: 10, umbralProporcion: 100 },
          ...ABRIR,
          despuesDelAnalisis: () => writeFileSync(mansa, bomba),
        }),
      ),
    ).toBe('herramientas.descomprimir_demasiado');
    expect(arbol(dir)).toEqual(['b.zip', 'm.zip']);
  });

  it('un tamano declarado falso se corta al contar los bytes reales y limpia lo creado', async () => {
    const zip = hacerZip('mentira.zip', [
      { nombre: 'a.txt', datos: 'hola' },
      { nombre: 'b.bin', datos: Buffer.alloc(100_000), metodo: 8, tamDeclarado: 10 },
    ]);
    const destino = path.join(dir, 'fuera');
    mkdirSync(destino);
    expect(await codigoDe(extraerArchivo({ archivo: zip, destino, ...ABRIR }))).toBe(
      'herramientas.descomprimir_peligroso',
    );
    // Lo que ya se había escrito en esta pasada se quita; la carpeta que el usuario eligió queda.
    expect(arbol(destino)).toEqual([]);
  });

  it('un CRC que no cuadra o un tamano declarado de mas es un archivo danado y no deja nada', async () => {
    const crcMalo = hacerZip('crc.zip', [{ nombre: 'a.txt', datos: 'hola', crcDeclarado: 123 }]);
    expect(await codigoDe(extraerArchivo({ archivo: crcMalo, ...ABRIR }))).toBe(
      'herramientas.descomprimir_invalido',
    );
    const corto = hacerZip('corto.zip', [
      { nombre: 'a.txt', datos: 'hola', metodo: 8, tamDeclarado: 50 },
    ]);
    expect(await codigoDe(extraerArchivo({ archivo: corto, ...ABRIR }))).toBe(
      'herramientas.descomprimir_invalido',
    );
    expect(arbol(dir)).toEqual(['corto.zip', 'crc.zip']);
  });

  describe('sobrescritura', () => {
    function preparar(): { zip: string; destino: string } {
      const zip = hacerZip('s.zip', [
        { nombre: 'nuevo.txt', datos: 'NUEVO' },
        { nombre: 'viejo.txt', datos: 'DEL ZIP' },
      ]);
      const destino = path.join(dir, 'destino');
      mkdirSync(destino);
      writeFileSync(path.join(destino, 'viejo.txt'), 'ORIGINAL');
      return { zip, destino };
    }

    it('sin confirmacion explicita NO pisa nada y lista lo que se pisaria', async () => {
      const { zip, destino } = preparar();
      let datos: unknown;
      try {
        await extraerArchivo({ archivo: zip, destino, ...ABRIR });
      } catch (e) {
        if (!esErrorWolf(e)) throw e;
        expect(e.codigo).toBe('herramientas.descomprimir_pisa');
        datos = e.datos;
      }
      expect(datos).toMatchObject({ cantidad: 1 });
      expect(readFileSync(path.join(destino, 'viejo.txt'), 'utf8')).toBe('ORIGINAL');
      expect(existsSync(path.join(destino, 'nuevo.txt'))).toBe(false);
    });

    it('solo sobrescribir === true pisa (truthy no basta)', async () => {
      const { zip, destino } = preparar();
      for (const sobrescribir of [1, 'true', {}] as unknown[]) {
        expect(
          await codigoDe(
            extraerArchivo({ archivo: zip, destino, sobrescribir, ...ABRIR } as never),
          ),
        ).toBe('herramientas.descomprimir_pisa');
      }
      const r = await extraerArchivo({ archivo: zip, destino, sobrescribir: true, ...ABRIR });
      expect(r.sobrescritos).toBe(1);
      expect(readFileSync(path.join(destino, 'viejo.txt'), 'utf8')).toBe('DEL ZIP');
      expect(readFileSync(path.join(destino, 'nuevo.txt'), 'utf8')).toBe('NUEVO');
      expect(arbol(destino)).toEqual(['nuevo.txt', 'viejo.txt']);
    });

    it('B2: si la extracción falla después de pisar un archivo, se restaura el original y no queda .anterior', async () => {
      const zip = hacerZip('f.zip', [
        { nombre: 'viejo.txt', datos: 'DEL ZIP' },
        { nombre: 'nuevo.txt', datos: 'NUEVO' },
        { nombre: 'b.bin', datos: Buffer.alloc(100_000), metodo: 8, tamDeclarado: 10 },
      ]);
      const destino = path.join(dir, 'destino');
      mkdirSync(destino);
      writeFileSync(path.join(destino, 'viejo.txt'), 'ORIGINAL');
      expect(
        await codigoDe(extraerArchivo({ archivo: zip, destino, sobrescribir: true, ...ABRIR })),
      ).toBe('herramientas.descomprimir_peligroso');
      expect(readFileSync(path.join(destino, 'viejo.txt'), 'utf8')).toBe('ORIGINAL');
      expect(arbol(destino)).toEqual(['viejo.txt']);
    });

    it('B2: si todo sale bien, el .anterior se borra', async () => {
      const { zip, destino } = preparar();
      await extraerArchivo({ archivo: zip, destino, sobrescribir: true, ...ABRIR });
      expect(arbol(destino).filter((n) => n.endsWith('.anterior'))).toEqual([]);
      expect(readFileSync(path.join(destino, 'viejo.txt'), 'utf8')).toBe('DEL ZIP');
    });

    it('un archivo que choca con una carpeta es un error, no se pisa', async () => {
      const zip = hacerZip('t.zip', [{ nombre: 'algo', datos: 'x' }]);
      const destino = path.join(dir, 'd');
      mkdirSync(path.join(destino, 'algo'), { recursive: true });
      expect(
        await codigoDe(extraerArchivo({ archivo: zip, destino, sobrescribir: true, ...ABRIR })),
      ).toBe('herramientas.descomprimir_conflicto');
    });
  });

  it('no escribe a traves de un enlace o union que ya exista en el destino', async () => {
    const zip = hacerZip('enl.zip', [{ nombre: 'salto/pwn.txt', datos: 'x' }]);
    const destino = path.join(dir, 'destino');
    const fuera = path.join(dir, 'fuera');
    mkdirSync(destino);
    mkdirSync(fuera);
    try {
      symlinkSync(fuera, path.join(destino, 'salto'), 'junction');
    } catch {
      return; // sin permiso para crear enlaces en este equipo
    }
    expect(
      await codigoDe(extraerArchivo({ archivo: zip, destino, sobrescribir: true, ...ABRIR })),
    ).toBe('herramientas.descomprimir_peligroso');
    expect(readdirSync(fuera)).toEqual([]);
  });

  it('es cancelable: no deja .parcial y avisa que se cancelo', async () => {
    const zip = hacerZip('c.zip', [
      { nombre: 'a.txt', datos: 'a' },
      { nombre: 'b.txt', datos: 'b' },
      { nombre: 'c.txt', datos: 'c' },
    ]);
    const ctl = new AbortController();
    const r = await extraerArchivo({
      archivo: zip,
      senal: ctl.signal,
      alProgreso: (p) => {
        if (p.archivosHechos >= 1) ctl.abort();
      },
      ...ABRIR,
    });
    expect(r.cancelado).toBe(true);
    expect(r.archivos).toBeLessThan(3);
    expect(arbol(r.destino).filter((n) => n.endsWith('.parcial'))).toEqual([]);
  });

  it('informa el progreso (entradas y bytes) y termina en el total', async () => {
    const zip = hacerZip('p.zip', [
      { nombre: 'a.txt', datos: '12345' },
      { nombre: 'b.txt', datos: '123' },
    ]);
    const vistos: ProgresoDescompresion[] = [];
    await extraerArchivo({ archivo: zip, alProgreso: (p) => vistos.push({ ...p }), ...ABRIR });
    expect(vistos.at(-1)).toMatchObject({
      archivosHechos: 2,
      archivosTotal: 2,
      bytesHechos: 8,
      bytesTotal: 8,
    });
  });

  it('una carpeta de destino que es un archivo es un error', async () => {
    const zip = hacerZip('a.zip', [{ nombre: 'a.txt', datos: 'x' }]);
    const destino = path.join(dir, 'archivo.txt');
    writeFileSync(destino, 'x');
    expect(await codigoDe(extraerArchivo({ archivo: zip, destino, ...ABRIR }))).toBe(
      'herramientas.descomprimir_destino',
    );
  });
});
