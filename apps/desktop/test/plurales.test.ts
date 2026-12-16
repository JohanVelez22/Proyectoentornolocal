import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { contar } from '../src/renderer/utilidades/plurales';

/** QA 0.2.2, H-13: Descomprimir decía «2 archivos y 1 carpetas». */
describe('contar (plural por idioma)', () => {
  const es = diccionarios.es.qa022.descomprimir;
  it('español: 1 carpeta, 2 carpetas, 0 archivos', () => {
    expect(contar(es.carpetas, 1, 'es-AR')).toBe('1 carpeta');
    expect(contar(es.carpetas, 2, 'es-AR')).toBe('2 carpetas');
    expect(contar(es.archivos, 0, 'es-AR')).toBe('0 archivos');
  });

  it('ruso: 1 папка, 3 папки, 5 папок', () => {
    const ru = diccionarios.ru.qa022.descomprimir;
    expect(contar(ru.carpetas, 1, 'ru-RU')).toBe('1 папка');
    expect(contar(ru.carpetas, 3, 'ru-RU')).toBe('3 папки');
    expect(contar(ru.carpetas, 5, 'ru-RU')).toBe('5 папок');
  });

  it('Descomprimir usa las formas con plural (ya no «{carpetas} carpetas»)', () => {
    const v = readFileSync(
      path.join(
        __dirname,
        '..',
        'src',
        'renderer',
        'componentes',
        'herramientas',
        'Descomprimir.vue',
      ),
      'utf8',
    );
    expect(v).toContain('carpetasTxt(lista.carpetas)');
    expect(v).not.toContain('rellenar(t.resumen');
  });
});
