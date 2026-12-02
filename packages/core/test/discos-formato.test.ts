import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MS_CACHE_FORMATO, SaludDiscos } from '../src/discos/servicio';
import type { FormatoUnidad } from '../src/discos/tipos';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import {
  estiloParticion,
  interpretarFormatoUnidades,
  SCRIPT_FORMATO_UNIDADES,
  sistemaArchivos,
} from '../src/plataforma/formatoDiscosWin';
import { PlataformaWindows } from '../src/plataforma/win';

/** Formato de las unidades: GPT/MBR del disco y sistema de archivos del volumen (solo consulta). */
describe('formato de las unidades (Windows)', () => {
  it('interpreta la salida real de PowerShell (números como texto, etiqueta vacía)', () => {
    // Salida tal cual la dio un Windows 11: `DiskNumber` sale como texto.
    const salida = '[{"l":"C","n":"0","ps":"GPT","fs":"NTFS","et":""}]';
    expect(interpretarFormatoUnidades(salida)).toEqual([
      { unidad: 'C:', disco: 0, estiloParticion: 'gpt', sistemaArchivos: 'NTFS', etiqueta: null },
    ]);
  });

  it('varias unidades de varios discos, ordenadas, con MBR, exFAT, ReFS y etiqueta', () => {
    const salida = JSON.stringify([
      { l: 'E', n: 2, ps: 'MBR', fs: 'exFAT', et: 'USB de Ana' },
      { l: 'C', n: 0, ps: 'GPT', fs: 'NTFS', et: 'Windows' },
      { l: 'D', n: 1, ps: 'GPT', fs: 'ReFS', et: 'Datos' },
      { l: 'F', n: 3, ps: 'MBR', fs: 'FAT32', et: '' },
    ]);
    expect(interpretarFormatoUnidades(salida).map((f) => f.unidad)).toEqual([
      'C:',
      'D:',
      'E:',
      'F:',
    ]);
    expect(interpretarFormatoUnidades(salida)[2]).toEqual({
      unidad: 'E:',
      disco: 2,
      estiloParticion: 'mbr',
      sistemaArchivos: 'exFAT',
      etiqueta: 'USB de Ana',
    });
  });

  it('un solo objeto, valores numéricos de CIM y datos que faltan', () => {
    expect(
      interpretarFormatoUnidades(JSON.stringify({ l: 'd', n: null, ps: null, fs: 14, et: null })),
    ).toEqual([
      { unidad: 'D:', disco: null, estiloParticion: null, sistemaArchivos: 'NTFS', etiqueta: null },
    ]);
    expect(estiloParticion(2)).toBe('gpt');
    expect(estiloParticion('1')).toBe('mbr');
    expect(estiloParticion('RAW')).toBe('raw');
    expect(estiloParticion('Unknown')).toBeNull();
    expect(sistemaArchivos('15')).toBe('ReFS');
    expect(sistemaArchivos('Unknown')).toBeNull();
    expect(sistemaArchivos('')).toBeNull();
    expect(sistemaArchivos('NTFS<script>')).toBeNull();
  });

  it('descarta lo que no es una letra, las repetidas y la salida que no es JSON', () => {
    expect(
      interpretarFormatoUnidades(
        JSON.stringify([
          { l: 'CC', fs: 'NTFS' },
          { l: '', fs: 'NTFS' },
          { l: 'C', fs: 'NTFS' },
          { l: 'C', fs: 'FAT32' },
          'texto',
        ]),
      ),
    ).toEqual([
      { unidad: 'C:', disco: null, estiloParticion: null, sistemaArchivos: 'NTFS', etiqueta: null },
    ]);
    expect(interpretarFormatoUnidades('')).toEqual([]);
    expect(interpretarFormatoUnidades('no es json')).toEqual([]);
    expect(interpretarFormatoUnidades('null')).toEqual([]);
  });

  it('la etiqueta se acota a 64 caracteres', () => {
    const r = interpretarFormatoUnidades(JSON.stringify([{ l: 'C', et: 'x'.repeat(500) }]));
    expect(r[0]!.etiqueta).toHaveLength(64);
  });

  it('el script solo consulta: sin escribir, sin elevar y sin números de serie', () => {
    expect(SCRIPT_FORMATO_UNIDADES).toContain('Get-Disk');
    expect(SCRIPT_FORMATO_UNIDADES).toContain('Get-Volume');
    expect(SCRIPT_FORMATO_UNIDADES).toContain('PartitionStyle');
    expect(SCRIPT_FORMATO_UNIDADES).not.toMatch(
      /Set-|Remove-|New-|Format-|Initialize-|Clear-|Start-Process|RunAs|SerialNumber|UniqueId|ObjectId/i,
    );
  });

  it('Windows ejecuta PowerShell por ruta absoluta; si falla o lanza, lista vacía', async () => {
    const llamadas: string[] = [];
    const bien = new PlataformaWindows(
      async (comando) => {
        llamadas.push(comando);
        return {
          codigo: 0,
          stdout: '[{"l":"C","n":"0","ps":"GPT","fs":"NTFS","et":""}]',
          stderr: '',
        };
      },
      undefined,
      { entorno: { SystemRoot: 'C:\\Windows' } },
    );
    expect((await bien.formatoUnidades())[0]?.estiloParticion).toBe('gpt');
    expect(llamadas[0]).toMatch(
      /^C:\\Windows\\System32\\WindowsPowerShell\\v1\.0\\powershell\.exe$/i,
    );
    const mal = new PlataformaWindows(
      async () => ({ codigo: 1, stdout: '', stderr: 'x' }),
      undefined,
      { entorno: {} },
    );
    expect(await mal.formatoUnidades()).toEqual([]);
    const lanza = new PlataformaWindows(
      async () => {
        throw new Error('sin PowerShell');
      },
      undefined,
      { entorno: {} },
    );
    expect(await lanza.formatoUnidades()).toEqual([]);
  });
});

