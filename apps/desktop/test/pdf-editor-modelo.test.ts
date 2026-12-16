import { describe, expect, it } from 'vitest';
import {
  aBase,
  aGirado,
  cajaDeTrazo,
  cajaEntre,
  deltaABase,
  extremosLinea,
  moverDentro,
  pasoTeclado,
  redimensionar,
  sumarGiro,
  tamanoGirado,
  transformacionCss,
} from '../src/renderer/utilidades/pdfEditor/geometria';
import {
  aplicar,
  cerrarGrupo,
  deshacer,
  MAX_HISTORIAL,
  nuevoHistorial,
  puedeDeshacer,
  puedeRehacer,
  rehacer,
} from '../src/renderer/utilidades/pdfEditor/historial';
import {
  borrarPaginas,
  girarPaginas,
  insertarPaginas,
  interpretarPartes,
  interpretarRango,
  moverPaginas,
  paginasDeFuente,
} from '../src/renderer/utilidades/pdfEditor/paginas';
import type { EstadoDoc, Giro } from '../src/renderer/utilidades/pdfEditor/tipos';

describe('geometría del editor de PDF', () => {
  const GIROS: Giro[] = [0, 90, 180, 270];
  it('aBase y aGirado son inversas para cada giro', () => {
    for (const g of GIROS) {
      for (const [x, y] of [
        [0, 0],
        [30, 70],
        [200, 300],
      ] as const) {
        const d = aGirado(g, 200, 300, x, y);
        const b = aBase(g, 200, 300, d.x, d.y);
        expect(b.x).toBeCloseTo(x);
        expect(b.y).toBeCloseTo(y);
      }
    }
  });

  it('la esquina superior izquierda de la página girada cae donde toca en el plano base', () => {
    // Girada 90° a la derecha, lo de arriba a la izquierda era la esquina inferior izquierda.
    expect(aBase(90, 200, 300, 0, 0)).toEqual({ x: 0, y: 300 });
    expect(aBase(180, 200, 300, 0, 0)).toEqual({ x: 200, y: 300 });
    expect(aBase(270, 200, 300, 0, 0)).toEqual({ x: 200, y: 0 });
  });

  it('el desplazamiento se gira igual que el punto', () => {
    for (const g of GIROS) {
      const o = aBase(g, 200, 300, 10, 20);
      const p = aBase(g, 200, 300, 15, 27);
      const d = deltaABase(g, 5, 7);
      expect(p.x - o.x).toBeCloseTo(d.x);
      expect(p.y - o.y).toBeCloseTo(d.y);
    }
  });

  it('el transform CSS lleva el plano base a donde dice aGirado', () => {
    // Se comprueba con la matriz: punto base (bx, by) → página girada.
    const aplicarCss = (g: Giro, bx: number, by: number) => {
      const t = transformacionCss(g, 200, 300);
      if (t === 'none') return { x: bx, y: by };
      const tr = /translate\(([\d.]+)px, ([\d.]+)px\)/.exec(t);
      const grados = Number(/rotate\((\d+)deg\)/.exec(t)?.[1]);
      const rad = (grados * Math.PI) / 180;
      return {
        x: Number(tr?.[1]) + bx * Math.cos(rad) - by * Math.sin(rad),
        y: Number(tr?.[2]) + bx * Math.sin(rad) + by * Math.cos(rad),
      };
    };
    for (const g of GIROS) {
      const esperado = aGirado(g, 200, 300, 40, 90);
      const real = aplicarCss(g, 40, 90);
      expect(real.x).toBeCloseTo(esperado.x);
      expect(real.y).toBeCloseTo(esperado.y);
    }
  });

  it('suma giros con vueltas y negativos', () => {
    expect(sumarGiro(270, 90)).toBe(0);
    expect(sumarGiro(0, -90)).toBe(270);
    expect(sumarGiro(90, 360 * 3 + 90)).toBe(180);
    expect(tamanoGirado(200, 300, 90)).toEqual({ ancho: 300, alto: 200 });
    expect(tamanoGirado(200, 300, 180)).toEqual({ ancho: 200, alto: 300 });
  });

  it('redimensiona con manijas, respeta el mínimo y avisa al cruzar', () => {
    const c = { x: 10, y: 10, ancho: 100, alto: 50 };
    expect(redimensionar(c, 'se', 20, 10)).toMatchObject({ x: 10, y: 10, ancho: 120, alto: 60 });
    expect(redimensionar(c, 'nw', 10, 5)).toMatchObject({ x: 20, y: 15, ancho: 90, alto: 45 });
    expect(redimensionar(c, 'e', -300, 0)).toMatchObject({ voltearX: true, ancho: 200 });
    expect(redimensionar(c, 'e', -99, 0, { minimo: 6 }).ancho).toBe(6);
    // En una esquina con proporción, el alto sigue al ancho.
    const p = redimensionar(c, 'se', 100, 0, { proporcional: true });
    expect(p.ancho / p.alto).toBeCloseTo(2);
  });

  it('no deja una anotación fuera de la página', () => {
    const c = { x: 10, y: 10, ancho: 50, alto: 50 };
    const m = moverDentro(c, 1000, -1000, { ancho: 200, alto: 300 });
    expect(m.x).toBeLessThan(200);
    expect(m.y + m.alto).toBeGreaterThan(0);
  });

  it('extremos de línea, caja entre puntos, trazo y teclas', () => {
    const l = { x: 10, y: 20, ancho: 30, alto: 40, invX: true, invY: false };
    expect(extremosLinea(l)).toEqual({ desde: { x: 40, y: 20 }, hasta: { x: 10, y: 60 } });
    expect(cajaEntre({ x: 5, y: 9 }, { x: 1, y: 3 })).toEqual({ x: 1, y: 3, ancho: 4, alto: 6 });
    const { caja, normalizados } = cajaDeTrazo(
      [
        { x: 10, y: 10 },
        { x: 30, y: 50 },
      ],
      2,
    );
    expect(caja.x).toBe(9);
    expect(normalizados.every((n) => n >= 0 && n <= 1)).toBe(true);
    expect(pasoTeclado('ArrowLeft', false)).toEqual({ x: -1, y: 0 });
    expect(pasoTeclado('ArrowDown', true)).toEqual({ x: 0, y: 10 });
    expect(pasoTeclado('a', false)).toBeNull();
  });
});

