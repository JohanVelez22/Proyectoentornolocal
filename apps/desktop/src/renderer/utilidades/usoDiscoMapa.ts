/**
 * Geometría de los gráficos de «Uso del disco» (G1b), al estilo de WizTree: mapa de bloques
 * (treemap «squarified», Bruls, Huizing y van Wijk) y gráfico circular por anillos (sunburst).
 * Son funciones puras sobre el árbol que ya entrega el análisis (nombres y tamaños; nada de
 * contenido), sin DOM ni librerías: así se prueban con números y no dependen de una versión.
 */

/** Lo mínimo que se necesita de un nodo del análisis. */
export interface NodoGeo {
  id: number;
  nombre: string;
  tipo: 'carpeta' | 'archivo' | 'otros';
  tamano: number;
  hijos?: NodoGeo[];
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Bloque<T extends NodoGeo = NodoGeo> extends Rect {
  nodo: T;
  /** 0 = hijos directos del nodo mostrado; 1 = los hijos de esos, dentro de su bloque. */
  nivel: number;
  /** Id del hijo directo del que cuelga (para colorear un grupo entero igual). */
  grupo: number;
}

/** Peor relación de aspecto de una fila de áreas si se pegara a un lado de longitud `lado`. */
function peor(areas: number[], lado: number): number {
  const s = areas.reduce((a, b) => a + b, 0);
  const max = Math.max(...areas);
  const min = Math.min(...areas);
  return Math.max((lado * lado * max) / (s * s), (s * s) / (lado * lado * min));
}

/**
 * Reparte `rect` entre los valores (ya ordenados de mayor a menor) con el algoritmo squarified.
 * Devuelve un rectángulo por valor, en el mismo orden; un valor 0 o negativo recibe un rectángulo
 * vacío. La suma de áreas es la del rectángulo (salvo error de redondeo).
 */
export function cuadricula(valores: number[], rect: Rect): Rect[] {
  const salida: Rect[] = valores.map(() => ({ x: rect.x, y: rect.y, w: 0, h: 0 }));
  const total = valores.reduce((a, v) => a + (v > 0 ? v : 0), 0);
  if (total <= 0 || rect.w <= 0 || rect.h <= 0) return salida;
  const escala = (rect.w * rect.h) / total;
  const items = valores
    .map((v, i) => ({ i, area: v > 0 ? v * escala : 0 }))
    .filter((x) => x.area > 0);
  let libre = { ...rect };
  let k = 0;
  while (k < items.length) {
    const lado = Math.min(libre.w, libre.h);
    let fin = k + 1;
    let fila = [items[k]!.area];
    while (fin < items.length) {
      const siguiente = [...fila, items[fin]!.area];
      if (peor(siguiente, lado) <= peor(fila, lado)) {
        fila = siguiente;
        fin++;
      } else break;
    }
    const suma = fila.reduce((a, b) => a + b, 0);
    const horizontal = libre.w >= libre.h; // la fila ocupa una columna a la izquierda
    if (horizontal) {
      const ancho = suma / libre.h;
      let y = libre.y;
      for (let j = k; j < fin; j++) {
        const alto = items[j]!.area / ancho;
        salida[items[j]!.i] = { x: libre.x, y, w: ancho, h: alto };
        y += alto;
      }
      libre = { x: libre.x + ancho, y: libre.y, w: libre.w - ancho, h: libre.h };
    } else {
      const alto = suma / libre.w;
      let x = libre.x;
      for (let j = k; j < fin; j++) {
        const ancho = items[j]!.area / alto;
        salida[items[j]!.i] = { x, y: libre.y, w: ancho, h: alto };
        x += ancho;
      }
      libre = { x: libre.x, y: libre.y + alto, w: libre.w, h: libre.h - alto };
    }
    k = fin;
  }
  return salida;
}

/** Máximo de bloques que se dibujan (el resto ya viene resumido en «otros» por el análisis). */
export const MAX_BLOQUES = 400;

/**
 * Mapa de bloques de un nodo: sus hijos directos y, dentro de cada carpeta, los hijos de esta
 * (dos niveles, para ver el contenido sin entrar). Un bloque de nivel 1 se reparte dentro del de
 * nivel 0 con un margen `borde` (unidades del rectángulo). Los bloques de tamaño 0 se omiten.
 */
export function mapaDeBloques<T extends NodoGeo>(
  nodo: T,
  rect: Rect,
  opciones: { borde?: number; minLado?: number } = {},
): Bloque<T>[] {
  const borde = opciones.borde ?? 3;
  const minLado = opciones.minLado ?? 14;
  const salida: Bloque<T>[] = [];
  const hijos = ((nodo.hijos ?? []) as T[]).filter((h) => h.tamano > 0);
  hijos.sort((a, b) => b.tamano - a.tamano);
  const rects = cuadricula(
    hijos.map((h) => h.tamano),
    rect,
  );
  hijos.forEach((h, i) => {
    const r = rects[i]!;
    if (r.w <= 0 || r.h <= 0 || salida.length >= MAX_BLOQUES) return;
    const hijosDeH = ((h.hijos ?? []) as T[]).filter((x) => x.tamano > 0);
    const dentro: Rect = {
      x: r.x + borde,
      y: r.y + borde,
      w: r.w - borde * 2,
      h: r.h - borde * 2,
    };
    const subdividir =
      h.tipo === 'carpeta' && hijosDeH.length > 0 && dentro.w >= minLado && dentro.h >= minLado;
    salida.push({ ...r, nodo: h, nivel: 0, grupo: h.id });
    if (!subdividir) return;
    hijosDeH.sort((a, b) => b.tamano - a.tamano);
    const sub = cuadricula(
      hijosDeH.map((x) => x.tamano * (h.tamano > 0 ? 1 : 0)),
      dentro,
    );
    hijosDeH.forEach((x, j) => {
      const q = sub[j]!;
      if (q.w <= 0 || q.h <= 0 || salida.length >= MAX_BLOQUES) return;
      salida.push({ ...q, nodo: x, nivel: 1, grupo: h.id });
    });
  });
  return salida;
}

/** Un arco del gráfico circular: ángulos en radianes desde las 12 en punto, en sentido horario. */
export interface Arco<T extends NodoGeo = NodoGeo> {
  nodo: T;
  /** 1 = anillo interior (hijos directos). */
  anillo: number;
  a0: number;
  a1: number;
  /** Id del hijo directo del que cuelga. */
  grupo: number;
}

/** Ángulo mínimo (rad) para dibujar un arco: menos de eso no se ve y solo ensucia. */
export const ANGULO_MINIMO = 0.012;

/** Anillos del gráfico circular de un nodo: hasta `anillos` niveles de profundidad. */
export function anillosDe<T extends NodoGeo>(nodo: T, anillos = 3): Arco<T>[] {
  const salida: Arco<T>[] = [];
  const total = nodo.tamano;
  if (total <= 0) return salida;
  const recorrer = (n: T, a0: number, a1: number, anillo: number, grupo: number | null): void => {
    const hijos = ((n.hijos ?? []) as T[]).filter((h) => h.tamano > 0);
    hijos.sort((a, b) => b.tamano - a.tamano);
    const suma = hijos.reduce((s, h) => s + h.tamano, 0);
    if (suma <= 0) return;
    // Los hijos reparten el arco del padre según su parte de lo que contiene el padre.
    const util = a1 - a0;
    let desde = a0;
    for (const h of hijos) {
      const hasta = desde + (util * h.tamano) / Math.max(n.tamano, suma);
      if (hasta - desde >= ANGULO_MINIMO) {
        const g = grupo ?? h.id;
        salida.push({ nodo: h, anillo, a0: desde, a1: hasta, grupo: g });
        if (anillo < anillos) recorrer(h, desde, hasta, anillo + 1, g);
      }
      desde = hasta;
    }
  };
  recorrer(nodo, 0, Math.PI * 2, 1, null);
  return salida;
}

/** Trazado SVG de un sector anular centrado en (cx, cy), entre los radios r0 y r1. */
export function trazoArco(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  a0: number,
  a1: number,
): string {
  // Un círculo completo no se puede dibujar con un solo arco: se parte en dos mitades.
  if (a1 - a0 >= Math.PI * 2 - 1e-6) {
    const m = a0 + Math.PI;
    return `${trazoArco(cx, cy, r0, r1, a0, m)} ${trazoArco(cx, cy, r0, r1, m, a1)}`;
  }
  const p = (r: number, a: number): string =>
    `${redondear(cx + r * Math.sin(a))} ${redondear(cy - r * Math.cos(a))}`;
  const grande = a1 - a0 > Math.PI ? 1 : 0;
  const exterior = `M ${p(r1, a0)} A ${redondear(r1)} ${redondear(r1)} 0 ${grande} 1 ${p(r1, a1)}`;
  if (r0 <= 0) return `${exterior} L ${redondear(cx)} ${redondear(cy)} Z`;
  return `${exterior} L ${p(r0, a1)} A ${redondear(r0)} ${redondear(r0)} 0 ${grande} 0 ${p(r0, a0)} Z`;
}

const redondear = (n: number): number => Math.round(n * 100) / 100;

/** Paleta de los grupos (carpetas) en los gráficos; todas llevan texto blanco con 4,5:1 o más. */
export const PALETA_GRUPOS = [
  '#2b579a',
  '#1d6f42',
  '#b7472a',
  '#7c3aed',
  '#0e7490',
  '#be185d',
  '#a16207',
  '#0f766e',
  '#4f46e5',
  '#9a3412',
] as const;

/** Color del grupo `i` (vuelve a empezar al acabarse la paleta). */
export const colorDeGrupo = (i: number): string =>
  PALETA_GRUPOS[Math.abs(i) % PALETA_GRUPOS.length]!;

/** Color gris de «otros» (lo que el análisis resumió): contraste de 4,5:1 con texto blanco. */
export const COLOR_OTROS = '#5b6472';

/** Porcentaje de `parte` sobre `total` (0 si no hay total). */
export const porcentaje = (parte: number, total: number): number =>
  total > 0 ? (parte / total) * 100 : 0;
