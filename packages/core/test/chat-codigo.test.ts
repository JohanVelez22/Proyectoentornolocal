import { describe, expect, it } from 'vitest';
import { archivoParaCodigo, lenguajeCodigo } from '../src/chat/codigo';

describe('Guardar un bloque de código del Chat (Q11)', () => {
  it.each([
    ['typescript', 'codigo.ts', 'ts'],
    ['TS', 'codigo.ts', 'ts'],
    ['python', 'codigo.py', 'py'],
    ['bash', 'codigo.sh', 'sh'],
    ['powershell', 'codigo.ps1', 'ps1'],
    ['c++', 'codigo.cpp', 'cpp'],
    ['c#', 'codigo.cs', 'cs'],
    ['blade', 'codigo.blade.php', 'php'],
    ['sql', 'codigo.sql', 'sql'],
    ['', 'codigo.txt', 'txt'],
    ['brainfuck', 'codigo.txt', 'txt'],
  ])('«%s» → %s', (lenguaje, nombre, extension) => {
    expect(archivoParaCodigo(lenguaje)).toEqual({ nombre, extension });
  });

  it('Dockerfile y Makefile van sin extensión', () => {
    expect(archivoParaCodigo('dockerfile')).toEqual({ nombre: 'Dockerfile', extension: '' });
    expect(archivoParaCodigo('make')).toEqual({ nombre: 'Makefile', extension: '' });
  });

  it('un lenguaje raro (rutas, comandos, demasiado largo, no texto) se trata como texto', () => {
    for (const raro of ['../../x', 'js;rm -rf', 'a'.repeat(40), 'ts\n', 3, null, { a: 1 }]) {
      expect(lenguajeCodigo(raro)).toBe(raro === 'ts\n' ? 'ts' : '');
      expect(archivoParaCodigo(raro).nombre).toMatch(/^codigo\.(txt|ts)$/);
    }
  });

  it('el nombre base se limpia (sin rutas ni caracteres raros)', () => {
    expect(archivoParaCodigo('js', '../mi script:*?').nombre).toBe('mi-script.js');
    expect(archivoParaCodigo('js', '///').nombre).toBe('codigo.js');
  });
});
