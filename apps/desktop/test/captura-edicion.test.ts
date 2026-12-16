import { describe, expect, it } from 'vitest';
import {
  acierta,
  anotacionEn,
  asaEn,
  asasDe,
  cajaGeometrica,
  conEstilo,
  mover,
  posicionAsaMover,
  redimensionar,
} from '../src/renderer/captura/edicionAnotaciones';
import {
  FACTOR_MARCADOR,
  MAX_PUNTOS_TRAZO,
  dibujarAnotacion,
  flecha,
  linea,
  ocultar,
  pixelado,
  recuadro,
  resaltar,
  simplificar,
  texto,
  trazarSuave,
  trazoLibre,
  type Anotacion,
  type Contexto2D,
} from '../src/renderer/captura/herramientasDibujo';

const P = (x: number, y: number) => ({ x, y });

function ctxFalso(): { ctx: Contexto2D; llamadas: string[]; alfa: number[] } {
  const llamadas: string[] = [];
  const alfa: number[] = [];
  const ctx = {
    globalAlpha: 1,
    save: () => alfa.push(-1),
    restore: () => undefined,
    beginPath: () => llamadas.push('beginPath'),
    moveTo: (x: number, y: number) => llamadas.push(`M${x},${y}`),
    lineTo: (x: number, y: number) => llamadas.push(`L${x},${y}`),
    quadraticCurveTo: (cx: number, cy: number, x: number, y: number) =>
      llamadas.push(`Q${cx},${cy},${x},${y}`),
    stroke: function (this: { globalAlpha: number }) {
      llamadas.push('stroke');
      alfa.push(this.globalAlpha);
    },
  } as unknown as Contexto2D;
  return { ctx, llamadas, alfa };
}

describe('trazo a mano alzada', () => {
  it('simplificar quita los puntos alineados y conserva el primero y el último', () => {
    const recta = [P(0, 0), P(1, 0.01), P(2, 0), P(3, -0.01), P(10, 0)];
    expect(simplificar(recta, 0.5)).toEqual([P(0, 0), P(10, 0)]);
    const quiebro = [P(0, 0), P(5, 0), P(5, 5)];
    expect(simplificar(quiebro, 0.5)).toEqual(quiebro);
    expect(simplificar([P(1, 1)], 1)).toEqual([P(1, 1)]);
  });

  it('trazoLibre copia los puntos y acota los trazos larguísimos conservando el último', () => {
    const origen = Array.from({ length: MAX_PUNTOS_TRAZO * 2 }, (_, i) => P(i, i % 7));
    const a = trazoLibre('pincel', origen, '#ef4444', 4);
    expect(a.tipo).toBe('pincel');
    if (a.tipo !== 'pincel') return;
    expect(a.puntos).toHaveLength(MAX_PUNTOS_TRAZO);
    expect(a.puntos.at(-1)).toEqual(origen.at(-1));
    expect(a.puntos[0]).not.toBe(origen[0]);
  });

  it('trazarSuave: un toque es un punto, dos puntos una recta y más una curva por los puntos medios', () => {
    let { ctx, llamadas } = ctxFalso();
    trazarSuave(ctx, [P(5, 5)]);
    expect(llamadas.join(' ')).toBe('beginPath M5,5 L5.01,5 stroke');
    ({ ctx, llamadas } = ctxFalso());
    trazarSuave(ctx, [P(0, 0), P(10, 0)]);
    expect(llamadas.join(' ')).toBe('beginPath M0,0 L10,0 stroke');
    ({ ctx, llamadas } = ctxFalso());
    trazarSuave(ctx, [P(0, 0), P(10, 0), P(10, 10), P(20, 10)]);
    expect(llamadas.join(' ')).toBe('beginPath M0,0 Q10,0,10,5 Q10,10,15,10 L20,10 stroke');
  });

  it('el marcador se dibuja translúcido y el pincel opaco, en un solo camino', () => {
    const marcador = ctxFalso();
    dibujarAnotacion(
      marcador.ctx,
      trazoLibre('marcador', [P(0, 0), P(9, 9), P(20, 0)], '#facc15', 16),
    );
    expect(marcador.alfa.at(-1)).toBe(0.4);
    expect(marcador.llamadas.filter((l) => l === 'stroke')).toHaveLength(1);
    const pincel = ctxFalso();
    dibujarAnotacion(pincel.ctx, trazoLibre('pincel', [P(0, 0), P(9, 9), P(20, 0)], '#ef4444', 4));
    expect(pincel.alfa.at(-1)).toBe(1);
  });
});

