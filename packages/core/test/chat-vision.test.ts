import { describe, expect, it } from 'vitest';
import { capacidadesDe, tieneVision } from '../src/equipo/etiquetasModelo';

describe('¿el modelo acepta imágenes? (tabla de capacidades, G3c)', () => {
  it('los modelos locales con visión de la tabla', () => {
    for (const n of [
      'llava',
      'llava:13b',
      'llama3.2-vision:11b',
      'gemma3:4b',
      'qwen2.5vl:7b',
      'minicpm-v',
    ]) {
      expect(tieneVision(n), n).toBe(true);
    }
  });

  it('los de la nube con visión, también con el prefijo de OpenRouter', () => {
    for (const n of [
      'gpt-4o',
      'gpt-4o-mini',
      'gpt-5',
      'openai/gpt-4o',
      'claude-sonnet-4-5',
      'claude-3-5-sonnet-20241022',
      'anthropic/claude-3.5-sonnet',
      'gemini-2.0-flash',
      'google/gemini-1.5-pro',
      'pixtral-large-latest',
    ]) {
      expect(tieneVision(n), n).toBe(true);
    }
  });

  it('un nombre que dice «vision» o «vl» cuenta', () => {
    expect(tieneVision('llama-3.2-90b-vision-preview')).toBe(true);
    expect(tieneVision('qwen2-vl-7b-instruct')).toBe(true);
  });

  it('los que no la tienen o no se conocen, no', () => {
    for (const n of [
      'llama3.2',
      'qwen2.5-coder:7b',
      'mistral',
      'gpt-3.5-turbo',
      'gpt-4',
      'claude-2.1',
      'gemini-embedding-001',
      'nomic-embed-text',
      'un-modelo-raro',
      'devstral',
    ]) {
      expect(tieneVision(n), n).toBe(false);
    }
  });

  it('un modelo de embeddings de Gemini no hereda la visión', () => {
    expect(capacidadesDe('gemini-embedding-001')).toEqual(['embeddings']);
  });
});
