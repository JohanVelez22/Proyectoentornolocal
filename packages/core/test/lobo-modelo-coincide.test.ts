import { describe, expect, it } from 'vitest';
import { AsistenteLobo, type DepsLobo } from '../src/lobo/asistente';
import { trocearManual } from '../src/lobo/manual';

// G2i: «Usando: …» (el estado) y la respuesta («Respondió …») nombran el modelo local con el MISMO
// nombre exacto, etiqueta incluida (llama3.2:3b, no llama3.2).
const MANUAL = [
  { id: '05-bases', texto: '# 05 · Bases de datos\n\n## Crear una base\n\nPulse «Nueva base».' },
];

function lobo(modelos: string[]): { lobo: AsistenteLobo; pedidos: string[] } {
  const pedidos: string[] = [];
  const deps: DepsLobo = {
    proveedores: async () => [],
    manual: () => trocearManual(MANUAL),
    estado: async () => ({ version: '1', servicios: [], proyectos: [], basesCantidad: 0 }),
    modelosLocales: async () => modelos,
    puertoOllama: () => 11434,
    detectarLocales: async () => ({
      ollama: 'encendido',
      lmstudio: 'apagado',
      locales: modelos.map((modelo) => ({
        motor: 'ollama',
        puerto: 11434,
        modelo,
        embedding: /embed/.test(modelo),
      })),
    }),
    fetch: async (_u, init) => {
      pedidos.push((JSON.parse(String(init.body)) as { model: string }).model);
      return new Response(JSON.stringify({ message: { content: 'Pulse Nueva base.' } }), {
        status: 200,
      });
    },
  };
  return { lobo: new AsistenteLobo(deps), pedidos };
}
const PET = { pregunta: '¿Cómo creo una base de datos?', proveedorId: null, idioma: 'es' } as const;

describe('Zen-Pas: el modelo del estado es el que responde', () => {
  it.each([
    [['nomic-embed-text:latest', 'qwen2.5:7b', 'llama3.2:3b']],
    [['llama3.2:latest']],
    [['mistral-7b-instruct']],
  ])('automático con %j', async (modelos) => {
    const { lobo: l, pedidos } = lobo(modelos);
    const estado = await l.estado();
    const r = await l.preguntar(PET, null);
    expect(estado.local.modelo).not.toBeNull();
    expect(r.modelo).toBe(estado.local.modelo);
    expect(pedidos).toEqual([estado.local.modelo]);
  });
});
