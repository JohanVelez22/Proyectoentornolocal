import type { CambioAgente } from '../../shared/api';

/** Una línea de la comparación: su número antes y después, y el tramo que de verdad cambió. */
export interface LineaCambio {
  clase: 'igual' | 'quita' | 'pone';
  antes: number | null;
  despues: number | null;
  texto: string;
  /** Principio y fin de lo distinto dentro de la línea (solo si se parece a la otra). */
  marca?: [number, number];
}
export type TramoCambio =
  | { tipo: 'igual'; id: string; lineas: LineaCambio[]; plegadas: number; corte: number }
  | {
      tipo: 'bloque';
      id: string;
      n: number;
      estado: 'pendiente' | 'aceptado' | 'rechazado';
      lineas: LineaCambio[];
      plegadas: number;
      corte: number;
    };

/** Líneas iguales que se dejan a la vista a cada lado de un cambio. */
const CONTEXTO = 3;
/** Un archivo nuevo de miles de líneas no se dibuja entero de golpe. */
const MAX_BLOQUE = 400;

const lineas = (t: string): string[] => {
  if (t === '') return [];
  const l = t.split('\n');
  if (l[l.length - 1] === '') l.pop();
  return l;
};

/** Lo distinto entre dos líneas parecidas: sin el principio y el final que comparten. */
export function tramoDistinto(a: string, b: string): [[number, number], [number, number]] | null {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let f = 0;
  while (f < a.length - i && f < b.length - i && a[a.length - 1 - f] === b[b.length - 1 - f]) f++;
  const comun = a.slice(0, i).trim().length + (f ? a.slice(-f).trim().length : 0);
  if (comun < Math.max(a.trim().length, b.trim().length) * 0.3) return null;
  return [
    [i, a.length - f],
    [i, b.length - f],
  ];
}

export function tramosDe(c: Pick<CambioAgente, 'partes'>): TramoCambio[] {
  let antes = 1;
  let despues = 1;
  return c.partes.map((p, i): TramoCambio => {
    const id = String(i);
    if (p.tipo === 'igual') {
      const ls = lineas(p.texto).map((texto): LineaCambio => ({
        clase: 'igual',
        antes: antes++,
        despues: despues++,
        texto,
      }));
      const arriba = i === 0 ? 0 : CONTEXTO;
      const abajo = i === c.partes.length - 1 ? 0 : CONTEXTO;
      const plegadas = ls.length - arriba - abajo;
      // Esconder dos líneas tras un botón que ocupa una no ahorra nada.
      return {
        tipo: 'igual',
        id,
        lineas: ls,
        plegadas: plegadas > 3 ? plegadas : 0,
        corte: arriba,
      };
    }
    const quita = lineas(p.quita);
    const pone = lineas(p.pone);
    const marcas = quita.map((q, k) =>
      quita.length === pone.length ? tramoDistinto(q, pone[k]!) : null,
    );
    const ls: LineaCambio[] = [
      ...quita.map((texto, k): LineaCambio => ({
        clase: 'quita',
        antes: antes++,
        despues: null,
        texto,
        ...(marcas[k] ? { marca: marcas[k]![0] } : {}),
      })),
      ...pone.map((texto, k): LineaCambio => ({
        clase: 'pone',
        antes: null,
        despues: despues++,
        texto,
        ...(marcas[k] ? { marca: marcas[k]![1] } : {}),
      })),
    ];
    return {
      tipo: 'bloque',
      id,
      n: p.n,
      estado: p.estado ?? 'pendiente',
      lineas: ls,
      plegadas: Math.max(0, ls.length - MAX_BLOQUE),
      corte: MAX_BLOQUE,
    };
  });
}
