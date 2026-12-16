import { mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { crc32 } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cifrarZipCryptoParaPruebas } from '../src/herramientas/cifradoZip';
import {
  extraerArchivoComprimido,
  listarArchivoComprimido,
  probarArchivoComprimido,
} from '../src/herramientas/descomprimirArchivos';
import { EXTERNOS_ENLACE, zipCasero, type EntradaCasera } from './zip-casero';

/**
 * P11a: seguridad al descomprimir (cada caso con su prueba), extraer una selección, la política de
 * nombres en conflicto, probar la integridad y leer ZIP con contraseña.
 */
let dir: string;
let n = 0;

beforeEach(async () => {
  dir = await realpath(await mkdtemp(path.join(tmpdir(), 'wolf-descomprimir-p11a-')));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

async function zip(entradas: EntradaCasera[]): Promise<string> {
  const ruta = path.join(dir, `prueba${++n}.zip`);
  await writeFile(ruta, zipCasero(entradas));
  return ruta;
}
const BUENAS: EntradaCasera[] = [
  { nombre: 'a.txt', datos: 'uno' },
  { nombre: 'docs/' },
  { nombre: 'docs/b.txt', datos: 'dos', metodo: 8 },
  { nombre: 'docs/sub/c.txt', datos: 'tres' },
  { nombre: 'img/d.bin', datos: Buffer.alloc(2048, 7), metodo: 8 },
];
/** Todo lo que hay bajo `dir` salvo los propios zip de prueba. */
const creado = async (): Promise<string[]> =>
  (await readdir(dir)).filter((x) => !/^prueba\d+\.zip$/.test(x));

describe('seguridad al descomprimir (P11a)', () => {
  const peligroso = async (entradas: EntradaCasera[]): Promise<void> => {
    const archivo = await zip([{ nombre: 'bueno.txt', datos: 'ok' }, ...entradas]);
    const lista = await listarArchivoComprimido(archivo);
    expect(lista.bloqueos).toContain('ruta');
    const destino = path.join(dir, 'destino');
    await expect(
      extraerArchivoComprimido({ archivo, destino, confirmado: true }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_peligroso' });
    // Ni siquiera eligiendo SOLO la entrada buena: el archivo entero está manipulado.
    await expect(
      extraerArchivoComprimido({ archivo, destino, confirmado: true, seleccion: ['bueno.txt'] }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_peligroso' });
    // Tampoco se «prueba» un archivo así.
    await expect(probarArchivoComprimido({ archivo })).rejects.toMatchObject({
      codigo: 'herramientas.descomprimir_peligroso',
    });
    // No se creó nada: ni el destino, ni nada fuera de él.
    expect(await creado()).toEqual([]);
    expect(await readdir(path.dirname(dir))).not.toContain('fuera.txt');
  };

  it('zip-slip con «..»: no se extrae nada', async () => {
    await peligroso([{ nombre: '../fuera.txt', datos: 'x' }]);
    await peligroso([{ nombre: 'a/../../fuera.txt', datos: 'x' }]);
    await peligroso([{ nombre: 'a\\..\\..\\fuera.txt', datos: 'x' }]);
  });

  it('zip-slip con rutas absolutas, de unidad y de red: no se extrae nada', async () => {
    await peligroso([{ nombre: '/etc/fuera.txt', datos: 'x' }]);
    await peligroso([{ nombre: 'C:\\Windows\\fuera.txt', datos: 'x' }]);
    await peligroso([{ nombre: 'c:fuera.txt', datos: 'x' }]);
    await peligroso([{ nombre: '\\\\servidor\\recurso\\fuera.txt', datos: 'x' }]);
  });

  it('nombres reservados de Windows y flujos alternativos: no se extrae nada', async () => {
    for (const nombre of ['CON', 'nul.txt', 'sub/COM1', 'LPT9.log', 'aux', 'a.txt:oculto', 'x. ']) {
      await peligroso([{ nombre, datos: 'x' }]);
    }
  });

  it('un enlace simbólico que apunta fuera del destino no se crea (y lo demás sí)', async () => {
    const archivo = await zip([
      { nombre: 'bueno.txt', datos: 'ok' },
      { nombre: 'salida', datos: '../../', anfitrion: 3, externos: EXTERNOS_ENLACE },
      { nombre: 'abs', datos: 'C:\\Windows', anfitrion: 3, externos: EXTERNOS_ENLACE },
    ]);
    const r = await extraerArchivoComprimido({ archivo, confirmado: true });
    expect(r).toMatchObject({ archivos: 1, omitidos: 2 });
    expect(await readdir(r.destino)).toEqual(['bueno.txt']);
  });

  it('un enlace o unión que YA existe en el destino no se atraviesa', async () => {
    const fuera = path.join(dir, 'fuera');
    const destino = path.join(dir, 'destino');
    await mkdir(fuera);
    await mkdir(destino);
    const { symlink } = await import('node:fs/promises');
    try {
      await symlink(fuera, path.join(destino, 'docs'), 'junction');
    } catch {
      return; // sin permiso para crear enlaces en este sistema
    }
    const archivo = await zip(BUENAS);
    await expect(
      extraerArchivoComprimido({ archivo, destino, confirmado: true }),
    ).rejects.toMatchObject({
      codigo: expect.stringMatching(/descomprimir_(peligroso|conflicto)/),
    });
    expect(await readdir(fuera)).toEqual([]);
  });

  it('bomba por tamaño total: se corta antes de escribir', async () => {
    const archivo = await zip([
      { nombre: 'a.bin', datos: Buffer.alloc(600_000), metodo: 8 },
      { nombre: 'b.bin', datos: Buffer.alloc(600_000), metodo: 8 },
    ]);
    const limites = { bytes: 1_000_000 };
    expect((await listarArchivoComprimido(archivo, { limites })).bloqueos).toContain('bytes');
    for (const hacer of [
      () => extraerArchivoComprimido({ archivo, confirmado: true, limites }),
      () => probarArchivoComprimido({ archivo, limites }),
    ]) {
      await expect(hacer()).rejects.toMatchObject({
        codigo: 'herramientas.descomprimir_demasiado',
        datos: { limite: 'bytes' },
      });
    }
    expect(await creado()).toEqual([]);
  });

  it('bomba por proporción: un archivo diminuto que se infla se rechaza', async () => {
    const archivo = await zip([{ nombre: 'ceros.bin', datos: Buffer.alloc(4_000_000), metodo: 8 }]);
    const limites = { proporcion: 50, umbralProporcion: 1_000_000 };
    expect((await listarArchivoComprimido(archivo, { limites })).bloqueos).toContain('proporcion');
    await expect(
      extraerArchivoComprimido({ archivo, confirmado: true, limites }),
    ).rejects.toMatchObject({
      codigo: 'herramientas.descomprimir_demasiado',
      datos: { limite: 'proporcion' },
    });
    expect(await creado()).toEqual([]);
  });

  it('bomba con tamaño declarado falso: mandan los bytes reales, al extraer y al probar', async () => {
    const archivo = await zip([
      { nombre: 'mentira.bin', datos: Buffer.alloc(200_000, 1), metodo: 8, tamDeclarado: 10 },
    ]);
    await expect(extraerArchivoComprimido({ archivo, confirmado: true })).rejects.toMatchObject({
      codigo: expect.stringMatching(/descomprimir_(peligroso|invalido)/),
    });
    const p = await probarArchivoComprimido({ archivo }).catch((e: { codigo: string }) => e);
    expect((p as { correcto?: boolean }).correcto === false || 'codigo' in (p as object)).toBe(
      true,
    );
    expect(await creado()).toEqual([]);
  });

  it('las partes unidas no pueden pasar del tope de bytes', async () => {
    await writeFile(path.join(dir, 'g.zip.001'), Buffer.alloc(700_000));
    await writeFile(path.join(dir, 'g.zip.002'), Buffer.alloc(700_000));
    await expect(
      listarArchivoComprimido(path.join(dir, 'g.zip.001'), { limites: { bytes: 1_000_000 } }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_demasiado' });
  });
});

describe('extraer una selección (P11a)', () => {
  it('solo sale lo elegido; una carpeta trae todo lo que contiene', async () => {
    const archivo = await zip(BUENAS);
    const r = await extraerArchivoComprimido({
      archivo,
      confirmado: true,
      seleccion: ['docs/sub', 'a.txt'],
    });
    expect(r).toMatchObject({ archivos: 2, bytes: 7 });
    expect((await readdir(r.destino)).sort()).toEqual(['a.txt', 'docs']);
    expect(await readdir(path.join(r.destino, 'docs'))).toEqual(['sub']);
    expect(await readFile(path.join(r.destino, 'docs', 'sub', 'c.txt'), 'utf8')).toBe('tres');
  });

  it('el progreso cuenta solo lo elegido y una selección vacía se rechaza sin crear nada', async () => {
    const archivo = await zip(BUENAS);
    const totales = new Set<number>();
    await extraerArchivoComprimido({
      archivo,
      confirmado: true,
      seleccion: ['img'],
      alProgreso: (p) => totales.add(p.archivosTotal),
    });
    expect([...totales]).toEqual([1]);
    await expect(
      extraerArchivoComprimido({
        archivo,
        destino: path.join(dir, 'nada'),
        confirmado: true,
        seleccion: ['no-existe.txt'],
      }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_seleccion' });
    expect(await creado()).not.toContain('nada');
  });
});

describe('nombres en conflicto (P11a)', () => {
  async function preparar() {
    const archivo = await zip(BUENAS);
    const destino = path.join(dir, 'destino');
    await mkdir(path.join(destino, 'docs'), { recursive: true });
    await writeFile(path.join(destino, 'a.txt'), 'ORIGINAL');
    await writeFile(path.join(destino, 'docs', 'b.txt'), 'ORIGINAL');
    return { archivo, destino };
  }

  it('preguntar (por omisión): no extrae nada y dice cuáles existen', async () => {
    const { archivo, destino } = await preparar();
    await expect(
      extraerArchivoComprimido({ archivo, destino, confirmado: true }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_pisa', datos: { cantidad: 2 } });
    expect(await readFile(path.join(destino, 'a.txt'), 'utf8')).toBe('ORIGINAL');
    expect((await readdir(destino)).sort()).toEqual(['a.txt', 'docs']);
  });

  it('sobrescribir exige además el true exacto', async () => {
    const { archivo, destino } = await preparar();
    await expect(
      extraerArchivoComprimido({ archivo, destino, confirmado: true, conflictos: 'sobrescribir' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_pisa' });
    const r = await extraerArchivoComprimido({
      archivo,
      destino,
      confirmado: true,
      conflictos: 'sobrescribir',
      sobrescribir: true,
    });
    expect(r).toMatchObject({ archivos: 4, sobrescritos: 2, renombrados: 0, saltados: 0 });
    expect(await readFile(path.join(destino, 'a.txt'), 'utf8')).toBe('uno');
  });

  it('renombrar conserva el original y saca el nuevo como «nombre (1)»', async () => {
    const { archivo, destino } = await preparar();
    const r = await extraerArchivoComprimido({
      archivo,
      destino,
      confirmado: true,
      conflictos: 'renombrar',
    });
    expect(r).toMatchObject({ archivos: 4, sobrescritos: 0, renombrados: 2, saltados: 0 });
    expect(await readFile(path.join(destino, 'a.txt'), 'utf8')).toBe('ORIGINAL');
    expect(await readFile(path.join(destino, 'a (1).txt'), 'utf8')).toBe('uno');
    expect(await readFile(path.join(destino, 'docs', 'b (1).txt'), 'utf8')).toBe('dos');
  });

  it('omitir deja lo que había y extrae el resto', async () => {
    const { archivo, destino } = await preparar();
    const r = await extraerArchivoComprimido({
      archivo,
      destino,
      confirmado: true,
      conflictos: 'omitir',
    });
    expect(r).toMatchObject({ archivos: 2, sobrescritos: 0, renombrados: 0, saltados: 2 });
    expect(await readFile(path.join(destino, 'docs', 'b.txt'), 'utf8')).toBe('ORIGINAL');
    expect(await readFile(path.join(destino, 'docs', 'sub', 'c.txt'), 'utf8')).toBe('tres');
  });
});

describe('probar la integridad (P11a)', () => {
  it('un archivo sano pasa sin escribir nada', async () => {
    const archivo = await zip(BUENAS);
    expect(await probarArchivoComprimido({ archivo })).toEqual({
      correcto: true,
      archivos: 4,
      bytes: 3 + 3 + 4 + 2048,
      fallos: [],
      fallosTotal: 0,
      cancelado: false,
    });
    expect(await creado()).toEqual([]);
  });

  it('dice qué entradas están dañadas y sigue con las demás', async () => {
    const archivo = await zip([
      { nombre: 'sano.txt', datos: 'bien' },
      { nombre: 'roto.txt', datos: 'mal', crcDeclarado: 12345 },
      { nombre: 'otro.txt', datos: 'bien también' },
    ]);
    expect(await probarArchivoComprimido({ archivo })).toMatchObject({
      correcto: false,
      archivos: 2,
      fallos: ['roto.txt'],
      fallosTotal: 1,
    });
  });

  it('se puede cancelar', async () => {
    const archivo = await zip(BUENAS);
    const ctl = new AbortController();
    const r = await probarArchivoComprimido({
      archivo,
      senal: ctl.signal,
      alProgreso: () => ctl.abort(),
    });
    expect(r.cancelado).toBe(true);
  });
});

describe('ZIP con el cifrado antiguo ZipCrypto (P11a)', () => {
  async function cifrado(): Promise<string> {
    const datos = Buffer.from('secreto de toda la vida');
    const crc = crc32(datos);
    const cuerpo = cifrarZipCryptoParaPruebas('clave', datos, (crc >>> 24) & 0xff);
    // `zipCasero` escribe el cuerpo tal cual con método 0; el CRC y el tamaño son los del claro.
    const bruto = zipCasero([
      {
        nombre: 'viejo.txt',
        datos: cuerpo,
        flags: 1,
        crcDeclarado: crc,
        tamDeclarado: datos.length,
      },
    ]);
    const ruta = path.join(dir, `prueba${++n}.zip`);
    await writeFile(ruta, bruto);
    return ruta;
  }

  it('se lee con la contraseña correcta y se rechaza con otra o sin ninguna', async () => {
    const archivo = await cifrado();
    expect((await listarArchivoComprimido(archivo)).cifradas).toBe(1);
    await expect(extraerArchivoComprimido({ archivo, confirmado: true })).rejects.toMatchObject({
      codigo: 'herramientas.descomprimir_falta_contrasena',
    });
    await expect(
      extraerArchivoComprimido({ archivo, confirmado: true, contrasena: 'otra' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_contrasena' });
    expect(await creado()).toEqual([]);
    const r = await extraerArchivoComprimido({ archivo, confirmado: true, contrasena: 'clave' });
    expect(await readFile(path.join(r.destino, 'viejo.txt'), 'utf8')).toBe(
      'secreto de toda la vida',
    );
  });
});
