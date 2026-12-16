/**
 * Worker del diagrama (F5): calcula las posiciones de las tablas fuera del hilo de la interfaz.
 * Mismo patrón que `herramientas.worker.ts` (la CSP ya permite `worker-src 'self'`).
 */
import { calcularPosiciones, type AristaSimple, type NodoMedido } from './diagramaCalculo';

interface Peticion {
  id: number;
  nodos: NodoMedido[];
  aristas: AristaSimple[];
}

self.onmessage = (e: MessageEvent<Peticion>) => {
  const { id, nodos, aristas } = e.data;
  try {
    self.postMessage({ id, posiciones: calcularPosiciones(nodos, aristas) });
  } catch (error) {
    self.postMessage({ id, error: (error as Error).message });
  }
};
