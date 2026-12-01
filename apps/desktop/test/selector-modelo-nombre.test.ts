import { describe, expect, it } from 'vitest';
import { usoDelModelo, type EstadoModelos } from '../src/renderer/utilidades/selectorModelo';

// G2i: «Usando: Ollama · llama3.2:3b» lleva el nombre exacto, con etiqueta, igual que «Respondió …».
const estado: EstadoModelos = {
  local: { disponible: true, modelo: 'llama3.2:3b' },
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'llama3.2:3b', embedding: false },
    { motor: 'ollama', puerto: 11434, modelo: 'qwen2.5:7b', embedding: false },
  ],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
} as unknown as EstadoModelos;

describe('nombre exacto del modelo en «Usando»', () => {
  it('automático: el modelo del estado, con su etiqueta', () => {
    expect(usoDelModelo({ tipo: 'auto' }, estado).usando).toEqual({
      nombre: 'Ollama',
      modelo: 'llama3.2:3b',
      local: true,
    });
  });
  it('uno elegido: tal cual está instalado', () => {
    expect(
      usoDelModelo({ tipo: 'local', motor: 'ollama', modelo: 'qwen2.5:7b' }, estado).usando?.modelo,
    ).toBe('qwen2.5:7b');
  });
});
