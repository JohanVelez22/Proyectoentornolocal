import { describe, expect, it } from 'vitest';
import { etiquetarLmStudio, fichasLmStudio, nombreComoOllama } from '../src/ia/lmStudioModelos';

const responde =
  (cuerpo: unknown, ok = true) =>
  async (): Promise<Response> =>
    new Response(JSON.stringify(cuerpo), { status: ok ? 200 : 404 });

describe('etiquetas de los modelos de LM Studio', () => {
  it('pasa el nombre al estilo de la tabla de familias', () => {
    expect(nombreComoOllama('lmstudio-community/Meta-Llama-3.1-8B-Instruct-GGUF')).toBe(
      'llama3.1-8b-instruct',
    );
    expect(nombreComoOllama('google/gemma-3-12b')).toBe('gemma3-12b');
  });

  it('sin la API propia todo es estimado por el nombre', async () => {
    const fichas = await fichasLmStudio(responde({}, false), 1234);
    expect(fichas.size).toBe(0);
    const r = etiquetarLmStudio({ modelo: 'qwen/qwen3-coder-30b', embedding: false }, undefined);
    expect(r.capacidades).toEqual(['herramientas', 'codigo', 'contextoLargo']);
    expect(r.estimadas).toEqual(r.capacidades);
    expect(r.detalle?.parametros).toBe('30B');
    expect(
      etiquetarLmStudio({ modelo: 'deepseek-r1-distill-qwen-7b', embedding: false }, undefined)
        .capacidades,
    ).toContain('razonamiento');
  });

  it('lo que dice LM Studio queda confirmado y manda sobre el nombre', async () => {
    const fichas = await fichasLmStudio(
      responde({
        data: [
          {
            id: 'qwen2-vl-7b-instruct',
            type: 'vlm',
            arch: 'qwen2_vl',
            quantization: '4bit',
            max_context_length: 32768,
            capabilities: ['tool_use'],
          },
          { id: 'gemma-3-1b', type: 'llm', arch: '<b>x</b>', max_context_length: 4096 },
          null,
          { id: 7 },
        ],
      }),
      1234,
    );
    const v = etiquetarLmStudio(
      { modelo: 'qwen2-vl-7b-instruct', embedding: false },
      fichas.get('qwen2-vl-7b-instruct'),
    );
    expect(v.capacidades).toEqual(['vision', 'herramientas', 'contextoLargo']);
    expect(v.estimadas).toEqual([]);
    expect(v.detalle).toEqual({
      familia: 'qwen2_vl',
      parametros: '7B',
      cuantizacion: '4bit',
      contexto: 32768,
    });
    // «gemma-3» suele tener visión, pero LM Studio dice que este no; y el texto raro no pasa.
    const g = etiquetarLmStudio(
      { modelo: 'gemma-3-1b', embedding: false },
      fichas.get('gemma-3-1b'),
    );
    expect(g.capacidades).toEqual([]);
    expect(g.detalle?.familia).toBeNull();
  });
});