describe('caja, mover y puntería', () => {
  const rect = recuadro(P(10, 20), P(110, 70), '#ef4444', 4);
  const recta = linea(P(0, 0), P(100, 0), '#ef4444', 4);
  const libre = trazoLibre('pincel', [P(0, 0), P(50, 30), P(100, 0)], '#ef4444', 4);
  const medir = (t: string, tam: number): number => t.length * tam;
  const txt = texto(P(30, 40), 'Hola', '#ef4444', 20);

  it('la caja geométrica de cada tipo', () => {
    expect(cajaGeometrica(rect)).toEqual({ x: 10, y: 20, ancho: 100, alto: 50 });
    expect(cajaGeometrica(recta)).toEqual({ x: 0, y: 0, ancho: 100, alto: 0 });
    expect(cajaGeometrica(libre)).toEqual({ x: 0, y: 0, ancho: 100, alto: 30 });
    expect(cajaGeometrica(txt, medir)).toEqual({ x: 30, y: 40, ancho: 80, alto: 24 });
  });

  it('mover desplaza todo, también la cabeza de la flecha, sin tocar el original', () => {
    const f = flecha(P(0, 0), P(100, 0), '#000000', 4);
    const m = mover(f, 5, 7);
    if (m.tipo !== 'flecha' || f.tipo !== 'flecha') throw new Error('tipo');
    expect(m.desde).toEqual(P(5, 7));
    expect(m.hasta).toEqual(P(105, 7));
    expect(m.cabeza[0]).toEqual(P(f.cabeza[0].x + 5, f.cabeza[0].y + 7));
    expect(f.desde).toEqual(P(0, 0));
    expect(mover(txt, -10, 3)).toMatchObject({ pos: P(20, 43) });
    expect(mover(libre, 1, 1)).toMatchObject({ puntos: [P(1, 1), P(51, 31), P(101, 1)] });
    expect(mover(ocultar(P(0, 0), P(4, 4)), 2, 2)).toMatchObject({ rect: { x: 2, y: 2 } });
  });

  it('acierta: el recuadro por el borde, las zonas por dentro, los trazos cerca de la línea', () => {
    expect(acierta(rect, P(10, 40), 2)).toBe(true); // borde izquierdo
    expect(acierta(rect, P(60, 45), 2)).toBe(false); // hueco del recuadro
    expect(acierta(resaltar(P(0, 0), P(50, 50)), P(25, 25), 2)).toBe(true);
    expect(acierta(pixelado(P(0, 0), P(50, 50)), P(80, 80), 2)).toBe(false);
    expect(acierta(recta, P(50, 5), 2)).toBe(false);
    expect(acierta(recta, P(50, 3), 2)).toBe(true); // tol 2 + medio grosor 2
    expect(acierta(libre, P(25, 15), 2)).toBe(true);
    expect(acierta(libre, P(25, 40), 2)).toBe(false);
    expect(acierta(txt, P(60, 50), 0, medir)).toBe(true);
    expect(acierta(txt, P(200, 50), 0, medir)).toBe(false);
  });

  it('anotacionEn devuelve la de más arriba (la última) o -1', () => {
    const lista: Anotacion[] = [resaltar(P(0, 0), P(100, 100)), ocultar(P(40, 40), P(60, 60))];
    expect(anotacionEn(lista, P(50, 50), 1)).toBe(1);
    expect(anotacionEn(lista, P(10, 10), 1)).toBe(0);
    expect(anotacionEn(lista, P(500, 500), 1)).toBe(-1);
  });

  it('el asa de arrastre sube sobre la caja y, si no cabe arriba, baja', () => {
    expect(posicionAsaMover({ x: 50, y: 100, ancho: 10, alto: 10 }, 2)).toEqual(P(50, 60));
    expect(posicionAsaMover({ x: 50, y: 10, ancho: 10, alto: 10 }, 2)).toEqual(P(50, 60));
  });
});