describe('historial de deshacer y rehacer', () => {
  it('deshace y rehace, y una edición nueva corta el futuro', () => {
    let h = nuevoHistorial(0);
    h = aplicar(h, 1);
    h = aplicar(h, 2);
    expect(puedeDeshacer(h)).toBe(true);
    h = deshacer(h);
    expect(h.actual).toBe(1);
    expect(puedeRehacer(h)).toBe(true);
    h = rehacer(h);
    expect(h.actual).toBe(2);
    h = deshacer(deshacer(h));
    expect(h.actual).toBe(0);
    expect(puedeDeshacer(h)).toBe(false);
    h = aplicar(h, 9);
    expect(puedeRehacer(h)).toBe(false);
  });

  it('agrupa ediciones con la misma clave en un solo paso', () => {
    let h = nuevoHistorial(0);
    h = aplicar(h, 1, 'mover:a');
    h = aplicar(h, 2, 'mover:a');
    h = aplicar(h, 3, 'mover:a');
    expect(h.pasado).toEqual([0]);
    h = cerrarGrupo(h);
    h = aplicar(h, 4, 'mover:a');
    expect(h.pasado).toEqual([0, 3]);
    expect(deshacer(h).actual).toBe(3);
  });

  it('tiene tope y no apila un estado idéntico', () => {
    let h = nuevoHistorial(0);
    for (let i = 1; i <= MAX_HISTORIAL + 20; i++) h = aplicar(h, i);
    expect(h.pasado).toHaveLength(MAX_HISTORIAL);
    const igual = aplicar(h, h.actual);
    expect(igual).toBe(h);
  });
});

function estado(n = 4): EstadoDoc {
  const paginas = paginasDeFuente(
    0,
    Array.from({ length: n }, () => ({ ancho: 200, alto: 300, nativa: 0 as Giro })),
  );
  return {
    paginas,
    anotaciones: paginas.map((p, i) => ({
      id: `a${i}`,
      pagina: p.id,
      tipo: 'resaltado' as const,
      x: 1,
      y: 1,
      ancho: 10,
      alto: 10,
      color: '#fdb022',
    })),
    campos: {},
  };
}

describe('operaciones de páginas', () => {
  it('gira solo las páginas pedidas', () => {
    const e = estado();
    const g = girarPaginas(e, [e.paginas[1]!.id], 90);
    expect(g.paginas.map((p) => p.giro)).toEqual([0, 90, 0, 0]);
    expect(girarPaginas(g, [e.paginas[1]!.id], -90).paginas[1]!.giro).toBe(0);
    expect(girarPaginas(e, [], 90)).toBe(e);
  });

  it('borra páginas con sus anotaciones y nunca deja el documento vacío', () => {
    const e = estado();
    const b = borrarPaginas(e, [e.paginas[0]!.id, e.paginas[2]!.id]);
    expect(b.paginas).toHaveLength(2);
    expect(b.anotaciones).toHaveLength(2);
    expect(
      borrarPaginas(
        e,
        e.paginas.map((p) => p.id),
      ),
    ).toBe(e);
  });

  it('mueve páginas conservando su orden relativo', () => {
    const e = estado(5);
    const ids = e.paginas.map((p) => p.id);
    const m = moverPaginas(e, [ids[0]!, ids[1]!], 4);
    expect(m.paginas.map((p) => p.id)).toEqual([ids[2], ids[3], ids[0], ids[1], ids[4]]);
    const alFinal = moverPaginas(e, [ids[0]!], 5);
    expect(alFinal.paginas.map((p) => p.id)).toEqual([ids[1], ids[2], ids[3], ids[4], ids[0]]);
    // Soltar donde ya está no cambia nada.
    expect(moverPaginas(e, [ids[2]!], 2)).toBe(e);
  });

  it('inserta páginas de otro PDF en la posición pedida', () => {
    const e = estado(2);
    const nuevas = paginasDeFuente(1, [{ ancho: 100, alto: 100, nativa: 0 }]);
    expect(insertarPaginas(e, nuevas, 1).paginas.map((p) => p.fuente)).toEqual([0, 1, 0]);
    expect(insertarPaginas(e, nuevas, 99).paginas.map((p) => p.fuente)).toEqual([0, 0, 1]);
  });

  it('interpreta rangos y partes', () => {
    expect(interpretarRango('1-3, 5, 8-', 9)).toEqual([0, 1, 2, 4, 7, 8]);
    expect(interpretarRango('2', 3)).toEqual([1]);
    expect(interpretarRango('-3', 5)).toEqual([0, 1, 2]);
    for (const malo of ['', '0', '4-2', '1-99', 'a', '1,,2', '-']) {
      expect(interpretarRango(malo, 5), malo).toBeNull();
    }
    expect(interpretarPartes('1-2; 3-', 5)).toEqual([
      [0, 1],
      [2, 3, 4],
    ]);
    expect(interpretarPartes('1-2; 9', 5)).toBeNull();
  });
});
