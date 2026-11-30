import { describe, expect, it } from 'vitest';
import {
  anillosDe,
  ANGULO_MINIMO,
  colorDeGrupo,
  cuadricula,
  mapaDeBloques,
  MAX_BLOQUES,
  PALETA_GRUPOS,
  porcentaje,
  trazoArco,
  type NodoGeo,
} from '../src/renderer/utilidades/usoDiscoMapa';
import { contraste } from '../src/renderer/tema';

const area = (r: { w: number; h: number }): number => r.w * r.h;
const dentro = (a: { x: number; y: number; w: number; h: number }, b: typeof a): boolean =>
  a.x >= b.x - 1e-6 &&
  a.y >= b.y - 1e-6 &&
  a.x + a.w <= b.x + b.w + 1e-6 &&
  a.y + a.h <= b.y + b.h + 1e-6;

describe('cuadricula (treemap squarified)', () => {
  const R = { x: 0, y: 0, w: 600, h: 400 };

  it('reparte el área en proporción a los valores y llena el rectángulo', () => {
    const v = [60, 30, 10, 5, 5];
    const r = cuadricula(v, R);
    const total = v.reduce((a, b) => a + b, 0);
    r.forEach((q, i) => expect(area(q)).toBeCloseTo((v[i]! / total) * area(R), 3));
    expect(r.reduce((s, q) => s + area(q), 0)).toBeCloseTo(area(R), 3);
    for (const q of r) expect(dentro(q, R)).toBe(true);
  });

  it('los bloques no se solapan', () => {
    const r = cuadricula([50, 40, 30, 20, 10, 8, 6, 4, 2], R);
    for (let i = 0; i < r.length; i++) {
      for (let j = i + 1; j < r.length; j++) {
        const a = r[i]!;
        const b = r[j]!;
        const ancho = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const alto = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        expect(ancho > 1e-6 && alto > 1e-6, `${i} y ${j}`).toBe(false);
      }
    }
  });

  it('los valores cero, negativos o un rectángulo vacío dan bloques vacíos', () => {
    const r = cuadricula([10, 0, -5], R);
    expect(area(r[0]!)).toBeCloseTo(area(R), 3);
    expect(area(r[1]!)).toBe(0);
    expect(area(r[2]!)).toBe(0);
    expect(cuadricula([1, 2], { x: 0, y: 0, w: 0, h: 10 }).every((q) => area(q) === 0)).toBe(true);
    expect(cuadricula([], R)).toEqual([]);
    expect(cuadricula([0, 0], R).every((q) => area(q) === 0)).toBe(true);
  });

  it('un solo valor ocupa todo el rectángulo', () => {
    const q = cuadricula([7], R)[0]!;
    expect(q.x).toBe(0);
    expect(q.w).toBeCloseTo(600, 6);
    expect(q.h).toBeCloseTo(400, 6);
  });

  it('las proporciones se mantienen razonables (nada de tiras finísimas con valores parecidos)', () => {
    const r = cuadricula([10, 10, 10, 10], R);
    for (const q of r) expect(Math.max(q.w / q.h, q.h / q.w)).toBeLessThan(3);
  });

  it('aguanta miles de valores sin perder área', () => {
    const v = Array.from({ length: 5000 }, (_, i) => 5000 - i);
    const r = cuadricula(v, R);
    expect(r.reduce((s, q) => s + area(q), 0)).toBeCloseTo(area(R), 1);
  });
});

const n = (
  id: number,
  nombre: string,
  tamano: number,
  tipo: NodoGeo['tipo'] = 'archivo',
  hijos?: NodoGeo[],
): NodoGeo => ({ id, nombre, tipo, tamano, ...(hijos ? { hijos } : {}) });

const ARBOL = n(1, 'raiz', 100, 'carpeta', [
  n(2, 'videos', 60, 'carpeta', [n(3, 'a.mp4', 40), n(4, 'b.mp4', 20)]),
  n(5, 'docs', 30, 'carpeta', [n(6, 'x.pdf', 30)]),
  n(7, 'suelto.txt', 10),
  n(8, 'vacio', 0, 'carpeta'),
]);

