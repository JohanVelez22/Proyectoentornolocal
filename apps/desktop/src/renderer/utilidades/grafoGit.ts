/**
 * Disposición del diagrama de ramas de un repositorio real (P5): una fila por commit (el más
 * nuevo arriba) y un carril por línea de desarrollo, como `git log --graph`. Usa la misma idea que
 * el simulador (`gitSim.grafoDe`: carril del primer padre, carril nuevo al ramificar) pero en
 * vertical, que escala a cientos de commits. Función pura: sin IPC ni DOM.
 */

export interface CommitParaGrafo {
  id: string;
  padres: string[];
}

export interface NodoGrafoGit {
  id: string;
  fila: number;
  carril: number;
  fusion: boolean;
}

export interface TramoGrafoGit {
  /** Recorrido del trazo en unidades de fila y carril (se escala al dibujar). */
  puntos: { fila: number; carril: number }[];
  /** Carril del color (el de la rama que se sigue). */
  color: number;
}

export interface DisposicionGrafo {
  nodos: NodoGrafoGit[];
  tramos: TramoGrafoGit[];
  carriles: number;
}

export function disponerGrafo(commits: readonly CommitParaGrafo[]): DisposicionGrafo {
  const carriles: (string | null)[] = [];
  const pos = new Map<string, NodoGrafoGit>();
  const nodos: NodoGrafoGit[] = [];
  const libre = (): number => {
    const i = carriles.indexOf(null);
    if (i >= 0) return i;
    carriles.push(null);
    return carriles.length - 1;
  };
  commits.forEach((c, fila) => {
    let carril = carriles.indexOf(c.id);
    if (carril < 0) carril = libre();
    // Otros hijos que esperaban a este commit en otros carriles: ese carril termina aquí.
    for (let k = 0; k < carriles.length; k++)
      if (k !== carril && carriles[k] === c.id) carriles[k] = null;
    const nodo: NodoGrafoGit = { id: c.id, fila, carril, fusion: c.padres.length > 1 };
    nodos.push(nodo);
    pos.set(c.id, nodo);
    carriles[carril] = c.padres[0] ?? null;
    for (const p of c.padres.slice(1)) {
      if (!carriles.includes(p)) carriles[libre()] = p;
    }
  });

  const total = commits.length;
  const tramos: TramoGrafoGit[] = [];
  for (const c of commits) {
    const n = pos.get(c.id)!;
    c.padres.forEach((pid, i) => {
      const p = pos.get(pid);
      if (!p) {
        // El padre quedó fuera de lo mostrado: un trazo corto hacia abajo.
        tramos.push({
          puntos: [
            { fila: n.fila, carril: n.carril },
            { fila: Math.min(total - 0.5, n.fila + 0.6), carril: n.carril },
          ],
          color: n.carril,
        });
        return;
      }
      if (p.carril === n.carril) {
        tramos.push({
          puntos: [
            { fila: n.fila, carril: n.carril },
            { fila: p.fila, carril: p.carril },
          ],
          color: n.carril,
        });
      } else if (i === 0) {
        // Rama que nace del padre: baja por su carril y se une al padre al final.
        tramos.push({
          puntos: [
            { fila: n.fila, carril: n.carril },
            { fila: p.fila - 1, carril: n.carril },
            { fila: p.fila, carril: p.carril },
          ],
          color: n.carril,
        });
      } else {
        // Fusión: sale enseguida hacia el carril del otro padre y baja por él.
        tramos.push({
          puntos: [
            { fila: n.fila, carril: n.carril },
            { fila: n.fila + 1, carril: p.carril },
            { fila: p.fila, carril: p.carril },
          ],
          color: p.carril,
        });
      }
    });
  }
  return { nodos, tramos, carriles: Math.max(1, carriles.length) };
}

/**
 * Medidas del dibujo (P1, 11-dic). La marca de HEAD es un círculo más grande con un borde grueso
 * (su «halo»): el margen del primer carril se calcula para que quepa entero con holgura, sin que
 * el borde izquierdo del lienzo lo recorte.
 */
export const GEOMETRIA_GRAFO = {
  /** Alto de una fila (px). */
  alto: 30,
  /** Distancia entre carriles (px). */
  dx: 16,
  radio: 5,
  trazo: 2,
  radioCabeza: 6,
  trazoCabeza: 3,
  /** Aire mínimo entre el halo de HEAD y el borde del lienzo. */
  holgura: 4,
} as const;

/** Lo que ocupa la marca de HEAD desde su centro: radio más la mitad del trazo. */
export const HALO_CABEZA = GEOMETRIA_GRAFO.radioCabeza + GEOMETRIA_GRAFO.trazoCabeza / 2;

/** Margen a cada lado de los carriles: el halo de HEAD más la holgura. */
export const MARGEN_GRAFO = Math.ceil(HALO_CABEZA + GEOMETRIA_GRAFO.holgura);
