/**
 * Modelos conocidos de la biblioteca de Ollama (ollama.com/library) para completar el nombre
 * mientras se escribe, sin pedir nada a la red. La lista es una ayuda: cualquier otro nombre
 * válido se puede escribir y descargar igual.
 */
export const MODELOS_OLLAMA_CONOCIDOS: readonly string[] = [
  'llama3.2',
  'llama3.2:1b',
  'llama3.2:3b',
  'llama3.1',
  'llama3.1:8b',
  'llama3.3',
  'llama3',
  'qwen2.5',
  'qwen2.5:7b',
  'qwen2.5-coder',
  'qwen2.5-coder:1.5b',
  'qwen2.5-coder:7b',
  'qwen3',
  'qwen3:8b',
  'qwen3-coder',
  'qwen3:4b',
  'qwen3.5',
  'qwen3.5:4b',
  'qwen3.5:9b',
  'qwen3.5:27b',
  'qwen3.6',
  'qwen3-vl',
  'qwen3-vl:8b',
  'qwen2.5vl',
  'qwen3-embedding',
  'qwen3-embedding:0.6b',
  'deepseek-r1',
  'deepseek-r1:7b',
  'deepseek-r1:8b',
  'deepseek-coder-v2',
  'gemma2',
  'gemma2:9b',
  'gemma3',
  'gemma3:4b',
  'gemma3n',
  'gemma4',
  'gemma4:e2b',
  'gemma4:e4b',
  'gemma4:12b',
  'gemma4:26b',
  'embeddinggemma',
  'codegemma',
  'mistral',
  'mistral-nemo',
  'mixtral',
  'phi3',
  'phi3:mini',
  'phi4',
  'phi4-mini',
  'devstral-small-2',
  'mistral-small3.2',
  'llama3.2-vision',
  'codellama',
  'starcoder2',
  'gpt-oss',
  'gpt-oss:20b',
  'command-r',
  'olmo2',
  'smollm2',
  'tinyllama',
  'llava',
  'dolphin3',
  'yi-coder',
  'nomic-embed-text',
  'mxbai-embed-large',
  'bge-m3',
  'all-minilm',
];

const sinLatest = (n: string): string => n.toLowerCase().replace(/:latest$/, '');

/**
 * Modelos que coinciden con lo escrito: primero los que empiezan por el texto, luego los que lo
 * contienen. Sin texto no hay lista. Se omiten los ya instalados y el nombre exacto ya escrito.
 */
export function filtrarModelos(
  texto: string,
  {
    conocidos = MODELOS_OLLAMA_CONOCIDOS,
    instalados = [],
    max = 8,
  }: { conocidos?: readonly string[]; instalados?: readonly string[]; max?: number } = {},
): string[] {
  const q = texto.trim().toLowerCase();
  if (!q) return [];
  const tengo = new Set(instalados.map(sinLatest));
  const libres = conocidos.filter((m) => !tengo.has(sinLatest(m)) && m.toLowerCase() !== q);
  const empiezan = libres.filter((m) => m.toLowerCase().startsWith(q));
  const contienen = libres.filter(
    (m) => !m.toLowerCase().startsWith(q) && m.toLowerCase().includes(q),
  );
  return [...empiezan, ...contienen].slice(0, max);
}

/** Espera `ms` tras la última llamada antes de ejecutar `fn` (la última gana). */
export function conRetardo<A extends unknown[]>(
  fn: (...a: A) => void,
  ms: number,
): { (...a: A): void; cancelar(): void } {
  let t: ReturnType<typeof setTimeout> | undefined;
  const f = (...a: A): void => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
  f.cancelar = (): void => clearTimeout(t);
  return f;
}
