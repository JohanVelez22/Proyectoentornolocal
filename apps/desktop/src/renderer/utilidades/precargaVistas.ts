/**
 * Precarga de las pantallas con carga diferida (Q12). Cada pantalla es un trozo aparte que se
 * descarga y evalúa al visitarla por primera vez; eso se notaba como un salto de 200–500 ms. Se
 * adelanta de dos formas: al pasar el ratón o enfocar su entrada en la barra lateral y, poco a
 * poco, en los ratos libres tras el arranque. No cambia lo que se ve: solo cuándo se carga.
 */
import type { RouteLocationRaw, Router } from 'vue-router';

type Cargador = () => Promise<unknown>;

/** Un registro de ruta con carga diferida guarda una función; uno normal, el componente. */
function cargadoresDe(router: Pick<Router, 'resolve'>, nombre: string): Cargador[] {
  let destino;
  try {
    destino = router.resolve({ name: nombre } as RouteLocationRaw);
  } catch {
    return []; // Ruta que necesita parámetros o que no existe: nada que precargar.
  }
  const res: Cargador[] = [];
  for (const registro of destino.matched) {
    const c = registro.components?.default as unknown;
    if (typeof c === 'function' && !('__vccOpts' in c) && !('displayName' in c))
      res.push(c as Cargador);
  }
  return res;
}

const pedidos = new WeakSet<Cargador>();

/** Pide ya el trozo de la pantalla `nombre`. Una pantalla ya pedida no se vuelve a pedir. */
export function precargarVista(router: Pick<Router, 'resolve'>, nombre: string): void {
  for (const cargar of cargadoresDe(router, nombre)) {
    if (pedidos.has(cargar)) continue;
    pedidos.add(cargar);
    // Si falla (disco ocupado…) se podrá volver a intentar; la navegación real avisará del error.
    void cargar().catch(() => pedidos.delete(cargar));
  }
}

export type ProgramadorReposo = (tarea: () => void) => () => void;

/** Rato libre del navegador, o un temporizador corto donde no existe `requestIdleCallback`. */
export const programarReposo: ProgramadorReposo = (tarea) => {
  const g = globalThis as {
    requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof g.requestIdleCallback === 'function') {
    const id = g.requestIdleCallback(tarea, { timeout: 2000 });
    return () => g.cancelIdleCallback?.(id);
  }
  const id = setTimeout(tarea, 50);
  return () => clearTimeout(id);
};

/**
 * Precarga las pantallas de `nombres`, de una en una y en ratos libres (así ninguna tarea larga se
 * cuela entre dos pulsaciones). Devuelve cómo detenerlo.
 */
export function precargarEnReposo(
  router: Pick<Router, 'resolve'>,
  nombres: readonly string[],
  programar: ProgramadorReposo = programarReposo,
): () => void {
  let i = 0;
  let cancelar: (() => void) | null = null;
  let detenido = false;
  const siguiente = (): void => {
    if (detenido || i >= nombres.length) return;
    precargarVista(router, nombres[i++]!);
    cancelar = programar(siguiente);
  };
  cancelar = programar(siguiente);
  return () => {
    detenido = true;
    cancelar?.();
  };
}
