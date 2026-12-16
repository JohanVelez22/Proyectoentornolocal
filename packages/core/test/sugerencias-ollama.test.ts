import { describe, expect, it } from 'vitest';
import { capacidadesDe } from '../src/equipo/etiquetasModelo';
import { GIB } from '../src/equipo/modelosIa';
import { NOMBRE_MODELO_OLLAMA } from '../src/ia/ollama';
import {
  memoriaRecomendadaBytes,
  sugerenciaDe,
  SUGERENCIAS_OLLAMA,
  sugerenciasPublicas,
} from '../src/ia/sugerenciasOllama';

/** Sugerencias de Modelos locales (ronda IA): datos de ollama.com/library, sin red. */
describe('sugerencias de modelos de Ollama', () => {
  it('nombres válidos para ollama pull, sin repetir, con tamaño y al menos una capacidad', () => {
    const nombres = SUGERENCIAS_OLLAMA.map((s) => s.nombre);
    expect(new Set(nombres).size).toBe(nombres.length);
    expect(nombres.length).toBeGreaterThanOrEqual(16);
    for (const s of SUGERENCIAS_OLLAMA) {
      expect(NOMBRE_MODELO_OLLAMA.test(s.nombre), s.nombre).toBe(true);
      expect(s.bytes, s.nombre).toBeGreaterThan(100e6);
      expect(s.capacidades.length, s.nombre).toBeGreaterThan(0);
      // Lo que anuncia la sugerencia también lo sabe la tabla de familias (salvo «código»,
      // que la biblioteca no etiqueta en todos).
      const familia = capacidadesDe(s.nombre);
      for (const c of s.capacidades.filter((x) => x !== 'codigo')) {
        expect(familia, `${s.nombre}: ${c}`).toContain(c);
      }
    }
    // Hay de todo: visión, herramientas, razonamiento, código y embeddings.
    const todas = new Set(SUGERENCIAS_OLLAMA.flatMap((s) => s.capacidades));
    for (const c of ['vision', 'herramientas', 'razonamiento', 'codigo', 'embeddings'] as const) {
      expect(todas.has(c), c).toBe(true);
    }
  });

  it('la memoria recomendada usa la fórmula de «¿Qué cabe en su equipo?» y redondea al GiB', () => {
    expect(memoriaRecomendadaBytes(2e9)).toBe(3 * GIB);
    expect(memoriaRecomendadaBytes(14e9)).toBe(15 * GIB);
    expect(memoriaRecomendadaBytes(274e6)).toBe(1 * GIB);
    for (const s of sugerenciasPublicas()) {
      expect(s.memoriaBytes).toBeGreaterThanOrEqual(s.bytes);
      expect(s.memoriaBytes % GIB).toBe(0);
    }
  });

  it('«nombre» y «nombre:latest» son la misma sugerencia; lo de fuera de la lista no lo es', () => {
    expect(sugerenciaDe('llama3.2:latest')?.nombre).toBe('llama3.2');
    expect(sugerenciaDe('LLAMA3.2')?.nombre).toBe('llama3.2');
    expect(sugerenciaDe('modelo-inventado:7b')).toBeNull();
  });
});
