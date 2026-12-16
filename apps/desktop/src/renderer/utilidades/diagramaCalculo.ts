import dagre from '@dagrejs/dagre';

/**
 * Posiciones de las tablas del diagrama (F5). Es la parte que puede tardar, y por eso solo se
 * importa desde el Worker (`diagrama.worker.ts`) y desde las pruebas: la ventana pide el cálculo
 * por `posicionesEnWorker`. `ranker: 'longest-path'`: con el `network-simplex` por omisión, 2000
 * tablas tardan unos 10 s (medido); con este, ~1,5 s, y aquí nunca llegan más del tope de dibujo.
 */
export interface NodoMedido {
  id: string;
  ancho: number;
  alto: number;
}
export interface AristaSimple {
  origen: string;
  destino: string;
}
export type Posiciones = Record<string, { x: number; y: number }>;

export function calcularPosiciones(nodos: NodoMedido[], aristas: AristaSimple[]): Posiciones {
  if (nodos.length === 0) return {};
  const g = new dagre.graphlib.Graph({ multigraph: true });
  g.setGraph({ rankdir: 'LR', nodesep: 36, ranksep: 90, ranker: 'longest-path' });
  g.setDefaultEdgeLabel(() => ({}));
  const ids = new Set<string>();
  for (const n of nodos) {
    g.setNode(n.id, { width: n.ancho, height: n.alto });
    ids.add(n.id);
  }
  aristas.forEach((a, i) => {
    // Sin extremos que falten ni autorreferencias: no cambian el orden de las capas.
    if (a.origen !== a.destino && ids.has(a.origen) && ids.has(a.destino)) {
      g.setEdge(a.origen, a.destino, {}, String(i));
    }
  });
  dagre.layout(g);
  const salida: Posiciones = {};
  for (const n of nodos) {
    const p = g.node(n.id);
    // dagre da el centro; Vue Flow espera la esquina superior izquierda.
    salida[n.id] = { x: p.x - n.ancho / 2, y: p.y - n.alto / 2 };
  }
  return salida;
}
