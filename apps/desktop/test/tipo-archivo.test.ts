import { describe, expect, it } from 'vitest';
import {
  categoriaDeArchivo,
  CATEGORIAS_ARCHIVO,
  etiquetaCorta,
  MAX_BYTES_MINIATURA,
  puedeMiniatura,
} from '../src/renderer/utilidades/tipoArchivo';

describe('tipoArchivo (G1b)', () => {
  it('reconoce los tipos más comunes por la extensión, con o sin punto y en cualquier caja', () => {
    expect(categoriaDeArchivo('xlsx')).toBe('excel');
    expect(categoriaDeArchivo('.DOCX')).toBe('word');
    expect(categoriaDeArchivo('pptx')).toBe('powerpoint');
    expect(categoriaDeArchivo('pdf')).toBe('pdf');
    expect(categoriaDeArchivo('PNG')).toBe('imagen');
    expect(categoriaDeArchivo('mp3')).toBe('audio');
    expect(categoriaDeArchivo('mkv')).toBe('video');
    expect(categoriaDeArchivo('zip')).toBe('comprimido');
    expect(categoriaDeArchivo('ts')).toBe('codigo');
    expect(categoriaDeArchivo('txt')).toBe('texto');
    expect(categoriaDeArchivo('exe')).toBe('ejecutable');
    expect(categoriaDeArchivo('sqlite')).toBe('basedatos');
  });

  it('un CSV es texto y un SQL es código', () => {
    expect(categoriaDeArchivo('csv')).toBe('texto');
    expect(categoriaDeArchivo('sql')).toBe('codigo');
  });

  it('sin extensión conocida usa el tipo MIME y, si no hay nada, «otro»', () => {
    expect(categoriaDeArchivo('', 'image/webp')).toBe('imagen');
    expect(categoriaDeArchivo(null, 'application/pdf')).toBe('pdf');
    expect(categoriaDeArchivo('xyz', 'text/plain')).toBe('texto');
    expect(categoriaDeArchivo('xyz', 'application/x-7z-compressed')).toBe('comprimido');
    expect(categoriaDeArchivo('xyz', null)).toBe('otro');
    expect(categoriaDeArchivo(undefined)).toBe('otro');
  });

  it('una carpeta es siempre «carpeta»', () => {
    expect(categoriaDeArchivo('zip', null, true)).toBe('carpeta');
  });

  it('las categorías no se repiten', () => {
    expect(new Set(CATEGORIAS_ARCHIVO).size).toBe(CATEGORIAS_ARCHIVO.length);
  });

  it('solo se hace miniatura de imágenes normales y no enormes', () => {
    expect(puedeMiniatura('png', 1000)).toBe(true);
    expect(puedeMiniatura('JPG', MAX_BYTES_MINIATURA)).toBe(true);
    expect(puedeMiniatura('jpg', MAX_BYTES_MINIATURA + 1)).toBe(false);
    expect(puedeMiniatura('svg', 1000)).toBe(false);
    expect(puedeMiniatura('pdf', 1000)).toBe(false);
    expect(puedeMiniatura('png', 0)).toBe(false);
    expect(puedeMiniatura('png', null)).toBe(false);
  });

  it('la etiqueta corta es la extensión en mayúsculas, de 4 letras como mucho', () => {
    expect(etiquetaCorta('.xlsx')).toBe('XLSX');
    expect(etiquetaCorta('markdown')).toBe('MARK');
    expect(etiquetaCorta('')).toBe('');
  });
});

describe('colores de tipo y extensión (G1b)', () => {
  it('cada categoría tiene un color con texto blanco a 4,5:1', async () => {
    const { COLOR_CATEGORIA, CATEGORIAS_ARCHIVO: cats } =
      await import('../src/renderer/utilidades/tipoArchivo');
    const { contraste } = await import('../src/renderer/tema');
    for (const c of cats)
      expect(contraste('#ffffff', COLOR_CATEGORIA[c]), c).toBeGreaterThanOrEqual(4.5);
  });

  it('extensionDe saca la extensión en minúsculas y no confunde archivos ocultos', async () => {
    const { extensionDe } = await import('../src/renderer/utilidades/tipoArchivo');
    expect(extensionDe('Informe.FINAL.PDF')).toBe('pdf');
    expect(extensionDe('.gitignore')).toBe('');
    expect(extensionDe('sin')).toBe('');
    expect(extensionDe('termina.')).toBe('');
  });
});
