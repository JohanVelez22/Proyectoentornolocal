import { describe, expect, it } from 'vitest';
import type { FormatoUnidad } from '@pel/core';
import {
  estiloDeDisco,
  formatoDeUnidad,
  unidadesConFormato,
} from '../src/renderer/utilidades/formatoDisco';

const F: FormatoUnidad[] = [
  { unidad: 'C:', disco: 0, estiloParticion: 'gpt', sistemaArchivos: 'NTFS', etiqueta: 'Windows' },
  { unidad: 'D:', disco: 0, estiloParticion: 'gpt', sistemaArchivos: 'ReFS', etiqueta: null },
  { unidad: 'E:', disco: null, estiloParticion: 'mbr', sistemaArchivos: 'exFAT', etiqueta: 'USB' },
  { unidad: 'F:', disco: 2, estiloParticion: null, sistemaArchivos: null, etiqueta: null },
];

describe('formato de las unidades en la interfaz', () => {
  it('busca por ruta o letra, sin distinguir mayúsculas', () => {
    expect(formatoDeUnidad(F, 'C:\\')?.sistemaArchivos).toBe('NTFS');
    expect(formatoDeUnidad(F, 'd:')?.sistemaArchivos).toBe('ReFS');
    expect(formatoDeUnidad(F, 'Z:\\')).toBeNull();
    expect(formatoDeUnidad(F, '\\\\servidor\\x')).toBeNull();
  });

  it('estilo del disco por su número, o por sus letras si el número no vino', () => {
    expect(estiloDeDisco(F, { numero: 0, unidades: ['C:', 'D:'] })).toBe('gpt');
    expect(estiloDeDisco(F, { numero: 1, unidades: ['E:'] })).toBe('mbr');
    expect(estiloDeDisco(F, { numero: 2, unidades: ['F:'] })).toBeNull();
    expect(estiloDeDisco([], { numero: 0, unidades: ['C:'] })).toBeNull();
  });

  it('las letras con su sistema de archivos y etiqueta; sin dato, solo la letra', () => {
    expect(unidadesConFormato(F, ['C:', 'D:', 'F:', 'G:'])).toBe(
      'C: (NTFS · Windows) D: (ReFS) F: G:',
    );
    expect(unidadesConFormato([], ['C:', 'D:'])).toBe('C: D:');
  });
});
