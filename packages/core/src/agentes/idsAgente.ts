/**
 * Ids de los agentes soportados. Archivo aparte (sin imports) para que el esquema de la
 * configuración (`ia/proveedores.ts`) pueda validarlos sin importar todo `agentes.ts`.
 */
export type IdAgente =
  | 'claude-code'
  | 'codex'
  | 'hermes'
  | 'opencode'
  | 'gemini-cli'
  | 'qwen-code'
  | 'copilot-cli'
  | 'antigravity';

export const IDS_AGENTE: readonly IdAgente[] = [
  'claude-code',
  'codex',
  'hermes',
  'opencode',
  'gemini-cli',
  'qwen-code',
  'copilot-cli',
  'antigravity',
];
