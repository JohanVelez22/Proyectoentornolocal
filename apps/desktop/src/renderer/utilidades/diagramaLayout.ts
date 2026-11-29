import type { AristaSimple, NodoMedido, Posiciones } from './diagramaCalculo';

/** Medidas de un nodo de tabla (px): deben coincidir con `NodoTablaDiagrama.vue`. */
export const ANCHO_NODO = 240;
const ALTO_CABECERA = 34;
const ALTO_COLUMNA = 22;
const ALTO_PIE = 22;

export function alturaNodo(columnas: number, ocultas: number): number {
  return ALTO_CABECERA + Math.max(1, columnas) * ALTO_COLUMNA + (ocultas > 0 ? ALTO_PIE : 4);
}

let trabajador: Worker | null = null;
let ultima = 0;
const pendientes = new Map<number, { ok: (p: Posiciones) => void; error: (e: Error) => void }>();

function crearTrabajador(): Worker {
  const w = new Worker(new URL('./diagrama.worker.ts', import.meta.url), { type: 'module' });
  w.onmessage = (e: MessageEvent<{ id: number; posiciones?: Posiciones; error?: string }>) => {
    const espera = pendientes.get(e.data.id);
    if (!espera) return;
    pendientes.delete(e.data.id);
    if (e.data.posiciones) espera.ok(e.data.posiciones);
    else espera.error(new Error(e.data.error ?? 'Falló el cálculo del diagrama'));
  };
  w.onerror = () => {
    for (const espera of pendientes.values())
      espera.error(new Error('Falló el cálculo del diagrama'));
    pendientes.clear();
    w.terminate();
    if (trabajador === w) trabajador = null;
  };
  return w;
}

/**
 * Posiciones de las tablas, calculadas en un Worker. Solo vale la última petición: si llega otra
 * antes de terminar, la anterior se rechaza («cancelada») y su resultado se descarta. Sin `Worker`
 * (pruebas) se calcula aquí mismo, con la misma regla.
 */
export async function posicionesEnWorker(
  nodos: NodoMedido[],
  aristas: AristaSimple[],
): Promise<Posiciones> {
  const mia = ++ultima;
  const cancelada = (): Error => new Error('Cálculo cancelado: hay una petición más nueva');
  if (typeof Worker === 'undefined') {
    const { calcularPosiciones } = await import('./diagramaCalculo');
    if (mia !== ultima) throw cancelada();
    return calcularPosiciones(nodos, aristas);
  }
  trabajador ??= crearTrabajador();
  for (const [id, espera] of pendientes) {
    if (id < mia) {
      pendientes.delete(id);
      espera.error(cancelada());
    }
  }
  const w = trabajador;
  return new Promise<Posiciones>((ok, error) => {
    pendientes.set(mia, { ok, error });
    w.postMessage({ id: mia, nodos, aristas });
  });
}

/** Libera el Worker (al cerrar el diagrama). */
export function liberarTrabajadorDiagrama(): void {
  for (const espera of pendientes.values()) espera.error(new Error('Cálculo cancelado'));
  pendientes.clear();
  trabajador?.terminate();
  trabajador = null;
}
