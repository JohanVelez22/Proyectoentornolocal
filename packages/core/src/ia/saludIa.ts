/**
 * Salud de los proveedores de IA (G2j). Lo que se sabe de cada uno sale de peticiones que se
 * hacen de todos modos: la lista de modelos de «Probar conexión» (no envía nada tuyo) y los
 * intentos de un combo con su texto fijo de prueba. Nunca se envían datos reales para medir.
 * Solo vive en memoria y en esta sesión: al reiniciar la aplicación vuelve a empezar.
 */

export interface MuestraSalud {
  ok: boolean;
  latenciaMs: number;
  /** Instante de la muestra (el reloj lo pone quien registra: así las pruebas son deterministas). */
  en: number;
}

export type EstadoSalud = 'sin-datos' | 'sano' | 'lento' | 'fallando';

export interface SaludProveedorIa {
  proveedorId: string;
  estado: EstadoSalud;
  /** Media de la latencia de las muestras correctas; null sin ninguna. */
  latenciaMs: number | null;
  muestras: number;
  /** Fallos seguidos hasta ahora. */
  fallosSeguidos: number;
  ultimoOkEn: number | null;
  ultimoFalloEn: number | null;
}

/** Muestras que se recuerdan por proveedor. */
export const MAX_MUESTRAS_SALUD = 10;
/** Por encima de esta media (ms) el proveedor se considera lento. */
export const UMBRAL_LENTO_MS = 4000;
/** Dos fallos seguidos bastan para marcarlo como fallando. */
export const FALLOS_PARA_FALLANDO = 2;

export class SaludIa {
  private readonly muestras = new Map<string, MuestraSalud[]>();

  registrar(proveedorId: string, m: MuestraSalud): void {
    const lista = this.muestras.get(proveedorId) ?? [];
    lista.push({ ok: m.ok, latenciaMs: Math.max(0, Math.round(m.latenciaMs)), en: m.en });
    while (lista.length > MAX_MUESTRAS_SALUD) lista.shift();
    this.muestras.set(proveedorId, lista);
  }

  olvidar(proveedorId: string): void {
    this.muestras.delete(proveedorId);
  }

  estado(proveedorId: string): SaludProveedorIa {
    const lista = this.muestras.get(proveedorId) ?? [];
    const oks = lista.filter((x) => x.ok);
    const latenciaMs = oks.length
      ? Math.round(oks.reduce((s, x) => s + x.latenciaMs, 0) / oks.length)
      : null;
    let fallosSeguidos = 0;
    for (let i = lista.length - 1; i >= 0 && !lista[i]!.ok; i--) fallosSeguidos++;
    const ultimoOk = [...lista].reverse().find((x) => x.ok);
    const ultimoFallo = [...lista].reverse().find((x) => !x.ok);
    let estado: EstadoSalud;
    if (lista.length === 0) estado = 'sin-datos';
    else if (fallosSeguidos >= FALLOS_PARA_FALLANDO) estado = 'fallando';
    else if (latenciaMs !== null && latenciaMs > UMBRAL_LENTO_MS) estado = 'lento';
    else if (oks.length === 0) estado = 'fallando';
    else estado = 'sano';
    return {
      proveedorId,
      estado,
      latenciaMs,
      muestras: lista.length,
      fallosSeguidos,
      ultimoOkEn: ultimoOk?.en ?? null,
      ultimoFalloEn: ultimoFallo?.en ?? null,
    };
  }
}

export type EstrategiaCombo = 'prioridad' | 'rapida' | 'rotacion';

/**
 * Orden en que se prueban los proveedores de la cadena de un combo.
 *
 * - `prioridad`: el de siempre, principal primero y luego los respaldos en su orden.
 * - `rapida`: primero los que tienen latencia medida, del más rápido al más lento; después los que
 *   no se han medido, en su orden. Los que están fallando van los últimos.
 * - `rotacion`: la cadena empieza por un proveedor distinto cada vez (`vuelta` cuenta los usos).
 */
export function ordenarCadena(
  estrategia: EstrategiaCombo,
  cadena: readonly string[],
  salud: (id: string) => SaludProveedorIa,
  vuelta: number,
): string[] {
  if (estrategia === 'rotacion' && cadena.length > 0) {
    const n = ((vuelta % cadena.length) + cadena.length) % cadena.length;
    return [...cadena.slice(n), ...cadena.slice(0, n)];
  }
  if (estrategia === 'rapida') {
    const info = cadena.map((id, orden) => ({ id, orden, s: salud(id) }));
    const grupo = (x: (typeof info)[number]): number =>
      x.s.estado === 'fallando' ? 2 : x.s.latenciaMs === null ? 1 : 0;
    return info
      .sort(
        (a, b) =>
          grupo(a) - grupo(b) ||
          (grupo(a) === 0 ? a.s.latenciaMs! - b.s.latenciaMs! : 0) ||
          a.orden - b.orden,
      )
      .map((x) => x.id);
  }
  return [...cadena];
}
