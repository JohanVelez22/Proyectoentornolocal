import { describe, expect, it } from 'vitest';
import { peticionLobo } from '../src/main/validacion';

// G1c: el modelo local elegido llega con claves cerradas y solo sin proveedor de la nube.
const BASE = { id: 'a1b2c3d4-e5f6', pregunta: 'hola', proveedorId: null, idioma: 'es' };

describe('peticionLobo con modeloLocal', () => {
  it('acepta Ollama o LM Studio con un nombre de modelo válido', () => {
    const r = peticionLobo({
      ...BASE,
      modeloLocal: { motor: 'ollama', modelo: 'llama3.2:latest' },
    });
    expect(r.modeloLocal).toEqual({ motor: 'ollama', modelo: 'llama3.2:latest' });
    expect(
      peticionLobo({ ...BASE, modeloLocal: { motor: 'lmstudio', modelo: 'qwen/q-7b' } })
        .modeloLocal,
    ).toEqual({ motor: 'lmstudio', modelo: 'qwen/q-7b' });
    expect(peticionLobo(BASE).modeloLocal).toBeUndefined();
  });

  it('rechaza motores raros, nombres peligrosos, claves de más y el uso junto a un proveedor', () => {
    for (const modeloLocal of [
      { motor: 'openai', modelo: 'x' },
      { motor: 'ollama', modelo: '../x' },
      { motor: 'ollama', modelo: 'con espacio' },
      { motor: 'ollama', modelo: 'x'.repeat(200) },
      { motor: 'ollama', modelo: 'x', url: 'http://evil.test' },
      { motor: 'ollama' },
      'ollama:x',
      null,
    ]) {
      expect(() => peticionLobo({ ...BASE, modeloLocal })).toThrow();
    }
    expect(() =>
      peticionLobo({
        ...BASE,
        proveedorId: 'nube',
        modeloLocal: { motor: 'ollama', modelo: 'llama3.2' },
      }),
    ).toThrow();
  });
});
