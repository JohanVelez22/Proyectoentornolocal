/** Hooks y plugins de la IA: tipos y límites, sin nada de Node (los usa también la ventana). */
export const EVENTOS_GANCHO = ['pregunta', 'respuesta', 'cambio'] as const;
/** Antes de enviar una pregunta, al terminar la respuesta y al aceptar un cambio en un proyecto. */
export type EventoGancho = (typeof EVENTOS_GANCHO)[number];
export const PROGRAMAS_GANCHO = ['node', 'php', 'python'] as const;
export type ProgramaGancho = (typeof PROGRAMAS_GANCHO)[number];

export const MAX_GANCHOS = 40;
export const MAX_COMPLEMENTOS = 30;

/** El programa que ejecuta un archivo, por su extensión; null si no es ninguno de los admitidos. */
export function programaDeArchivo(archivo: string): ProgramaGancho | null {
  if (/\.(?:js|mjs|cjs)$/i.test(archivo)) return 'node';
  if (/\.php$/i.test(archivo)) return 'php';
  return /\.py$/i.test(archivo) ? 'python' : null;
}

export interface DatosGancho {
  nombre: string;
  evento: EventoGancho;
  /** Ruta completa del archivo que se ejecuta: su extensión dice con qué programa. */
  archivo: string;
}
export interface EjecucionGancho {
  fecha: string;
  bien: boolean;
  salida: string;
}
export interface Gancho extends DatosGancho {
  id: string;
  programa: ProgramaGancho;
  args: string[];
  /** Nombre del plugin que lo trae, o null si lo creó la persona. */
  complemento: string | null;
  /** `aprobado`: puede correr. `cambio`: su contenido ya no es el aprobado y no corre. */
  permiso: 'pendiente' | 'aprobado' | 'cambio' | 'falta';
  /** Huella de lo que hay ahora: es lo que se aprueba. */
  huella: string;
  ultima: EjecucionGancho | null;
}
export interface Complemento {
  id: string;
  nombre: string;
  version: string;
  descripcion: string;
  autor: string;
  activo: boolean;
  /** Los archivos guardados ya no son los que se instalaron: nada suyo se usa. */
  alterado: boolean;
  habilidades: number;
  ganchos: number;
  mcp: string[];
}
export interface EstadoExtensiones {
  /** Interruptor general de los hooks: apagado de fábrica. */
  encendidos: boolean;
  ganchos: Gancho[];
  complementos: Complemento[];
}
export interface PreviaComplemento {
  huella: string;
  nombre: string;
  version: string;
  descripcion: string;
  autor: string;
  bytes: number;
  archivos: number;
  habilidades: { nombre: string; descripcion: string }[];
  ganchos: { evento: EventoGancho | null; comando: string; sirve: boolean }[];
  mcp: string[];
}
export interface AperturaComplemento {
  /** Si es un catálogo, sus plugins: hay que elegir uno. */
  opciones: { nombre: string; descripcion: string }[];
  previa: PreviaComplemento | null;
}
