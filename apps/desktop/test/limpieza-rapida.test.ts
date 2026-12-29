import { describe, expect, it } from 'vitest';
import type { ResultadoLimpiezaDisco, ResumenCategoria } from '../src/shared/api';
import {
  analisisVigente,
  explicarSinNada,
  marcasIniciales,
  veredictoLimpieza,
} from '../src/renderer/utilidades/limpiezaRapida';

const cat = (
  c: Partial<ResumenCategoria> & Pick<ResumenCategoria, 'categoria'>,
): ResumenCategoria => ({
  archivos: 0,
  bytes: 0,
  bloqueada: null,
  marcada: true,
  borrado: 'definitivo',
  carpetas: [],
  truncado: false,
  ilegibles: 0,
  ...c,
});

const resultado = (r: Partial<ResultadoLimpiezaDisco>): ResultadoLimpiezaDisco => ({
  liberados: 0,
  enPapelera: 0,
  archivos: 0,
  saltados: 0,
  categorias: [],
  cancelado: false,
  truncado: false,
  registro: 'r.log',
  registroFallido: false,
  sinAnotar: [],
  aislado: false,
  denegado: false,
  ...r,
});

/**
 * Reproduce por qué «limpiar» parecía no hacer nada: con los temporales recientes (la regla pide
 * más de 24 h) la categoría venía marcada con 0 bytes, el botón se activaba, se confirmaba y el
 * resultado decía «Liberado: 0 B» sin explicar nada. Ahora lo vacío ni se marca ni se ofrece.
 */
describe('limpieza rápida (G2a)', () => {
  it('marca solo lo que tiene algo que limpiar y no está bloqueado', () => {
    const m = marcasIniciales([
      cat({ categoria: 'temp', archivos: 0, bytes: 0 }),
      cat({ categoria: 'cache-chrome', archivos: 10, bytes: 5000 }),
      cat({ categoria: 'cache-edge', archivos: 10, bytes: 5000, bloqueada: 'navegador-abierto' }),
      cat({ categoria: 'prefetch', archivos: 4, bytes: 900, marcada: false }),
    ]);
    expect(m).toEqual({ temp: false, 'cache-chrome': true, 'cache-edge': false, prefetch: false });
  });

  it('explica por qué no hay nada que limpiar en lugar de dejar un botón que no hace nada', () => {
    expect(
      explicarSinNada([
        cat({ categoria: 'temp' }),
        cat({ categoria: 'cache-chrome', bloqueada: 'navegador-abierto' }),
      ]),
    ).toEqual({ hayAlgo: false, motivos: ['navegador-abierto', 'recientes'] });
    expect(explicarSinNada([cat({ categoria: 'temp', bytes: 1, archivos: 1 })]).hayAlgo).toBe(true);
    expect(
      explicarSinNada([cat({ categoria: 'temp', bloqueada: 'temp-no-seguro' })]).motivos,
    ).toEqual(['temp-no-seguro']);
  });

  it('veredicto del resultado: liberado, solo papelera, nada por archivos en uso o nada', () => {
    expect(veredictoLimpieza(resultado({ liberados: 5000, archivos: 3 }))).toBe('liberado');
    expect(veredictoLimpieza(resultado({ liberados: 5000, enPapelera: 5000, archivos: 3 }))).toBe(
      'solo-papelera',
    );
    expect(veredictoLimpieza(resultado({ saltados: 12 }))).toBe('todo-en-uso');
    expect(veredictoLimpieza(resultado({}))).toBe('nada');
    expect(veredictoLimpieza(resultado({ cancelado: true, liberados: 10, archivos: 1 }))).toBe(
      'cancelado',
    );
  });

  it('el análisis caduca a los 20 minutos (el núcleo exige 30): se repite antes de limpiar', () => {
    const t0 = 1_000_000;
    expect(analisisVigente(t0, t0 + 19 * 60_000)).toBe(true);
    expect(analisisVigente(t0, t0 + 21 * 60_000)).toBe(false);
    expect(analisisVigente(null, t0)).toBe(false);
  });
});