describe('mapaDeBloques', () => {
  const R = { x: 0, y: 0, w: 1000, h: 340 };

  it('un bloque por hijo con tamaño y, dentro de cada carpeta, sus hijos (nivel 1)', () => {
    const b = mapaDeBloques(ARBOL, R);
    expect(b.filter((x) => x.nivel === 0).map((x) => x.nodo.id)).toEqual([2, 5, 7]);
    expect(b.filter((x) => x.nivel === 1).map((x) => x.nodo.id)).toEqual([3, 4, 6]);
    const videos = b.find((x) => x.nodo.id === 2)!;
    for (const h of b.filter((x) => x.grupo === 2 && x.nivel === 1)) {
      expect(dentro(h, videos)).toBe(true);
    }
  });

  it('el área de cada bloque de nivel 0 es proporcional a su tamaño', () => {
    const b = mapaDeBloques(ARBOL, R).filter((x) => x.nivel === 0);
    const total = 100;
    for (const x of b) expect(area(x)).toBeCloseTo((x.nodo.tamano / total) * area(R), 2);
  });

  it('no subdivide un bloque demasiado pequeño y omite los vacíos', () => {
    const b = mapaDeBloques(ARBOL, { x: 0, y: 0, w: 30, h: 20 });
    expect(b.filter((x) => x.nivel === 1)).toHaveLength(0);
    expect(b.some((x) => x.nodo.id === 8)).toBe(false);
  });

  it('un nodo sin hijos no da bloques', () => {
    expect(mapaDeBloques(n(1, 'x', 5), R)).toEqual([]);
  });

  it('nunca dibuja más de MAX_BLOQUES', () => {
    const muchos = n(
      1,
      'r',
      1e6,
      'carpeta',
      Array.from({ length: 2000 }, (_, i) =>
        n(i + 10, `f${i}`, 500 - (i % 400) + 1, 'carpeta', [n(i + 5000, 'h', 1)]),
      ),
    );
    expect(mapaDeBloques(muchos, { x: 0, y: 0, w: 4000, h: 3000 }).length).toBeLessThanOrEqual(
      MAX_BLOQUES,
    );
  });
});

describe('anillosDe (circular)', () => {
  it('el primer anillo reparte la vuelta entera según el tamaño', () => {
    const a = anillosDe(ARBOL, 1).filter((x) => x.anillo === 1);
    expect(a.map((x) => x.nodo.id)).toEqual([2, 5, 7]);
    expect(a[0]!.a0).toBe(0);
    expect(a[0]!.a1 - a[0]!.a0).toBeCloseTo(Math.PI * 2 * 0.6, 6);
    expect(a[2]!.a1).toBeCloseTo(Math.PI * 2, 6);
  });

  it('los hijos de un arco quedan dentro de su ángulo y un anillo más afuera', () => {
    const todos = anillosDe(ARBOL, 3);
    const padre = todos.find((x) => x.nodo.id === 2)!;
    const hijos = todos.filter((x) => x.anillo === 2 && x.grupo === 2);
    expect(hijos.map((x) => x.nodo.id)).toEqual([3, 4]);
    for (const h of hijos) {
      expect(h.a0).toBeGreaterThanOrEqual(padre.a0 - 1e-9);
      expect(h.a1).toBeLessThanOrEqual(padre.a1 + 1e-9);
    }
  });

  it('respeta el número de anillos y omite lo que no se ve', () => {
    expect(anillosDe(ARBOL, 1).every((x) => x.anillo === 1)).toBe(true);
    const fino = n(1, 'r', 1e6, 'carpeta', [n(2, 'grande', 1e6 - 1), n(3, 'diminuto', 1)]);
    const r = anillosDe(fino, 2);
    expect(r.some((x) => x.nodo.id === 3)).toBe(false);
    expect(ANGULO_MINIMO).toBeGreaterThan(0);
  });

  it('un nodo vacío no da arcos', () => {
    expect(anillosDe(n(1, 'v', 0, 'carpeta'), 3)).toEqual([]);
  });
});

describe('trazoArco y utilidades', () => {
  it('un sector anular es un trazo cerrado con dos arcos', () => {
    const d = trazoArco(100, 100, 40, 80, 0, Math.PI / 2);
    expect(d.startsWith('M ')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.match(/ A /g)).toHaveLength(2);
    // Empieza arriba (12 en punto) a radio 80.
    expect(d).toContain('M 100 20');
  });

  it('la vuelta completa se parte en dos mitades (un arco de 360° no se dibuja)', () => {
    const d = trazoArco(0, 0, 10, 20, 0, Math.PI * 2);
    expect(d.match(/M /g)).toHaveLength(2);
  });

  it('un arco de más de media vuelta marca el indicador de arco grande', () => {
    expect(trazoArco(0, 0, 10, 20, 0, Math.PI * 1.5)).toContain(' 0 1 1 ');
    expect(trazoArco(0, 0, 10, 20, 0, Math.PI / 2)).toContain(' 0 0 1 ');
  });

  it('sin radio interior es un sector hasta el centro', () => {
    expect(trazoArco(50, 50, 0, 30, 0, 1)).toContain('L 50 50 Z');
  });

  it('la paleta de grupos da texto blanco con 4,5:1 y se repite al acabarse', () => {
    for (const c of PALETA_GRUPOS) expect(contraste('#ffffff', c), c).toBeGreaterThanOrEqual(4.5);
    expect(colorDeGrupo(PALETA_GRUPOS.length)).toBe(colorDeGrupo(0));
    expect(colorDeGrupo(-1)).toBe(colorDeGrupo(1));
  });

  it('el porcentaje con total 0 es 0', () => {
    expect(porcentaje(5, 0)).toBe(0);
    expect(porcentaje(25, 100)).toBe(25);
  });
});
