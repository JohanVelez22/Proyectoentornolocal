/**
 * Resumen del estado de la app que Lobo puede ver (F10): solo lectura, mínimo y saneado. Sin
 * rutas, sin `.env`, sin claves, sin mensajes libres de los servicios y con tope de tamaño. Hacia
 * un proveedor que sale del equipo, además, sin nombres de proyectos ni de bases: solo recuentos.
 */
import { enmascararSecretos } from '../patronesSecretos';
import { sinControles } from './seguridad';

export const MAX_ESTADO = 1500;
const MAX_NOMBRE = 40;
const MAX_PROYECTOS_LOCAL = 15;

export interface EntradaEstado {
  version: string;
  servicios: { nombre: string; estado: string; version: string | null }[];
  proyectos: { nombre: string; tipo: string }[];
  basesCantidad?: number;
  /** Servicios con error y su mensaje (para explicar qué falla); texto libre: se sanea y solo va hacia el equipo local. */
  problemas?: { nombre: string; mensaje: string }[];
}

/**
 * Cambia rutas por `marcador` (nada personal sale del equipo). Reglas:
 *  1. Entre comillas ("…" o '…'): hasta la comilla de cierre, con espacios y todo.
 *  2. Unidad de Windows (`C:\…`, `C:/…`; no `http://`): los tramos pueden llevar espacios (hasta
 *     40 caracteres) solo si les sigue una barra invertida; el último tramo acaba en el primer
 *     espacio, coma, punto y coma o comilla, para no comerse el texto que viene después.
 *  3. UNC (`\\host\…`), `//host/…`, `~/…`, `~\…` y `%NOMBRE%\…`.
 *  4. POSIX (`/a/b`), también tras comillas o paréntesis.
 */
export function sanearRutas(t: string, marcador = ''): string {
  return t
    .replace(
      /(["'])(?:[A-Za-z]:[\\/]|\\\\|\/(?!\/)|~[\\/]|%\w+%[\\/])[^"'\n]+\1/g,
      `$1${marcador}$1`,
    )
    .replace(/(?<!\w)[A-Za-z]:(?:\\|\/(?!\/))(?:[^\\\n"'<>|;,]{1,40}\\)*[^\s\\"'<>|;,]*/g, marcador)
    .replace(/\\\\[^\s,;]+/g, marcador)
    .replace(/(^|[\s"'(])~[\\/][^\s"')]*/g, `$1${marcador}`)
    .replace(/%[A-Za-z_]\w*%[\\/][^\s"')]*/g, marcador)
    .replace(/(^|[\s"'(])\/\/[\w.-]+\/[^\s"')]*/g, `$1${marcador}`)
    .replace(/(^|[\s"'(])\/(?:[\w.-]+\/)+[\w.-]*/g, `$1${marcador}`);
}

/** Una línea corta de texto plano: sin rutas, sin secretos, sin saltos ni marcas de delimitador. */
function limpiar(t: string): string {
  const sinRutas = sanearRutas(t);
  const uno = sinControles(enmascararSecretos(sinRutas))
    .replace(/[<>[\]{}`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return uno.length > MAX_NOMBRE ? `${uno.slice(0, MAX_NOMBRE)}…` : uno;
}

export function resumenEstado(e: EntradaEstado, destino: 'local' | 'nube'): string {
  const lineas: string[] = [`WolfCore Dev ${limpiar(e.version)}`];
  const encendidos = e.servicios.filter((s) => s.estado === 'encendido').length;
  lineas.push(`Servicios: ${encendidos} encendidos de ${e.servicios.length}.`);
  for (const s of e.servicios.slice(0, 30)) {
    const v = s.version ? ` ${limpiar(s.version)}` : '';
    lineas.push(`- ${limpiar(s.nombre)}${v}: ${limpiar(s.estado)}`);
  }
  lineas.push(`Proyectos: ${e.proyectos.length}.`);
  const porTipo = new Map<string, number>();
  for (const p of e.proyectos) {
    const tipo = limpiar(p.tipo) || 'otro';
    porTipo.set(tipo, (porTipo.get(tipo) ?? 0) + 1);
  }
  if (porTipo.size > 0) {
    lineas.push(`Tipos de proyecto: ${[...porTipo].map(([t, n]) => `${t} (${n})`).join(', ')}`);
  }
  if (destino === 'local') {
    for (const p of e.proyectos.slice(0, MAX_PROYECTOS_LOCAL)) {
      const nombre = limpiar(p.nombre);
      if (nombre) lineas.push(`- Proyecto: ${nombre}`);
    }
  }
  if (e.basesCantidad !== undefined) lineas.push(`Bases de datos: ${e.basesCantidad}.`);
  for (const p of (e.problemas ?? []).slice(0, 5)) {
    const nombre = limpiar(p.nombre);
    if (!nombre) continue;
    // Hacia la nube, nunca el mensaje libre (puede nombrar dominios o proyectos): solo el servicio.
    const mensaje = destino === 'local' ? limpiar(p.mensaje) : '';
    lineas.push(`- Problema en ${nombre}${mensaje ? `: ${mensaje}` : ''}`);
  }
  let texto = '';
  for (const l of lineas) {
    if (texto.length + l.length + 1 > MAX_ESTADO) break;
    texto += `${texto ? '\n' : ''}${l}`;
  }
  return texto;
}