describe('asas y cambio de tamaño', () => {
  it('un rectángulo tiene 8 asas; arrastrar una mueve solo su lado y se puede dar la vuelta', () => {
    const r = ocultar(P(10, 10), P(60, 40));
    expect(asasDe(r)).toHaveLength(8);
    expect(asaEn(r, P(60, 40), 3)).toBe('se');
    expect(asaEn(r, P(35, 10), 3)).toBe('n');
    expect(asaEn(r, P(300, 300), 3)).toBeNull();
    expect(redimensionar(r, 'se', P(100, 80))).toMatchObject({
      rect: { x: 10, y: 10, ancho: 90, alto: 70 },
    });
    expect(redimensionar(r, 'e', P(80, 999))).toMatchObject({
      rect: { x: 10, y: 10, ancho: 70, alto: 30 },
    });
    // Pasar el asa al otro lado del opuesto da la vuelta al rectángulo.
    expect(redimensionar(r, 'w', P(100, 0))).toMatchObject({ rect: { x: 60, ancho: 40 } });
  });

  it('una línea o flecha tiene dos asas en los extremos y la flecha rehace su cabeza', () => {
    const f = flecha(P(0, 0), P(100, 0), '#ef4444', 4);
    expect(asasDe(f).map((a) => a.asa)).toEqual(['inicio', 'fin']);
    const g = redimensionar(f, 'fin', P(0, 100));
    if (g.tipo !== 'flecha' || f.tipo !== 'flecha') throw new Error('tipo');
    expect(g.hasta).toEqual(P(0, 100));
    expect(g.desde).toEqual(P(0, 0));
    expect(g.cabeza).not.toEqual(f.cabeza);
    expect(redimensionar(linea(P(0, 0), P(5, 5), '#000000', 2), 'inicio', P(9, 9))).toMatchObject({
      desde: P(9, 9),
      hasta: P(5, 5),
    });
  });

  it('un trazo a mano alzada se escala dentro de su caja', () => {
    const libre = trazoLibre('pincel', [P(0, 0), P(10, 10), P(20, 0)], '#ef4444', 4);
    const g = redimensionar(libre, 'se', P(40, 20));
    if (g.tipo !== 'pincel') throw new Error('tipo');
    expect(g.puntos).toEqual([P(0, 0), P(20, 20), P(40, 0)]);
  });

  it('el texto tiene una asa y cambia de tamaño de fuente con el ancho, con tope', () => {
    const medir = (t: string, tam: number): number => t.length * tam;
    const t = texto(P(0, 0), 'abcd', '#ef4444', 10); // ancho 40
    expect(asasDe(t, medir)).toEqual([{ asa: 'se', punto: P(40, 12) }]);
    expect(redimensionar(t, 'se', P(80, 0), medir)).toMatchObject({ tam: 20 });
    expect(redimensionar(t, 'se', P(1, 0), medir)).toMatchObject({ tam: 8 });
    expect(redimensionar(t, 'se', P(99999, 0), medir)).toMatchObject({ tam: 400 });
  });
});

describe('conEstilo', () => {
  it('cambia el color de lo que lo tiene y el grosor de lo que lo tiene', () => {
    expect(
      conEstilo(linea(P(0, 0), P(5, 5), '#000000', 2), { color: '#ef4444', grosor: 8 }),
    ).toMatchObject({
      color: '#ef4444',
      grosor: 8,
    });
    expect(
      conEstilo(texto(P(0, 0), 'x', '#000000', 10), { color: '#ef4444', grosor: 8 }),
    ).toMatchObject({
      color: '#ef4444',
      tam: 10,
    });
    const o = ocultar(P(0, 0), P(5, 5));
    expect(conEstilo(o, { color: '#ef4444', grosor: 8 })).toEqual(o);
  });

  it('el marcador mantiene su proporción con el pincel', () => {
    const m = trazoLibre('marcador', [P(0, 0), P(5, 5)], '#facc15', 16);
    expect(conEstilo(m, { grosor: 4 })).toMatchObject({ grosor: 4 * FACTOR_MARCADOR });
  });

  it('la flecha rehace su cabeza con el grosor nuevo', () => {
    const f = flecha(P(0, 0), P(100, 0), '#ef4444', 2);
    const g = conEstilo(f, { grosor: 8 });
    if (g.tipo !== 'flecha' || f.tipo !== 'flecha') throw new Error('tipo');
    expect(g.grosor).toBe(8);
    expect(Math.hypot(g.cabeza[0].x - 100, g.cabeza[0].y)).toBeGreaterThan(
      Math.hypot(f.cabeza[0].x - 100, f.cabeza[0].y),
    );
  });
});
