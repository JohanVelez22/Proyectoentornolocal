import type { PuntoUsoIa } from '@pel/core';

/**
 * Cálculos puros del gráfico de IA › Uso (D2b): series por proveedor, escala «redonda» del eje Y,
 * qué fechas rotular y el apilado de cada barra. Sin DOM: se prueban solos.
 */
export type MetricaUso = 'tokens' | 'coste';

/** Hasta cuántos proveedores llevan color propio; el resto se agrupa en «Otros». */
export const MAX_SERIES_USO = 5;
export const CLAVE_OTROS = '\u0000otros';

export interface SerieUso {
  clave: string;
  /** Nombre a mostrar ('' para «Otros», que lo pone la vista en su idioma). */
  nombre: string;
  /** 1…5 para los colores; 0 = «Otros» (gris). */
  ranura: number;
  total: number;
}

const valorDe = (p: { tokens: number; costeUsd: number }, m: MetricaUso): number =>
  m === 'tokens' ? p.tokens : p.costeUsd;

/**
 * Proveedores del período con su total. Los `MAX_SERIES_USO` mayores llevan color, asignado por
 * orden alfabético (así un proveedor conserva su color aunque cambie su puesto); los demás van a
 * «Otros». Orden de la lista (y del apilado, de abajo arriba): por ranura, «Otros» al final.
 */
export function seriesUso(serie: readonly PuntoUsoIa[], m: MetricaUso): SerieUso[] {
  const totales = new Map<string, number>();
  for (const p of serie) {
    for (const parte of p.porProveedor ?? []) {
      totales.set(parte.proveedor, (totales.get(parte.proveedor) ?? 0) + valorDe(parte, m));
    }
  }
  const conUso = [...totales.entries()].filter(([, v]) => v > 0);
  const mayores = conUso
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, MAX_SERIES_USO)
    .map(([n]) => n)
    .sort((a, b) => a.localeCompare(b));
  const res: SerieUso[] = mayores.map((n, i) => ({
    clave: n,
    nombre: n,
    ranura: i + 1,
    total: totales.get(n)!,
  }));
  const resto = conUso.filter(([n]) => !mayores.includes(n)).reduce((s, [, v]) => s + v, 0);
  if (resto > 0) res.push({ clave: CLAVE_OTROS, nombre: '', ranura: 0, total: resto });
  return res;
}

/** Clave de la serie a la que va un proveedor (el suyo o «Otros»). */
export function claveSerie(proveedor: string, series: readonly SerieUso[]): string {
  return series.some((s) => s.clave === proveedor) ? proveedor : CLAVE_OTROS;
}

/** Valor de cada serie en un día (mismo orden que `series`). */
export function valoresDia(p: PuntoUsoIa, series: readonly SerieUso[], m: MetricaUso): number[] {
  const porClave = new Map<string, number>();
  for (const parte of p.porProveedor ?? []) {
    const k = claveSerie(parte.proveedor, series);
    porClave.set(k, (porClave.get(k) ?? 0) + valorDe(parte, m));
  }
  return series.map((s) => porClave.get(s.clave) ?? 0);
}

/**
 * Escala del eje Y con marcas «redondas» (1, 2, 2,5 o 5 × 10ⁿ): de 0 a un tope ≥ `max`, con
 * unas `n` divisiones. Con `max` 0 (o no finito), un eje de 0 a 1.
 */
export function escalaY(max: number, n = 4): { tope: number; marcas: number[] } {
  if (!(max > 0) || !Number.isFinite(max)) return { tope: 1, marcas: [0, 0.25, 0.5, 0.75, 1] };
  const bruto = max / n;
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const paso = [1, 2, 2.5, 5, 10].map((f) => f * potencia).find((p) => p >= bruto)!;
  const tope = Math.ceil(max / paso - 1e-9) * paso;
  const marcas: number[] = [];
  for (let v = 0; v <= tope + paso / 2; v += paso) marcas.push(Number(v.toPrecision(12)));
  return { tope, marcas };
}

/** Índices de los días que llevan fecha en el eje X: todos con 7; cada 5 con 30; cada 15 con 90. */
export function rotulosX(n: number): number[] {
  if (n <= 0) return [];
  const paso = n <= 8 ? 1 : n <= 31 ? 5 : 15;
  const res: number[] = [];
  // Desde el último hacia atrás: hoy siempre lleva fecha.
  for (let i = n - 1; i >= 0; i -= paso) res.unshift(i);
  // Si el primero quedaría pegado al segundo, se quita (no se pisan los textos).
  if (paso > 1 && res[0] !== 0 && res[0]! < paso / 2) res.shift();
  return res;
}

/**
 * Segmentos apilados de una barra (de abajo arriba), con un hueco de `hueco` px entre ellos para
 * que no se lean como una sola mancha. Los segmentos sin valor no se dibujan.
 */
export function apilar(
  valores: readonly number[],
  o: { base: number; alto: number; tope: number; hueco?: number },
): { indice: number; y: number; alto: number; arriba: boolean }[] {
  const hueco = o.hueco ?? 2;
  const res: { indice: number; y: number; alto: number; arriba: boolean }[] = [];
  let y = o.base;
  const visibles = valores.map((v, i) => ({ v, i })).filter((x) => x.v > 0);
  visibles.forEach(({ v, i }, k) => {
    const h = (v / o.tope) * o.alto;
    const recorte = k > 0 ? Math.min(hueco, h / 2) : 0;
    const altoSeg = Math.max(0, h - recorte);
    y -= h;
    res.push({ indice: i, y, alto: altoSeg, arriba: k === visibles.length - 1 });
  });
  return res;
}

/** Trazo de un rectángulo con las dos esquinas de arriba redondeadas (el extremo de la barra). */
export function rectRedondeadoArriba(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): string {
  const rr = Math.max(0, Math.min(r, w / 2, h));
  const n = (v: number): number => Math.round(v * 100) / 100;
  return [
    `M${n(x)} ${n(y + h)}`,
    `V${n(y + rr)}`,
    `Q${n(x)} ${n(y)} ${n(x + rr)} ${n(y)}`,
    `H${n(x + w - rr)}`,
    `Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + rr)}`,
    `V${n(y + h)}`,
    'Z',
  ].join(' ');
}
