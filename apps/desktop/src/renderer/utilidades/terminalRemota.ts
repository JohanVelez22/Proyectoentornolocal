/**
 * Auxiliares puros de la terminal remota (renderer): colores de xterm según el tema de la app,
 * pila de fuentes, pegados de varias líneas, nombres de archivo y formato de tiempos.
 */
import type { ITheme } from '@xterm/xterm';

/** Colores ANSI y de interfaz para el tema claro y el oscuro (contraste AA sobre su fondo). */
export function temaXterm(oscuro: boolean): ITheme {
  return oscuro
    ? {
        background: '#131626',
        foreground: '#e3e5ea',
        cursor: '#e3e5ea',
        cursorAccent: '#131626',
        selectionBackground: '#3a4a6b',
        black: '#2b2f47',
        red: '#f87171',
        green: '#4ade80',
        yellow: '#facc15',
        blue: '#60a5fa',
        magenta: '#c084fc',
        cyan: '#22d3ee',
        white: '#d4d7de',
        brightBlack: '#7b8190',
        brightRed: '#fca5a5',
        brightGreen: '#86efac',
        brightYellow: '#fde047',
        brightBlue: '#93c5fd',
        brightMagenta: '#d8b4fe',
        brightCyan: '#67e8f9',
        brightWhite: '#ffffff',
      }
    : {
        background: '#f0f2f5',
        foreground: '#1d2129',
        cursor: '#1d2129',
        cursorAccent: '#f0f2f5',
        selectionBackground: '#c7d7fb',
        black: '#1d2129',
        red: '#b91c1c',
        green: '#166534',
        yellow: '#854d0e',
        blue: '#1d4ed8',
        magenta: '#7e22ce',
        cyan: '#0e7490',
        white: '#4f5661',
        brightBlack: '#5b6270',
        brightRed: '#991b1b',
        brightGreen: '#14532d',
        brightYellow: '#713f12',
        brightBlue: '#1e3a8a',
        brightMagenta: '#6b21a8',
        brightCyan: '#155e75',
        brightWhite: '#1d2129',
      };
}

/** Pila de fuentes: la configurada para las terminales (p. ej. una Nerd Font) y las del sistema. */
export function pilaFuente(configurada: string | null | undefined): string {
  const base = "'Cascadia Mono', 'Cascadia Code', Consolas, 'SF Mono', Menlo, monospace";
  const f = configurada?.trim();
  if (!f || f.length > 100 || /["';{}]/.test(f)) return base;
  return `'${f}', ${base}`;
}

/** Líneas de un texto pegado (un salto al final no cuenta como una línea más). */
export function lineasDePegado(texto: string): number {
  const t = texto.replace(/\r\n?/g, '\n').replace(/\n$/, '');
  return t === '' ? 0 : t.split('\n').length;
}

/**
 * Caracteres de control que no deben llegar a la terminal desde un pegado: ESC (que permitiría
 * cerrar el «pegado entre corchetes» con `ESC[201~` y ejecutar lo que siga), los C0 salvo
 * tabulador y saltos de línea, DEL y los C1.
 */
// eslint-disable-next-line no-control-regex -- se buscan justamente los caracteres de control.
const CONTROL_PEGADO = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g;

/** Texto pegado sin caracteres de control (y cuántos se quitaron). */
export function limpiarPegado(texto: string): { texto: string; quitados: number } {
  let quitados = 0;
  const limpio = texto.replace(CONTROL_PEGADO, () => {
    quitados++;
    return '';
  });
  return { texto: limpio, quitados };
}

/** Solo se abren enlaces http y https. */
export function enlaceAbrible(uri: string): boolean {
  try {
    const u = new URL(uri);
    return (u.protocol === 'http:' || u.protocol === 'https:') && !u.username && !u.password;
  } catch {
    return false;
  }
}

/** ¿Hay que confirmar el pegado? Sí si lleva un salto de línea (puede ejecutar órdenes). */
export function pegadoPideConfirmacion(texto: string): boolean {
  return /[\r\n]/.test(texto);
}

/** Nombre sugerido para guardar la grabación: `wolfcore-<destino>-<fecha>.cast`. */
export function nombreCast(destino: string, fecha: Date): string {
  const p = (n: number): string => String(n).padStart(2, '0');
  const sello = `${fecha.getFullYear()}${p(fecha.getMonth() + 1)}${p(fecha.getDate())}-${p(fecha.getHours())}${p(fecha.getMinutes())}`;
  const limpio = destino
    .replace(/[^\w.@-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `wolfcore-${limpio || 'sesion'}-${sello}.cast`;
}

/** `m:ss` o `h:mm:ss`. */
export function formatoTiempo(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

/** Puerto por omisión de cada protocolo. */
export const PUERTO_POR_DEFECTO = { ssh: 22, telnet: 23, rdp: 3389 } as const;

/** Velocidades del reproductor. */
export const VELOCIDADES = [0.5, 1, 1.5, 2, 3, 4] as const;
