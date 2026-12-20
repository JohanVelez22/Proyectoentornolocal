import { diffLines } from 'diff';

/**
 * Un cambio de archivo partido en bloques que se aceptan o se rechazan por separado. El texto que
 * queda en el disco es siempre «las partes iguales, más lo nuevo de cada bloque aceptado y lo viejo
 * de los demás»: por eso deshacer un bloque es simplemente dejar de aceptarlo.
 */
export interface ParteIgual {
  tipo: 'igual';
  texto: string;
}
export interface ParteBloque {
  tipo: 'bloque';
  n: number;
  quita: string;
  pone: string;
}
export type ParteCambio = ParteIgual | ParteBloque;

export function partesDe(antes: string, despues: string): ParteCambio[] {
  const r: ParteCambio[] = [];
  let n = 0;
  // Sin tope, dos archivos grandes y muy distintos pueden tardar minutos: entonces es un solo bloque.
  const d = diffLines(antes, despues, { maxEditLength: 8000 });
  if (!d) return [{ tipo: 'bloque', n: 0, quita: antes, pone: despues }];
  for (const p of d) {
    if (!p.added && !p.removed) {
      r.push({ tipo: 'igual', texto: p.value });
      continue;
    }
    let b = r[r.length - 1];
    if (b?.tipo !== 'bloque') {
      b = { tipo: 'bloque', n: n++, quita: '', pone: '' };
      r.push(b);
    }
    if (p.removed) b.quita += p.value;
    else b.pone += p.value;
  }
  return r;
}

export function componer(partes: readonly ParteCambio[], aceptados: ReadonlySet<number>): string {
  return partes
    .map((p) => (p.tipo === 'igual' ? p.texto : aceptados.has(p.n) ? p.pone : p.quita))
    .join('');
}

export const bloquesDe = (partes: readonly ParteCambio[]): number[] =>
  partes.flatMap((p) => (p.tipo === 'bloque' ? [p.n] : []));

const lineas = (t: string): number =>
  t === '' ? 0 : t.split('\n').length - (t.endsWith('\n') ? 1 : 0);
export const contar = (partes: readonly ParteCambio[]): { mas: number; menos: number } =>
  partes.reduce(
    (s, p) =>
      p.tipo === 'igual' ? s : { mas: s.mas + lineas(p.pone), menos: s.menos + lineas(p.quita) },
    { mas: 0, menos: 0 },
  );
