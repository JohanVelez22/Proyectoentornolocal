import { describe, expect, it } from 'vitest';
import type { EsquemaBase, TablaEsquema } from '../src/shared/api';
import { construirDiagrama } from '../src/renderer/utilidades/diagramaEsquema';
import { calcularPosiciones } from '../src/renderer/utilidades/diagramaCalculo';
import {
  alturaNodo,
  ANCHO_NODO,
  posicionesEnWorker,
} from '../src/renderer/utilidades/diagramaLayout';

const nodo = (id: string, alto = 60): { id: string; ancho: number; alto: number } => ({
  id,
  ancho: ANCHO_NODO,
  alto,
});

describe('calcularPosiciones', () => {
  it('sin nodos devuelve un objeto vacío', () => {
    expect(calcularPosiciones([], [])).toEqual({});
  });

  it('da posiciones finitas y sin solapes para un grafo chico', () => {
    const nodos = ['a', 'b', 'c', 'd'].map((id) => nodo(id));
    const p = calcularPosiciones(nodos, [
      { origen: 'b', destino: 'a' },
      { origen: 'c', destino: 'a' },
      { origen: 'd', destino: 'b' },
    ]);
    for (const n of nodos) {
      expect(Number.isFinite(p[n.id]!.x)).toBe(true);
      expect(Number.isFinite(p[n.id]!.y)).toBe(true);
    }
    for (let i = 0; i < nodos.length; i++) {
      for (let j = i + 1; j < nodos.length; j++) {
        const a = p[nodos[i]!.id]!;
        const b = p[nodos[j]!.id]!;
        const solapa = Math.abs(a.x - b.x) < ANCHO_NODO && Math.abs(a.y - b.y) < nodos[i]!.alto;
        expect(solapa, `${nodos[i]!.id}/${nodos[j]!.id}`).toBe(false);
      }
    }
  });

  it('los ciclos y las autorreferencias no lo rompen', () => {
    const nodos = ['a', 'b', 'c'].map((id) => nodo(id));
    const p = calcularPosiciones(nodos, [
      { origen: 'a', destino: 'b' },
      { origen: 'b', destino: 'c' },
      { origen: 'c', destino: 'a' },
      { origen: 'a', destino: 'a' },
    ]);
    expect(Object.keys(p).sort()).toEqual(['a', 'b', 'c']);
  });

  it('ignora aristas con un extremo que no existe', () => {
    const p = calcularPosiciones([nodo('a')], [{ origen: 'a', destino: 'fantasma' }]);
    expect(Object.keys(p)).toEqual(['a']);
  });
});

describe('alturaNodo', () => {
  it('crece con las columnas y tiene un mínimo', () => {
    expect(alturaNodo(0, 0)).toBeGreaterThan(0);
    expect(alturaNodo(10, 0)).toBeGreaterThan(alturaNodo(2, 0));
    expect(alturaNodo(12, 5)).toBeGreaterThan(alturaNodo(12, 0));
  });
});

function sintetico(n: number): EsquemaBase {
  let semilla = 11;
  const azar = (): number => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const tablas: TablaEsquema[] = [];
  for (let i = 0; i < n; i++) {
    tablas.push({
      esquema: 'x',
      nombre: `t${i}`,
      tipo: 'tabla',
      columnas: Array.from({ length: 3 + (i % 9) }, (_, k) => ({
        nombre: `c${k}`,
        tipo: 'int',
        nulo: false,
        porDefecto: null,
        primaria: k === 0,
      })),
      indices: [],
      clavesEntrantes: [],
      clavesForaneas:
        i === 0
          ? []
          : [
              {
                nombre: `fk${i}`,
                columnas: ['c1'],
                destino: { esquema: 'x', tabla: `t${Math.floor(azar() * i)}` },
                columnasDestino: ['c0'],
                alBorrar: null,
                alActualizar: null,
              },
            ],
    });
  }
  return { motor: 'mysql', base: 'x', tablas, truncado: true };
}

describe('una base de 2000 tablas', () => {
  const d = construirDiagrama(sintetico(2000));

  it('lo que se dibuja (tope) se posiciona en menos de 1500 ms', () => {
    const t0 = performance.now();
    const p = calcularPosiciones(
      d.nodos.map((n) => ({
        id: n.id,
        ancho: ANCHO_NODO,
        alto: alturaNodo(n.columnas.length, n.ocultas),
      })),
      d.aristas.map((a) => ({ origen: a.origen, destino: a.destino })),
    );
    expect(performance.now() - t0).toBeLessThan(1500);
    expect(Object.keys(p)).toHaveLength(d.nodos.length);
  });

  it('el cálculo nunca recibe más nodos que el tope', () => {
    expect(d.nodos.length).toBeLessThanOrEqual(250);
  });
});

describe('posicionesEnWorker', () => {
  it('sin Worker (pruebas) usa la ruta síncrona y devuelve lo mismo', async () => {
    const nodos = [nodo('a'), nodo('b')];
    const aristas = [{ origen: 'b', destino: 'a' }];
    expect(typeof Worker).toBe('undefined');
    expect(await posicionesEnWorker(nodos, aristas)).toEqual(calcularPosiciones(nodos, aristas));
  });

  it('una petición vieja que llega tarde se descarta', async () => {
    const primera = posicionesEnWorker([nodo('a')], []);
    const segunda = posicionesEnWorker([nodo('b')], []);
    await expect(primera).rejects.toThrow(/cancel/i);
    expect(Object.keys(await segunda)).toEqual(['b']);
  });
});

describe('rendimiento medido del layout', () => {
  it('150 tablas se posicionan en menos de 1000 ms', () => {
    const d = construirDiagrama(sintetico(150));
    const t0 = performance.now();
    const p = calcularPosiciones(
      d.nodos.map((n) => ({
        id: n.id,
        ancho: ANCHO_NODO,
        alto: alturaNodo(n.columnas.length, n.ocultas),
      })),
      d.aristas.map((a) => ({ origen: a.origen, destino: a.destino })),
    );
    const ms = performance.now() - t0;
    console.info(`layout 150 tablas: ${ms.toFixed(0)} ms`);
    expect(ms).toBeLessThan(1000);
    expect(Object.keys(p)).toHaveLength(150);
  });
});
