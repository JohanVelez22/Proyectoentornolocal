declare module 'js-yaml' {
  /** Interpreta YAML (esquema seguro por omisión en js-yaml 4). */
  export function load(texto: string): unknown;
}
