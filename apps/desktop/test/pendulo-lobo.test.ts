import { describe, expect, it } from 'vitest';
import {
  anguloReposo,
  fraccionAgarre,
  pasoPendulo,
  PENDULO,
  reposado,
  type EstadoPendulo,
} from '../src/renderer/utilidades/arrastreLobo';

// G1c: física pura del arrastre de Lobo (péndulo amortiguado colgado del punto de agarre).
const DT = 1 / 60;

function simular(
  inicio: EstadoPendulo,
  objetivo: number,
  segundos: number,
  suelto: boolean,
  ax = 0,
): EstadoPendulo[] {
  const r: EstadoPendulo[] = [inicio];
  for (let t = 0; t < segundos; t += DT) {
    r.push(pasoPendulo(r[r.length - 1]!, objetivo, ax, DT, suelto));
  }
  return r;
}

describe('punto de agarre y ángulo de reposo', () => {
  it('izquierda, centro y derecha', () => {
    expect(fraccionAgarre(0, 56)).toBe(-1);
    expect(fraccionAgarre(28, 56)).toBe(0);
    expect(fraccionAgarre(56, 56)).toBe(1);
    expect(fraccionAgarre(500, 56)).toBe(1);
    expect(fraccionAgarre(Number.NaN, 56)).toBe(0);
  });
  it('agarrado por la izquierda cuelga hacia la derecha (horario), por la derecha al revés', () => {
    expect(anguloReposo(-1)).toBe(PENDULO.colgante);
    expect(anguloReposo(1)).toBe(-PENDULO.colgante);
    expect(anguloReposo(0)).toBe(0);
    expect(anguloReposo(-0.5)).toBeGreaterThan(0);
    expect(anguloReposo(0.5)).toBeLessThan(0);
  });
});

describe('inercia y amortiguación', () => {
  it('si el punto acelera a la derecha, el cuerpo se queda atrás (ángulo negativo)', () => {
    const f = simular({ angulo: 0, velocidad: 0 }, 0, 0.3, false, 2500);
    expect(f[f.length - 1]!.angulo).toBeLessThan(-2);
    const g = simular({ angulo: 0, velocidad: 0 }, 0, 0.3, false, -2500);
    expect(g[g.length - 1]!.angulo).toBeGreaterThan(2);
  });

  it('colgado del borde izquierdo converge cerca de su ángulo de reposo', () => {
    const objetivo = anguloReposo(-1);
    const f = simular({ angulo: 0, velocidad: 0 }, objetivo, 6, false);
    expect(Math.abs(f[f.length - 1]!.angulo - objetivo)).toBeLessThan(0.1);
  });

  it('al soltar se balancea un par de veces y converge a 0 (recto)', () => {
    const f = simular({ angulo: 14, velocidad: 0 }, 0, 8, true);
    // Vaivenes visibles: cambios de signo entre muestras con más de 0,3 grados.
    let cruces = 0;
    let signo = 0;
    for (const e of f) {
      if (Math.abs(e.angulo) < 0.3) continue;
      const nuevo = Math.sign(e.angulo);
      if (signo !== 0 && nuevo !== signo) cruces++;
      signo = nuevo;
    }
    expect(cruces).toBeGreaterThanOrEqual(2);
    expect(cruces).toBeLessThanOrEqual(8);
    const fin = f[f.length - 1]!;
    expect(reposado(fin)).toBe(true);
    // La amplitud solo decrece: el máximo de cada vaivén es menor que el anterior.
    const picos = f.map((e) => Math.abs(e.angulo));
    expect(Math.max(...picos.slice(Math.floor(picos.length / 2)))).toBeLessThan(
      Math.max(...picos) / 4,
    );
  });

  it('es estable con pasos largos y nunca pasa del ángulo máximo', () => {
    let e: EstadoPendulo = { angulo: 0, velocidad: 0 };
    for (let i = 0; i < 600; i++) {
      e = pasoPendulo(e, 0, i % 2 ? 1e6 : -1e6, 1, false);
      expect(Math.abs(e.angulo)).toBeLessThanOrEqual(PENDULO.maxAngulo);
      expect(Number.isFinite(e.velocidad)).toBe(true);
    }
  });

  it('valores no numéricos no rompen nada', () => {
    const e = pasoPendulo(
      { angulo: 3, velocidad: 1 },
      Number.NaN as never,
      Number.NaN,
      Number.NaN,
      true,
    );
    expect(Number.isFinite(e.angulo)).toBe(true);
  });
});
