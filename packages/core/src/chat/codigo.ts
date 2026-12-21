/**
 * «Guardar como archivo» de un bloque de código del Chat (Q11). El proceso principal abre el
 * cuadro de «Guardar como» con un nombre sugerido; aquí solo se decide la extensión por el
 * lenguaje del bloque (lista cerrada: lo desconocido es `.txt`) y se valida lo que llega.
 */

/** Tope de lo que se guarda (caracteres): una respuesta del Chat nunca llega a tanto. */
export const MAX_CODIGO_GUARDAR = 1_000_000;
/** Tope del nombre del lenguaje tal como viene en la cerca («```typescript»). */
export const MAX_LENGUAJE_CODIGO = 32;

const EXTENSIONES: Readonly<Record<string, string>> = {
  js: 'js',
  javascript: 'js',
  jsx: 'jsx',
  mjs: 'mjs',
  cjs: 'cjs',
  ts: 'ts',
  typescript: 'ts',
  tsx: 'tsx',
  vue: 'vue',
  svelte: 'svelte',
  py: 'py',
  python: 'py',
  rb: 'rb',
  ruby: 'rb',
  php: 'php',
  blade: 'blade.php',
  java: 'java',
  kt: 'kt',
  kotlin: 'kt',
  swift: 'swift',
  go: 'go',
  golang: 'go',
  rs: 'rs',
  rust: 'rs',
  c: 'c',
  h: 'h',
  cpp: 'cpp',
  'c++': 'cpp',
  cc: 'cpp',
  hpp: 'hpp',
  cs: 'cs',
  csharp: 'cs',
  'c#': 'cs',
  fs: 'fs',
  fsharp: 'fs',
  dart: 'dart',
  lua: 'lua',
  r: 'r',
  scala: 'scala',
  pl: 'pl',
  perl: 'pl',
  sh: 'sh',
  bash: 'sh',
  shell: 'sh',
  zsh: 'sh',
  console: 'sh',
  ps: 'ps1',
  ps1: 'ps1',
  powershell: 'ps1',
  pwsh: 'ps1',
  bat: 'bat',
  batch: 'bat',
  cmd: 'cmd',
  html: 'html',
  htm: 'html',
  xml: 'xml',
  svg: 'svg',
  css: 'css',
  scss: 'scss',
  sass: 'sass',
  less: 'less',
  json: 'json',
  jsonc: 'jsonc',
  json5: 'json5',
  yaml: 'yaml',
  yml: 'yml',
  toml: 'toml',
  ini: 'ini',
  env: 'env',
  dotenv: 'env',
  sql: 'sql',
  mysql: 'sql',
  postgresql: 'sql',
  pgsql: 'sql',
  md: 'md',
  markdown: 'md',
  txt: 'txt',
  text: 'txt',
  plaintext: 'txt',
  csv: 'csv',
  tsv: 'tsv',
  dockerfile: 'Dockerfile',
  docker: 'Dockerfile',
  makefile: 'Makefile',
  make: 'Makefile',
  nginx: 'conf',
  apache: 'conf',
  conf: 'conf',
  graphql: 'graphql',
  gql: 'graphql',
  proto: 'proto',
  diff: 'diff',
  patch: 'patch',
  tex: 'tex',
  latex: 'tex',
  vb: 'vb',
  vbnet: 'vb',
  asm: 'asm',
  nasm: 'asm',
  regex: 'txt',
};

/** ¿Es un lenguaje o una extensión de la lista? */
export function extensionConocida(v: string): boolean {
  return Object.hasOwn(EXTENSIONES, v) || Object.values(EXTENSIONES).includes(v);
}

/** El lenguaje de la cerca en minúsculas, o '' si no es un nombre de lenguaje razonable. */
export function lenguajeCodigo(lenguaje: unknown): string {
  if (typeof lenguaje !== 'string') return '';
  const l = lenguaje.trim().toLowerCase();
  return l.length <= MAX_LENGUAJE_CODIGO && /^[a-z0-9+#._-]*$/.test(l) ? l : '';
}

/**
 * El archivo que se sugiere para un bloque: `codigo.ts`, `script.sh`, `Dockerfile`… La extensión
 * sale de la lista cerrada; lo que no está en ella se guarda como texto.
 */
export function archivoParaCodigo(
  lenguaje: unknown,
  base = 'codigo',
): { nombre: string; extension: string } {
  const ext = EXTENSIONES[lenguajeCodigo(lenguaje)] ?? 'txt';
  // Archivos que van sin extensión por costumbre.
  if (ext === 'Dockerfile' || ext === 'Makefile') return { nombre: ext, extension: '' };
  const limpia = base.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'codigo';
  return { nombre: `${limpia.slice(0, 40)}.${ext}`, extension: ext.split('.').pop()! };
}