describe('SaludDiscos.formatoUnidades', () => {
  let carpeta = '';
  beforeEach(async () => {
    carpeta = await mkdtemp(path.join(tmpdir(), 'pel-formato-'));
  });
  afterEach(async () => {
    await rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });

  const C: FormatoUnidad = {
    unidad: 'C:',
    disco: 0,
    estiloParticion: 'gpt',
    sistemaArchivos: 'NTFS',
    etiqueta: null,
  };

  function montar() {
    const plataforma = new PlataformaFalsa();
    let ahora = 1_800_000_000_000;
    let lecturas = 0;
    const original = plataforma.formatoUnidades.bind(plataforma);
    plataforma.formatoUnidades = async () => {
      lecturas++;
      return original();
    };
    const s = new SaludDiscos({
      plataforma,
      archivoEstado: path.join(carpeta, 'run', 'salud-discos.json'),
      carpetaDatos: () => carpeta,
      carpetasProyectos: async () => [],
      publicar: () => undefined,
      avisosActivados: async () => false,
      ahora: () => ahora,
    });
    return {
      s,
      plataforma,
      lecturas: () => lecturas,
      avanzar: (ms: number) => (ahora += ms),
    };
  }

  it('guarda la lectura un rato y comparte la que está en curso', async () => {
    const m = montar();
    m.plataforma.formatos = [C];
    const [a, b] = await Promise.all([m.s.formatoUnidades(), m.s.formatoUnidades()]);
    expect(a).toEqual([C]);
    expect(b).toEqual([C]);
    expect(m.lecturas()).toBe(1);
    await m.s.formatoUnidades();
    expect(m.lecturas()).toBe(1);
    m.avanzar(MS_CACHE_FORMATO + 1);
    await m.s.formatoUnidades();
    expect(m.lecturas()).toBe(2);
  });

  it('una lectura vacía no se guarda y un fallo de la plataforma da [] sin lanzar', async () => {
    const m = montar();
    expect(await m.s.formatoUnidades()).toEqual([]);
    m.plataforma.formatos = [C];
    expect(await m.s.formatoUnidades()).toEqual([C]);
    const m2 = montar();
    m2.plataforma.formatoUnidades = async () => {
      throw new Error('fallo');
    };
    expect(await m2.s.formatoUnidades()).toEqual([]);
  });

  it('devuelve copias: cambiar el resultado no toca la caché', async () => {
    const m = montar();
    m.plataforma.formatos = [C];
    const r = await m.s.formatoUnidades();
    r[0]!.sistemaArchivos = 'otro';
    expect((await m.s.formatoUnidades())[0]!.sistemaArchivos).toBe('NTFS');
  });
});
