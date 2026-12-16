import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * P1 (11-dic): en un equipo real el análisis de limpieza fallaba entero con «Maximum call stack
 * size exceeded»: `pendientes.push(...subcarpetas)` con decenas de miles de subcarpetas en %TEMP%
 * pasa cada una como argumento y agota la pila. Crear 100 000 carpetas en una prueba es lento;
 * se comprueba que el recorrido no esparce listas sin tope en una llamada.
 */
const FUENTE = readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/sistema/limpiezaDisco.ts'),
  'utf8',
);

describe('limpieza de disco: recorrido sin agotar la pila', () => {
  it('ninguna lista de entradas se esparce como argumentos (push(...x))', () => {
    expect(FUENTE).not.toMatch(/\.push\(\.\.\./);
  });
});
