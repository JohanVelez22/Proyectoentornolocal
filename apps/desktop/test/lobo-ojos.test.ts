import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LADO_CABEZA,
  OJOS_LOBO,
  crearSeguidorOjos,
  desplazamientoIris,
  type CajaCabeza,
} from '../src/renderer/utilidades/ojosLobo';

const ojo = OJOS_LOBO.i;
// Cabeza de 100 px cuya esquina superior izquierda está en (0, 0).
const caja: CajaCabeza = { left: 0, top: 0, width: 100 };
const centroPx = (o: { cx: number; cy: number }): { x: number; y: number } => ({
  x: (o.cx / LADO_CABEZA) * caja.width,
  y: (o.cy / LADO_CABEZA) * caja.width,
});

describe('desplazamientoIris', () => {
  it('sin ratón (reposo) no hay desplazamiento', () => {
    expect(desplazamientoIris(ojo, null, caja, false)).toEqual({ x: 0, y: 0 });
  });

  it('con movimiento reducido el iris queda quieto aunque haya ratón', () => {
    expect(desplazamientoIris(ojo, { x: 900, y: 900 }, caja, true)).toEqual({ x: 0, y: 0 });
  });

  it('lejos del ojo llega al tope por eje y no lo pasa', () => {
    const c = centroPx(ojo);
    const derecha = desplazamientoIris(ojo, { x: c.x + 5000, y: c.y }, caja, false);
    expect(derecha.x).toBeCloseTo(ojo.mx, 5);
    expect(Math.abs(derecha.y)).toBeLessThan(1e-9);
    const abajo = desplazamientoIris(ojo, { x: c.x, y: c.y + 5000 }, caja, false);
    expect(abajo.y).toBeCloseTo(ojo.my, 5);
    const izquierda = desplazamientoIris(ojo, { x: c.x - 5000, y: c.y }, caja, false);
    expect(izquierda.x).toBeCloseTo(-ojo.mx, 5);
    for (const [dx, dy] of [
      [4000, 4000],
      [-3000, 7000],
      [123, -9999],
    ] as const) {
      const r = desplazamientoIris(ojo, { x: c.x + dx, y: c.y + dy }, caja, false);
      expect(Math.abs(r.x)).toBeLessThanOrEqual(ojo.mx + 1e-9);
      expect(Math.abs(r.y)).toBeLessThanOrEqual(ojo.my + 1e-9);
    }
  });

  it('cerca del ojo el desplazamiento es proporcional y menor que el tope', () => {
    const c = centroPx(ojo);
    const r = desplazamientoIris(ojo, { x: c.x + 10, y: c.y }, caja, false);
    expect(r.x).toBeGreaterThan(0);
    expect(r.x).toBeLessThan(ojo.mx);
  });

  it('el ratón justo sobre el centro del ojo no da NaN', () => {
    const c = centroPx(ojo);
    const r = desplazamientoIris(ojo, c, caja, false);
    expect(Number.isFinite(r.x) && Number.isFinite(r.y)).toBe(true);
  });
});

describe('crearSeguidorOjos', () => {
  let cola: FrameRequestCallback[] = [];
  const aplicado: { x: number; y: number }[][] = [];
  const estados: boolean[] = [];
  let reducido = false;

  const crear = (reposoMs = 3000) =>
    crearSeguidorOjos({
      ojos: [OJOS_LOBO.i, OJOS_LOBO.d],
      medir: () => caja,
      aplicar: (d) => aplicado.push(d.map((p) => ({ ...p }))),
      alMirar: (m) => estados.push(m),
      reducido: () => reducido,
      programar: (cb) => {
        cola.push(cb);
        return cola.length;
      },
      cancelar: () => undefined,
      reposoMs,
    });
  const cuadros = (n: number): void => {
    for (let i = 0; i < n; i++) {
      const c = cola;
      cola = [];
      c.forEach((f) => f(0));
    }
  };

  beforeEach(() => {
    vi.useFakeTimers();
    cola = [];
    aplicado.length = 0;
    estados.length = 0;
    reducido = false;
  });
  afterEach(() => vi.useRealTimers());

  it('varios movimientos en un cuadro programan un solo cuadro (throttle con rAF)', () => {
    const s = crear();
    s.mover(500, 500);
    s.mover(510, 505);
    s.mover(520, 510);
    expect(cola).toHaveLength(1);
    s.destruir();
  });

  it('empieza en reposo y al mover el ratón los iris se desplazan y alMirar(true)', () => {
    const s = crear();
    expect(s.mirando()).toBe(false);
    s.mover(5000, centroPx(OJOS_LOBO.i).y);
    cuadros(60);
    expect(s.mirando()).toBe(true);
    expect(estados).toContain(true);
    const ult = aplicado[aplicado.length - 1]!;
    expect(ult[0]!.x).toBeGreaterThan(OJOS_LOBO.i.mx * 0.9);
    s.destruir();
  });

  it('el suavizado no salta de golpe al objetivo', () => {
    const s = crear();
    s.mover(5000, 5000);
    cuadros(1);
    expect(aplicado[0]![0]!.x).toBeLessThan(OJOS_LOBO.i.mx * 0.5);
    s.destruir();
  });

  it('vuelve al centro cuando el ratón sale de la ventana', () => {
    const s = crear();
    s.mover(5000, 5000);
    cuadros(60);
    s.salir();
    cuadros(80);
    expect(s.mirando()).toBe(false);
    expect(aplicado[aplicado.length - 1]![0]).toEqual({ x: 0, y: 0 });
    s.destruir();
  });

  it('vuelve al centro tras unos segundos sin movimiento', () => {
    const s = crear(3000);
    s.mover(5000, 5000);
    cuadros(60);
    expect(s.mirando()).toBe(true);
    vi.advanceTimersByTime(3100);
    cuadros(80);
    expect(s.mirando()).toBe(false);
    s.destruir();
  });

  it('con movimiento reducido no se mueve nada', () => {
    reducido = true;
    const s = crear();
    s.mover(5000, 5000);
    cuadros(60);
    expect(s.mirando()).toBe(false);
    expect(aplicado.every((f) => f.every((p) => p.x === 0 && p.y === 0))).toBe(true);
    s.destruir();
  });

  it('destruir deja de programar cuadros y de reaccionar', () => {
    const s = crear();
    s.destruir();
    s.mover(5000, 5000);
    expect(cola).toHaveLength(0);
  });
});
