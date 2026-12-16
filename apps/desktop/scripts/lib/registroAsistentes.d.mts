export const NOMBRE_ENTRADA: string;
export function comandoClaude(wolf: string): string;
export function entradaClaude(wolf: string): { type: 'stdio'; command: string; args: string[] };
export function fragmentoCodex(wolf: string): string;
export function argumentosDeOrden(orden: string): string[];
export function contenidoWolfCmd(exe: string): string;
export function estadoEnListaClaude(salida: string): {
  estado: 'conectado' | 'fallo' | 'sin-estado' | 'ausente';
  linea: string;
};
export function entradaLeidaPorCodex(json: unknown): { command: string; args: string[] } | null;
