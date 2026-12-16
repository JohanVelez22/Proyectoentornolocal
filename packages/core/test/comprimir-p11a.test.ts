import { mkdir, mkdtemp, readFile, readdir, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import * as zlib from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  argumentosTar,
  comprimir,
  formatosCompresion,
  type OpcionesComprimir,
  type ProgresoCompresion,
} from '../src/herramientas/comprimir';
import {
  extraerArchivoComprimido,
  listarArchivoComprimido,
  probarArchivoComprimido,
} from '../src/herramientas/descomprimirArchivos';
import type { Lanzador } from '../src/plataforma/tipos';

/** P11a: Comprimir con formatos, nivel, contraseña (AES-256), exclusión, partes, progreso y cancelar. */
let dir: string;
let fuente: string;
const CLAVE = 'correcto caballo batería ñ';

beforeEach(async () => {
  dir = await realpath(await mkdtemp(path.join(tmpdir(), 'wolf-comprimir-p11a-')));
  fuente = path.join(dir, 'proyecto');
  await mkdir(path.join(fuente, 'src', 'profundo'), { recursive: true });
  await mkdir(path.join(fuente, 'node_modules', 'x'), { recursive: true });
  await writeFile(path.join(fuente, 'leeme.txt'), 'hola '.repeat(2000));
  await writeFile(path.join(fuente, 'src', 'a.ts'), 'export const a = 1;\n');
  await writeFile(path.join(fuente, 'src', 'profundo', 'ñandú.txt'), 'árbol');
  await writeFile(path.join(fuente, 'src', 'vacio.txt'), '');
  await writeFile(path.join(fuente, 'depurar.log'), 'ruido');
  await writeFile(path.join(fuente, 'node_modules', 'x', 'index.js'), 'module.exports = 1;');
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const base = (o: Partial<OpcionesComprimir> = {}): OpcionesComprimir => ({
  origenes: [fuente],
  destino: path.join(dir, 'salida.zip'),
  formato: 'zip',
  confirmado: true,
  ...o,
});

/** Nombres y contenido de un tar (ustar con cabeceras pax), para no depender de ningún programa. */
function leerTar(b: Buffer): Map<string, Buffer> {
  const salida = new Map<string, Buffer>();
  let pos = 0;
  let rutaPax: string | null = null;
  while (pos + 512 <= b.length) {
    const cab = b.subarray(pos, pos + 512);
    if (cab.every((c) => c === 0)) break;
    const nombre = cab.subarray(0, 100).toString('latin1').replace(/\0.*$/, '');
    const tam = parseInt(cab.subarray(124, 136).toString('latin1').replace(/\0.*$/, ''), 8);
    const tipo = String.fromCharCode(cab[156]!);
    const datos = b.subarray(pos + 512, pos + 512 + tam);
    if (tipo === 'x') rutaPax = /\d+ path=([^\n]*)\n/.exec(datos.toString('utf8'))?.[1] ?? null;
    else {
      salida.set(rutaPax ?? nombre, Buffer.from(datos));
      rutaPax = null;
    }
    pos += 512 + Math.ceil(tam / 512) * 512;
  }
  return salida;
}

describe('comprimir (P11a): zip', () => {
  it('crea un zip que el lector propio lista, prueba y extrae igual que el original', async () => {
    const r = await comprimir(base());
    expect(r).toMatchObject({ formato: 'zip', archivos: 6, cifrado: false, cancelado: false });
    expect(r.partes).toEqual([path.join(dir, 'salida.zip')]);
    expect(r.despues).toBeLessThan(r.antes);
    const lista = await listarArchivoComprimido(r.archivo);
    expect(lista.bloqueos).toEqual([]);
    expect(lista.cifradas).toBe(0);
    expect(lista.entradas.map((e) => e.nombre)).toContain('proyecto/src/profundo/ñandú.txt');
    expect(await probarArchivoComprimido({ archivo: r.archivo })).toMatchObject({
      correcto: true,
      archivos: 6,
      fallosTotal: 0,
    });
    const x = await extraerArchivoComprimido({ archivo: r.archivo, confirmado: true });
    expect(
      await readFile(path.join(x.destino, 'proyecto', 'src', 'profundo', 'ñandú.txt'), 'utf8'),
    ).toBe('árbol');
    expect((await stat(path.join(x.destino, 'proyecto', 'src', 'vacio.txt'))).size).toBe(0);
  });

  it('el nivel 0 solo almacena y el 9 comprime más que el 1', async () => {
    const pesos: number[] = [];
    for (const nivel of [0, 1, 9]) {
      const r = await comprimir(base({ nivel, destino: path.join(dir, `n${nivel}.zip`) }));
      pesos.push(r.despues);
      expect((await probarArchivoComprimido({ archivo: r.archivo })).correcto).toBe(true);
    }
    expect(pesos[0]).toBeGreaterThan(pesos[1]!);
    expect(pesos[2]).toBeLessThanOrEqual(pesos[1]!);
  });

  it('con contraseña cifra con AES-256: se ve el contenido, pero sin la contraseña exacta no se extrae ni se prueba', async () => {
    const r = await comprimir(base({ contrasena: CLAVE }));
    expect(r.cifrado).toBe(true);
    const bruto = await readFile(r.archivo);
    // Método 99 (AES) y nada del contenido en claro.
    expect(bruto.readUInt16LE(8)).toBe(99);
    expect(bruto.includes(Buffer.from('export const a'))).toBe(false);
    expect(bruto.includes(Buffer.from(CLAVE, 'utf8'))).toBe(false);
    const lista = await listarArchivoComprimido(r.archivo);
    expect(lista.cifradas).toBe(6);
    expect(lista.bloqueos).toEqual([]);

    await expect(
      extraerArchivoComprimido({ archivo: r.archivo, confirmado: true }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_falta_contrasena' });
    const malo = extraerArchivoComprimido({
      archivo: r.archivo,
      confirmado: true,
      contrasena: `${CLAVE}x`,
    });
    await expect(malo).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_contrasena' });
    // El error no repite la contraseña y no queda ninguna carpeta a medias.
    await malo.catch((e: Error) => expect(JSON.stringify(e) + e.message).not.toContain(CLAVE));
    expect((await readdir(dir)).sort()).toEqual(['proyecto', 'salida.zip']);
    await expect(
      probarArchivoComprimido({ archivo: r.archivo, contrasena: 'otra' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.descomprimir_contrasena' });

    expect(await probarArchivoComprimido({ archivo: r.archivo, contrasena: CLAVE })).toMatchObject({
      correcto: true,
      archivos: 6,
    });
    const x = await extraerArchivoComprimido({
      archivo: r.archivo,
      confirmado: true,
      contrasena: CLAVE,
    });
    expect(await readFile(path.join(x.destino, 'proyecto', 'leeme.txt'), 'utf8')).toBe(
      'hola '.repeat(2000),
    );
  });

  it('un zip cifrado y alterado no pasa: el código de autenticación lo delata', async () => {
    const r = await comprimir(base({ contrasena: CLAVE, nivel: 0 }));
    const bruto = await readFile(r.archivo);
    const i = bruto.length >> 2;
    bruto[i] = bruto[i]! ^ 0xff;
    await writeFile(r.archivo, bruto);
    const p = await probarArchivoComprimido({ archivo: r.archivo, contrasena: CLAVE }).catch(
      (e: { codigo?: string }) => e,
    );
    expect(
      (p as { correcto?: boolean }).correcto === false ||
        (p as { codigo?: string }).codigo === 'herramientas.descomprimir_contrasena',
    ).toBe(true);
  });

  it('excluir deja fuera archivos y carpetas enteras por patrón', async () => {
    const r = await comprimir(base({ excluir: ['*.log', 'node_modules', 'src/profundo'] }));
    expect(r.excluidos).toBe(3);
    const nombres = (await listarArchivoComprimido(r.archivo)).entradas.map((e) => e.nombre);
    expect(nombres.sort()).toEqual([
      'proyecto/leeme.txt',
      'proyecto/src/a.ts',
      'proyecto/src/vacio.txt',
    ]);
  });

  it('dividir en partes crea .001, .002… y Descomprimir las une sola', async () => {
    const grande = Buffer.alloc(300 * 1024);
    for (let i = 0; i < grande.length; i++) grande[i] = (i * 7919) % 251;
    await writeFile(path.join(fuente, 'grande.bin'), grande);
    const r = await comprimir(base({ nivel: 0, partes: 128 * 1024 }));
    expect(r.partes.map((p) => path.basename(p))).toEqual([
      'salida.zip.001',
      'salida.zip.002',
      'salida.zip.003',
    ]);
    expect((await readdir(dir)).filter((n) => n.includes('parcial'))).toEqual([]);
    for (const p of r.partes.slice(0, -1)) expect((await stat(p)).size).toBe(128 * 1024);
    // Vale elegir cualquier parte; la carpeta nueva sale junto a las partes, no en el temporal.
    const lista = await listarArchivoComprimido(r.partes[1]!);
    expect(lista.archivos).toBe(7);
    const x = await extraerArchivoComprimido({ archivo: r.partes[0]!, confirmado: true });
    expect(x.destino).toBe(path.join(dir, 'salida'));
    expect((await readFile(path.join(x.destino, 'proyecto', 'grande.bin'))).equals(grande)).toBe(
      true,
    );
    // Sin la primera parte se dice cuál falta.
    await rm(r.partes[0]!);
    await expect(listarArchivoComprimido(r.partes[1]!)).rejects.toMatchObject({
      codigo: 'herramientas.descomprimir_partes',
    });
  });

  it('no pisa nada: con el destino ocupado usa otro nombre', async () => {
    await writeFile(path.join(dir, 'salida.zip'), 'ya estaba');
    const r = await comprimir(base());
    expect(path.basename(r.archivo)).toBe('salida (1).zip');
    expect(await readFile(path.join(dir, 'salida.zip'), 'utf8')).toBe('ya estaba');
  });

  it('el progreso es real (bytes leídos) y termina en el total; cancelar no deja nada', async () => {
    const avisos: ProgresoCompresion[] = [];
    const r = await comprimir(base({ alProgreso: (p) => avisos.push({ ...p }) }));
    const ultimo = avisos.at(-1)!;
    expect(ultimo.bytesHechos).toBe(r.antes);
    expect(ultimo.archivosHechos).toBe(6);
    expect(avisos.some((p) => p.bytesHechos > 0 && p.bytesHechos < r.antes)).toBe(true);

    const ctl = new AbortController();
    const c = await comprimir(
      base({
        destino: path.join(dir, 'cancelado.zip'),
        senal: ctl.signal,
        antesDeAbrir: async () => ctl.abort(),
      }),
    );
    expect(c.cancelado).toBe(true);
    expect((await readdir(dir)).filter((n) => n.startsWith('cancelado'))).toEqual([]);
  });

  it('valida: confirmación exacta, nivel, contraseña solo en zip, tamaño de parte y patrones', async () => {
    const mal = (o: Partial<OpcionesComprimir>, codigo: string) =>
      expect(comprimir(base(o))).rejects.toMatchObject({ codigo });
    await mal({ confirmado: 1 as unknown as boolean }, 'herramientas.comprimir_sin_confirmar');
    await mal({ nivel: 10 }, 'herramientas.comprimir_invalido');
    await mal({ nivel: 2.5 }, 'herramientas.comprimir_invalido');
    await mal({ formato: 'rar' as never }, 'herramientas.comprimir_invalido');
    await mal({ partes: 10 }, 'herramientas.comprimir_invalido');
    await mal({ excluir: Array(60).fill('*.x') }, 'herramientas.comprimir_invalido');
    await mal(
      { formato: 'tgz', contrasena: CLAVE, destino: path.join(dir, 's.tar.gz') },
      'herramientas.comprimir_contrasena_formato',
    );
    await mal({ excluir: ['proyecto'] }, 'herramientas.zip_sin_archivos');
    expect((await readdir(dir)).sort()).toEqual(['proyecto']);
  });
});

describe('comprimir (P11a): tar y derivados', () => {
  it('tar y tar.gz salen del escritor propio, con rutas largas y no ASCII en cabeceras pax', async () => {
    const larga = path.join(fuente, 'c'.repeat(60), 'd'.repeat(60));
    await mkdir(larga, { recursive: true });
    await writeFile(path.join(larga, 'fin.txt'), 'lejos');
    const t = await comprimir(base({ formato: 'tar', destino: path.join(dir, 's.tar') }));
    const tar = leerTar(await readFile(t.archivo));
    expect(tar.get('proyecto/src/profundo/ñandú.txt')?.toString('utf8')).toBe('árbol');
    expect(tar.get(`proyecto/${'c'.repeat(60)}/${'d'.repeat(60)}/fin.txt`)?.toString('utf8')).toBe(
      'lejos',
    );
    expect(tar.get('proyecto/leeme.txt')?.length).toBe(10_000);
    expect(tar.size).toBe(7);

    const g = await comprimir(base({ formato: 'tgz', destino: path.join(dir, 's.tar.gz') }));
    expect(g.despues).toBeLessThan(t.despues);
    expect(leerTar(gunzipSync(await readFile(g.archivo))).size).toBe(7);
  });

  it('tar.zst sale del zstd de Node cuando lo hay', async () => {
    const z = zlib as unknown as { zstdDecompressSync?: (b: Buffer) => Buffer };
    if (!z.zstdDecompressSync) return;
    const r = await comprimir(base({ formato: 'tzst', destino: path.join(dir, 's.tar.zst') }));
    expect(leerTar(z.zstdDecompressSync(await readFile(r.archivo))).size).toBe(6);
  });

  it('7z, tar.xz y tar.bz2 pasan el tar por stdin a tar.exe, sin shell y sin texto de la persona', async () => {
    const llamadas: { cmd: string; args: string[]; cwd?: string; tar: Buffer }[] = [];
    const lanzar: Lanzador = async (cmd, args, opts) => {
      const trozos: Buffer[] = [];
      for await (const t of opts!.entrada!) trozos.push(t as Buffer);
      llamadas.push({
        cmd,
        args,
        ...(opts?.cwd ? { cwd: opts.cwd } : {}),
        tar: Buffer.concat(trozos),
      });
      await writeFile(args[args.indexOf('-f') + 1]!, 'empaquetado');
      return { codigo: 0 };
    };
    const tarFalso = path.join(dir, 'tar-falso.exe');
    await writeFile(tarFalso, '');
    const deps = {
      rutaTar: tarFalso,
      lanzar,
      exec: async () => ({
        codigo: 0,
        stdout: 'bsdtar 3.8 - libarchive 3.8 liblzma/5 bz2lib/1 libzstd/1',
        stderr: '',
      }),
    };
    expect(await formatosCompresion(deps)).toMatchObject({ '7z': true, txz: true, tbz2: true });
    const r = await comprimir(
      base({ formato: '7z', nivel: 9, destino: path.join(dir, 'raro; & nombre.7z') }),
      deps,
    );
    expect(await readFile(r.archivo, 'utf8')).toBe('empaquetado');
    const l = llamadas[0]!;
    expect(l.cmd).toBe(tarFalso);
    expect(l.args.slice(0, 5)).toEqual([
      '-c',
      '--format',
      '7zip',
      '--options',
      '7zip:compression=lzma2,compression-level=9',
    ]);
    expect(l.args.at(-1)).toBe('@-');
    // El único argumento que no es fijo es la ruta del `.parcial`, que va entera en UN argumento.
    expect(l.args[6]).toMatch(/raro; & nombre\.7z\.[0-9a-f]{8}\.parcial$/);
    expect(l.cwd).not.toBe(dir);
    expect(leerTar(l.tar).size).toBe(6);
    expect(argumentosTar('txz', 3, 'x')).toContain('xz:compression-level=3');
    expect(argumentosTar('tbz2', 0, 'x')).toContain('bzip2:compression-level=1');
    expect(argumentosTar('7z', 0, 'x')).toContain('7zip:compression=store');
  });

  it('si tar.exe falla o no existe, se dice y no queda ningún archivo', async () => {
    const tarFalso = path.join(dir, 'tar-falso.exe');
    await writeFile(tarFalso, '');
    const exec = async () => ({ codigo: 0, stdout: 'bsdtar liblzma/5', stderr: '' });
    await expect(
      comprimir(base({ formato: 'txz', destino: path.join(dir, 's.tar.xz') }), {
        rutaTar: tarFalso,
        exec,
        lanzar: async (_c, _a, opts) => {
          for await (const _t of opts!.entrada!) void _t;
          opts!.alLinea?.('tar: algo salió mal', 'stderr');
          return { codigo: 1 };
        },
      }),
    ).rejects.toMatchObject({ codigo: 'herramientas.comprimir_fallo' });
    await expect(
      comprimir(base({ formato: '7z', destino: path.join(dir, 's.7z') }), {
        rutaTar: path.join(dir, 'no-existe.exe'),
      }),
    ).rejects.toMatchObject({ codigo: 'herramientas.comprimir_formato' });
    expect((await readdir(dir)).sort()).toEqual(['proyecto', 'tar-falso.exe']);
  });
});
