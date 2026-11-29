import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  conRetardo,
  filtrarModelos,
  MODELOS_OLLAMA_CONOCIDOS,
} from '../src/renderer/utilidades/modelosOllama';
import { formatearDuracion } from '../src/renderer/utilidades/progresoIa';

afterEach(() => vi.useRealTimers());

describe('búsqueda de modelos de Ollama mientras se escribe (G0)', () => {
  it('sin texto no hay lista; con una letra ya sugiere', () => {
    expect(filtrarModelos('')).toEqual([]);
    expect(filtrarModelos('   ')).toEqual([]);
    expect(filtrarModelos('q').length).toBeGreaterThan(0);
  });

  it('lo que empieza por el texto va antes que lo que solo lo contiene', () => {
    const r = filtrarModelos('coder', { max: 20 });
    expect(r).toContain('qwen2.5-coder');
    expect(r).toContain('qwen3-coder');
    const l = filtrarModelos('llama', { max: 20 });
    expect(l[0]!.startsWith('llama')).toBe(true);
    expect(l).toContain('codellama');
    expect(l.indexOf('codellama')).toBeGreaterThan(l.indexOf('llama3.3'));
  });

  it('ignora mayúsculas, omite lo instalado (latest incluido) y respeta el máximo', () => {
    const r = filtrarModelos('LLAMA3', { instalados: ['llama3.2:latest'], max: 3 });
    expect(r).toHaveLength(3);
    expect(r).not.toContain('llama3.2');
  });

  it('un nombre que no está en la lista no da sugerencias pero no se bloquea', () => {
    expect(filtrarModelos('mi-modelo-propio')).toEqual([]);
  });

  it('la lista conocida no tiene repetidos ni nombres inválidos', () => {
    expect(new Set(MODELOS_OLLAMA_CONOCIDOS).size).toBe(MODELOS_OLLAMA_CONOCIDOS.length);
    for (const m of MODELOS_OLLAMA_CONOCIDOS) expect(m).toMatch(/^[a-z0-9][a-z0-9._:/-]{0,127}$/i);
  });

  it('el retardo junta las teclas: solo corre la última, sin pedir nada en cada una', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const f = conRetardo(fn, 150);
    f('l');
    f('ll');
    f('llam');
    vi.advanceTimersByTime(149);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('llam');
  });
});

describe('duración del progreso', () => {
  it('formatea segundos, minutos y horas', () => {
    expect(formatearDuracion(45)).toBe('45 s');
    expect(formatearDuracion(200)).toBe('3 min 20 s');
    expect(formatearDuracion(3900)).toBe('1 h 5 min');
    expect(formatearDuracion(-3)).toBe('0 s');
  });
});
