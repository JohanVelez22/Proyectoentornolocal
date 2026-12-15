import { linkSync, mkdirSync, writeFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { extraerArchivoComprimido } from '../src/herramientas/descomprimirArchivos';
import {
  contenidoZona,
  leerZonaOrigen,
  marcarZona,
  type ZonaOrigen,
} from '../src/plataforma/marcaOrigen';
import { sistemaActual } from '../src/plataforma/sistema';
import type { Ejecutor } from '../src/plataforma/tipos';
import { zipCasero, type EntradaCasera } from './zip-casero';

/**
 * La marca de origen del archivo comprimido (zona 3 o 4 de `Zone.Identifier`) llega a cada archivo
 * extraído, sin las direcciones que pueda traer; si el destino no la admite, la extracción termina
 * igual y el resultado lo dice.
 */
const enWindows = sistemaActual() === 'win32';
let dir: string;

beforeEach(async () => {
  dir = await realpath(await mkdtemp(path.join(tmpdir(), 'wolf-descomprimir-origen-')));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const ENTRADAS: EntradaCasera[] = [
  { nombre: 'a.txt', datos: 'uno' },
  { nombre: 'docs/' },
  { nombre: 'docs/b.docx', datos: 'dos', metodo: 8 },
  { nombre: 'docs/sub/c.exe', datos: 'tres' },
];
const ARCHIVOS = ['a.txt', 'docs/b.docx', 'docs/sub/c.exe'];

/** Como la escribe un navegador: zona y las direcciones de donde vino. */
const marcaDeNavegador = (zona: number): string =>
  `[ZoneTransfer]\r\nZoneId=${zona}\r\nReferrerUrl=https://ejemplo.test/carpeta?clave=SECRETA\r\nHostUrl=https://ejemplo.test/descarga?token=SECRETO\r\n`;

const poner = (archivo: string, contenido: string | Buffer): Promise<void> =>
  writeFile(`${archivo}:Zone.Identifier`, contenido);
const marcaDe = (archivo: string): Promise<string | null> =>
  readFile(`${archivo}:Zone.Identifier`, 'utf8').catch(() => null);

async function zip(nombre = 'paquete.zip', entradas = ENTRADAS): Promise<string> {
  const ruta = path.join(dir, nombre);
  await writeFile(ruta, zipCasero(entradas));
  return ruta;
}

/** Un `tar` de mentira (mismo formato de salida que bsdtar) con archivos normales. */
function tarFalso(miembros: { nombre: string; datos: string }[]): { exec: Ejecutor } {
  const exec: Ejecutor = async (_cmd, args) => {
    if (args[0] === '--version') return { codigo: 0, stdout: 'bsdtar 3.8 bz2lib/1.0', stderr: '' };
    if (args[0] === '-tf') {
      return { codigo: 0, stdout: miembros.map((m) => `${m.nombre}\r\n`).join(''), stderr: '' };
    }
    if (args[0] === '-tvf') {
      return {
        codigo: 0,
        stdout: miembros
          .map(
            (m) =>
              `-rw-r--r--  0 0      0          ${Buffer.byteLength(m.datos)} Jan  1  2020 ${m.nombre}\r\n`,
          )
          .join(''),
        stderr: '',
      };
    }
    if (args[0] === '-xf') {
      const destino = args[args.indexOf('-C') + 1]!;
      for (const m of miembros) {
        const ruta = path.join(destino, ...m.nombre.split('/'));
        mkdirSync(path.dirname(ruta), { recursive: true });
        writeFileSync(ruta, m.datos);
      }
      return { codigo: 0, stdout: '', stderr: '' };
    }
    return { codigo: 1, stdout: '', stderr: 'orden desconocida' };
  };
  return { exec };
}
const MIEMBROS = [
  { nombre: 'a.txt', datos: 'uno' },
  { nombre: 'sub/b.exe', datos: 'dos' },
];

describe('leer y escribir la zona de origen', () => {
  it('fuera de Windows no hay marca que leer ni que escribir', async () => {
    const f = path.join(dir, 'a.zip');
    await writeFile(f, 'x');
    expect(await leerZonaOrigen(f, 'linux')).toBeNull();
    expect(await marcarZona(f, 3, 'linux')).toBe(false);
    expect(await readdir(dir)).toEqual(['a.zip']);
  });

  it('el contenido que se escribe es solo la zona', () => {
    expect(contenidoZona(3)).toBe('[ZoneTransfer]\r\nZoneId=3\r\n');
    expect(contenidoZona(4)).toBe('[ZoneTransfer]\r\nZoneId=4\r\n');
  });

  it.runIf(enWindows)('lee las zonas 3 y 4 y no da por marcadas las zonas 0 a 2', async () => {
    const f = path.join(dir, 'a.zip');
    await writeFile(f, 'x');
    expect(await leerZonaOrigen(f)).toBeNull();
    for (const [zona, esperada] of [
      [3, 3],
      [4, 4],
      [0, null],
      [1, null],
      [2, null],
    ] as const) {
      await poner(f, marcaDeNavegador(zona));
      expect(await leerZonaOrigen(f)).toBe(esperada);
    }
    // También en UTF-16 con marca de orden de bytes.
    await poner(f, Buffer.from('﻿[ZoneTransfer]\r\nZoneId=4\r\n', 'utf16le'));
    expect(await leerZonaOrigen(f)).toBe(4);
    // Una marca que no se entiende cuenta como de internet: se falla hacia la cautela.
    await poner(f, 'basura');
    expect(await leerZonaOrigen(f)).toBe(3);
  });

  it.runIf(enWindows)('escribe la zona pedida y no toca el contenido', async () => {
    const f = path.join(dir, 'a.bin');
    await writeFile(f, 'ORIGINAL');
    expect(await marcarZona(f, 4)).toBe(true);
    expect(await marcaDe(f)).toBe('[ZoneTransfer]\r\nZoneId=4\r\n');
    expect(await readFile(f, 'utf8')).toBe('ORIGINAL');
  });
});

describe('la marca de origen llega a lo extraído (ZIP)', () => {
  it.runIf(enWindows)(
    'cada archivo extraído lleva la zona del original, sin sus direcciones',
    async () => {
      const archivo = await zip();
      await poner(archivo, marcaDeNavegador(3));
      const r = await extraerArchivoComprimido({ archivo, confirmado: true });
      for (const rel of ARCHIVOS) {
        const m = await marcaDe(path.join(r.destino, ...rel.split('/')));
        expect(m, rel).toBe('[ZoneTransfer]\r\nZoneId=3\r\n');
        expect(m).not.toMatch(/Url|SECRET/i);
      }
      expect(r.marcaOrigen).toEqual({ zona: 3, marcados: 3, sinMarcar: 0 });
      expect(await readFile(path.join(r.destino, 'docs', 'b.docx'), 'utf8')).toBe('dos');
    },
  );

  it.runIf(enWindows)(
    'conserva la zona 4 y no marca nada si el original es de zona 0 a 2 o no trae marca',
    async () => {
      const archivo = await zip();
      await poner(archivo, marcaDeNavegador(4));
      const r4 = await extraerArchivoComprimido({ archivo, confirmado: true });
      expect(await marcaDe(path.join(r4.destino, 'a.txt'))).toBe('[ZoneTransfer]\r\nZoneId=4\r\n');
      expect(r4.marcaOrigen?.zona).toBe(4);

      await poner(archivo, marcaDeNavegador(2));
      const r2 = await extraerArchivoComprimido({ archivo, confirmado: true });
      expect(await marcaDe(path.join(r2.destino, 'a.txt'))).toBeNull();
      expect(r2.marcaOrigen).toBeUndefined();

      const limpio = await zip('limpio.zip');
      const r0 = await extraerArchivoComprimido({ archivo: limpio, confirmado: true });
      expect(await marcaDe(path.join(r0.destino, 'a.txt'))).toBeNull();
      expect(r0.marcaOrigen).toBeUndefined();
    },
  );

  it.runIf(enWindows)(
    'también quedan marcados los que pisan a otro y los renombrados',
    async () => {
      const archivo = await zip();
      await poner(archivo, marcaDeNavegador(3));
      const destino = path.join(dir, 'salida');
      await mkdir(destino);
      await writeFile(path.join(destino, 'a.txt'), 'viejo');
      const r = await extraerArchivoComprimido({
        archivo,
        destino,
        confirmado: true,
        sobrescribir: true,
        conflictos: 'sobrescribir',
      });
      expect(r.sobrescritos).toBe(1);
      expect(await readFile(path.join(destino, 'a.txt'), 'utf8')).toBe('uno');
      expect(await marcaDe(path.join(destino, 'a.txt'))).toBe(contenidoZona(3));
      const r2 = await extraerArchivoComprimido({
        archivo,
        destino,
        confirmado: true,
        conflictos: 'renombrar',
      });
      expect(r2.renombrados).toBe(3);
      expect(await marcaDe(path.join(destino, 'a (1).txt'))).toBe(contenidoZona(3));
    },
  );

  it.runIf(enWindows)(
    'en partes, la marca se lee de las partes originales y no del temporal unido',
    async () => {
      const bytes = zipCasero(ENTRADAS);
      const corte = Math.floor(bytes.length / 2);
      const base = path.join(dir, 'grande.zip');
      await writeFile(`${base}.001`, bytes.subarray(0, corte));
      await writeFile(`${base}.002`, bytes.subarray(corte));
      await poner(`${base}.001`, marcaDeNavegador(3));
      // Se puede elegir cualquier parte: la marca sale de la primera.
      const r = await extraerArchivoComprimido({ archivo: `${base}.002`, confirmado: true });
      expect(r.destino).toBe(path.join(dir, 'grande'));
      for (const rel of ARCHIVOS) {
        expect(await marcaDe(path.join(r.destino, ...rel.split('/'))), rel).toBe(contenidoZona(3));
      }
      expect(r.marcaOrigen).toEqual({ zona: 3, marcados: 3, sinMarcar: 0 });
    },
  );

  it('marca cada archivo publicado con la zona dada (en cualquier sistema)', async () => {
    const archivo = await zip();
    const marcados: [string, ZonaOrigen][] = [];
    const r = await extraerArchivoComprimido({
      archivo,
      confirmado: true,
      zonaOrigen: 4,
      marcarOrigen: async (ruta, zona) => {
        marcados.push([path.basename(ruta).replace(/\.[0-9a-f]{8}\.parcial$/, ''), zona]);
        return true;
      },
    });
    expect(marcados).toEqual([
      ['a.txt', 4],
      ['b.docx', 4],
      ['c.exe', 4],
    ]);
    expect(r.marcaOrigen).toEqual({ zona: 4, marcados: 3, sinMarcar: 0 });
  });

  it('si el destino no admite la marca, la extracción termina y el resultado lo avisa', async () => {
    const archivo = await zip();
    let intentos = 0;
    const r = await extraerArchivoComprimido({
      archivo,
      confirmado: true,
      zonaOrigen: 3,
      marcarOrigen: async () => {
        intentos++;
        throw Object.assign(new Error('sin flujos alternativos'), { code: 'EINVAL' });
      },
    });
    expect(r.archivos).toBe(3);
    expect(await readFile(path.join(r.destino, 'docs', 'sub', 'c.exe'), 'utf8')).toBe('tres');
    expect(r.marcaOrigen).toMatchObject({ zona: 3, marcados: 0, sinMarcar: 3 });
    expect(r.marcaOrigen?.aviso).toMatch(/no admite/);
    // Un destino que no la admite no la admite para ninguno: no se insiste archivo por archivo.
    expect(intentos).toBe(1);
    // No quedan temporales.
    expect((await readdir(r.destino)).sort()).toEqual(['a.txt', 'docs']);
  });
});

describe('la marca de origen llega a lo extraído (7z, RAR y tar)', () => {
  let rutaTar: string;
  beforeEach(async () => {
    rutaTar = path.join(dir, 'tar-falso.exe');
    await writeFile(rutaTar, '');
  });

  it.runIf(enWindows)('cada archivo movido al destino lleva la zona del original', async () => {
    for (const nombre of ['a.7z', 'b.rar', 'c.tar.gz']) {
      const archivo = path.join(dir, nombre);
      await writeFile(archivo, 'contenido ficticio');
      await poner(archivo, marcaDeNavegador(3));
      const { exec } = tarFalso(MIEMBROS);
      const r = await extraerArchivoComprimido({ archivo, confirmado: true }, { exec, rutaTar });
      for (const m of MIEMBROS) {
        const marca = await marcaDe(path.join(r.destino, ...m.nombre.split('/')));
        expect(marca, `${nombre}: ${m.nombre}`).toBe(contenidoZona(3));
      }
      expect(r.marcaOrigen).toEqual({ zona: 3, marcados: 2, sinMarcar: 0 });
    }
  });

  it.runIf(enWindows)('sin marca en el original no se marca nada', async () => {
    const archivo = path.join(dir, 'a.tar');
    await writeFile(archivo, 'contenido ficticio');
    const { exec } = tarFalso(MIEMBROS);
    const r = await extraerArchivoComprimido({ archivo, confirmado: true }, { exec, rutaTar });
    expect(await marcaDe(path.join(r.destino, 'a.txt'))).toBeNull();
    expect(r.marcaOrigen).toBeUndefined();
  });

  it('si el destino no admite la marca, la extracción termina y el resultado lo avisa', async () => {
    const archivo = path.join(dir, 'a.7z');
    await writeFile(archivo, 'contenido ficticio');
    const { exec } = tarFalso(MIEMBROS);
    const r = await extraerArchivoComprimido(
      {
        archivo,
        confirmado: true,
        zonaOrigen: 3,
        marcarOrigen: async () => {
          throw Object.assign(new Error('sin flujos alternativos'), { code: 'ENOENT' });
        },
      },
      { exec, rutaTar },
    );
    expect(r.archivos).toBe(2);
    expect(await readFile(path.join(r.destino, 'sub', 'b.exe'), 'utf8')).toBe('dos');
    expect(r.marcaOrigen).toMatchObject({ zona: 3, marcados: 0, sinMarcar: 2 });
    expect(r.marcaOrigen?.aviso).toMatch(/no admite/);
  });

  it('lo que el listado dio por enlace no se marca ni se publica', async () => {
    const archivo = path.join(dir, 'a.tar');
    await writeFile(archivo, 'contenido ficticio');
    const base = tarFalso(MIEMBROS);
    const exec: Ejecutor = async (c, a, o) => {
      if (a[0] === '-tf')
        return { codigo: 0, stdout: 'a.txt\r\nsub/b.exe\r\nduro\r\n', stderr: '' };
      if (a[0] === '-tvf') {
        const r = await base.exec(c, a, o);
        return {
          ...r,
          stdout: `${r.stdout}hrw-r--r--  0 0      0          0 Jan  1  2020 duro link to a.txt\r\n`,
        };
      }
      const r = await base.exec(c, a, o);
      if (a[0] === '-xf') linkSync(path.join(o!.cwd!, 'a.txt'), path.join(o!.cwd!, 'duro'));
      return r;
    };
    const marcados: string[] = [];
    const r = await extraerArchivoComprimido(
      {
        archivo,
        confirmado: true,
        zonaOrigen: 3,
        marcarOrigen: async (ruta) => {
          marcados.push(path.basename(ruta));
          return true;
        },
      },
      { exec, rutaTar },
    );
    expect(marcados.sort()).toEqual(['a.txt', 'b.exe']);
    expect((await readdir(r.destino)).sort()).toEqual(['a.txt', 'sub']);
  });
});
