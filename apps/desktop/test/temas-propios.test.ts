import { IDS_TEMAS, type TemaPropio } from '@pel/core';
import { afterEach, describe, expect, it } from 'vitest';
import {
  borradorDesde,
  coloresAjustados,
  fondosDeColor,
  fondosDeTexto,
  registrarTemasPropios,
  resolverPropio,
  resolverTema,
  TINTES,
  type ColoresPropios,
} from '../src/renderer/temas';
import { temaDe, variablesDe } from '../src/renderer/tema';
import { contraste, contrasteMinimo, fundir, textoSobre } from '../src/renderer/utilidades/colores';

/**
 * Temas propios (19 dic): elija lo que elija la persona, todo se lee (WCAG AA). Se recorren
 * combinaciones extremas y muchas al azar (con semilla fija: siempre las mismas).
 */
const base = { nombre: 'x', fondo2: null };
const EXTREMOS: ColoresPropios[] = [
  // Todo igual: texto y acento invisibles.
  ...['#000000', '#ffffff', '#808080', '#777777', '#ff0000', '#00ff00', '#0000ff', '#ffff00'].map(
    (c) => ({ ...base, fondo: c, tarjeta: c, acento: c, texto: c }),
  ),
  // Fondo y tarjetas de bases contrarias, y degradado de negro a blanco.
  { ...base, fondo: '#000000', tarjeta: '#ffffff', acento: '#000000', texto: '#000000' },
  { ...base, fondo: '#ffffff', tarjeta: '#000000', acento: '#ffffff', texto: '#ffffff' },
  {
    nombre: 'x',
    fondo: '#000000',
    fondo2: '#ffffff',
    tarjeta: '#888888',
    acento: '#123456',
    texto: '#654321',
  },
  {
    nombre: 'x',
    fondo: '#ffffff',
    fondo2: '#000000',
    tarjeta: '#ff00ff',
    acento: '#ffff00',
    texto: '#00ffff',
  },
];
let semilla = 20261219;
const azar = (): string => {
  semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0;
  return `#${(semilla >>> 8).toString(16).padStart(6, '0')}`;
};
const AL_AZAR: ColoresPropios[] = Array.from({ length: 300 }, (_, i) => ({
  nombre: `n${i}`,
  fondo: azar(),
  fondo2: i % 2 ? azar() : null,
  tarjeta: azar(),
  acento: azar(),
  texto: azar(),
}));

afterEach(() => registrarTemasPropios([]));

describe('cualquier tema propio se lee', () => {
  it('textos, estados, acento, botones, bordes y editor en AA', () => {
    const fallos: string[] = [];
    for (const p of [...EXTREMOS, ...AL_AZAR]) {
      const r = resolverPropio(p);
      const mira = (que: string, v: number, min: number): void => {
        if (v < min) fallos.push(`${que} ${v.toFixed(2)} ${JSON.stringify(p)}`);
      };
      for (const k of ['texto', 'texto2', 'texto3', 'marcador'] as const)
        mira(k, contrasteMinimo(r[k], fondosDeTexto(r)), 4.5);
      const fc = fondosDeColor(r);
      for (const [k, c] of Object.entries({ ...r.estado, primario: r.primario })) {
        mira(k, contrasteMinimo(c, fc), 4.5);
        const bajo = [r.lateral, r.tarjeta, r.elevada];
        const tintes = TINTES[r.oscuro ? 'oscuro' : 'claro'].flatMap((a) =>
          bajo.map((f) => fundir(c, a, f)),
        );
        mira(`${k} sobre su tinte`, contrasteMinimo(c, tintes), 4.5);
        mira(`texto sobre ${k}`, contraste(textoSobre(c), c), 4.5);
      }
      for (const f of [r.primario, r.primarioHover, r.primarioPulsado])
        mira('botón', contraste(r.sobrePrimario, f), 4.5);
      // Las tarjetas se distinguen: su borde nunca se confunde con ellas.
      mira('borde de tarjeta', contraste(r.borde, r.tarjeta), 1.15);
      mira('borde de control', contrasteMinimo(r.bordeControl, fc), 3);
      mira('selección', contraste(r.texto, r.seleccion), 4.5);
      for (const k of ['comentario', 'palabra', 'cadena', 'numeros'] as const)
        mira(`editor ${k}`, contrasteMinimo(r.editor[k], [r.editor.fondo, r.editor.activa]), 4.5);
    }
    expect(fallos.slice(0, 8)).toEqual([]);
  });

  it('el fondo decide si es claro u oscuro y las tarjetas lo siguen', () => {
    expect(resolverPropio(EXTREMOS[8]!).oscuro).toBe(true);
    expect(resolverPropio(EXTREMOS[9]!).oscuro).toBe(false);
  });
});

describe('partir de otro tema', () => {
  it('cualquier tema sirve de partida y conserva su base, fondo y tarjetas', () => {
    for (const id of IDS_TEMAS) {
      const r = resolverTema(id);
      const b = borradorDesde(id);
      const p = resolverPropio({ ...b, nombre: 'Copia' });
      expect(p.oscuro, id).toBe(r.oscuro);
      expect(p.grupo === 'degradado', id).toBe(r.grupo === 'degradado');
      expect(contraste(p.tarjeta, r.tarjeta), id).toBeLessThan(1.25);
    }
  });

  it('una copia de WolfCore no necesita ajustar nada', () => {
    expect(coloresAjustados(borradorDesde('oscuro'))).toEqual([]);
    expect(coloresAjustados(borradorDesde('claro'))).toEqual([]);
  });

  it('dice qué colores se ajustan', () => {
    const b = borradorDesde('oscuro');
    expect(coloresAjustados({ ...b, texto: '#222222' })).toEqual(['texto']);
    expect(coloresAjustados({ ...b, tarjeta: '#ffffff' })).toContain('tarjeta');
  });
});

describe('tema propio registrado', () => {
  const mio: TemaPropio = {
    id: 'propio-oscuro-1',
    nombre: 'Mi noche',
    fondo: '#101820',
    fondo2: '#201830',
    tarjeta: '#182430',
    acento: '#ff9933',
    texto: '#f0f0f0',
  };

  it('se pinta como cualquier otro y al editarlo cambia', () => {
    registrarTemasPropios([mio]);
    const r = resolverTema('propio-oscuro-1', '#16a34a');
    expect([r.id, r.nombre, r.primario, r.pagina]).toEqual([
      mio.id,
      'Mi noche',
      '#ff9933',
      '#101820',
    ]);
    expect(variablesDe(r)['--wc-fondo-degradado']).toContain('#201830');
    expect(() => temaDe('propio-oscuro-1', null, true)).not.toThrow();
    registrarTemasPropios([{ ...mio, tarjeta: '#203040' }]);
    expect(resolverTema('propio-oscuro-1').tarjeta).toBe('#203040');
  });

  it('si no existe, se pinta el de WolfCore de la misma base', () => {
    expect(resolverTema('propio-oscuro-2').id).toBe('oscuro');
    expect(resolverTema('propio-claro-2').id).toBe('claro');
  });
});
