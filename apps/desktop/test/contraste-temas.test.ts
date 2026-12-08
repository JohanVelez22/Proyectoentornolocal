import { IDS_TEMAS, TEMAS_DEGRADADO, temaEsOscuro, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { ACENTOS, bordeDeCampo, resolverTema, temaDe, variablesDe } from '../src/renderer/tema';
import { fondosDeColor, fondosDeTexto, TINTES, type TemaResuelto } from '../src/renderer/temas';
import { contraste, fundir, textoSobre } from '../src/renderer/utilidades/colores';

/**
 * Contraste WCAG AA de TODOS los temas (ronda usuario): texto normal ≥ 4,5:1 y bordes de control,
 * foco e iconos ≥ 3:1, en cada combinación de tokens que pinta la aplicación: texto principal,
 * secundario y terciario, marcadores, estados (como texto, sobre su tinte y con texto encima),
 * enlaces, botones primarios (reposo, hover y pulsado), menú activo, selección, foco, bordes de
 * campos y el editor de código. Los fondos incluyen cada superficie, cada parada del degradado y
 * los campos de texto. Se recorre cada tema con su acento y con cada acento de la tabla.
 */
const AA = 4.5;
const GRANDE = 3;

/** `rgba(r, g, b, a)` o `#rrggbb` pintado sobre un fondo, como color sólido. */
function solido(color: string, fondo: string): string {
  if (color.startsWith('#')) return color;
  const [r, g, b, a] = color.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
  const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  return fundir(hex, a, fondo);
}
const ratio = (color: string, fondo: string): number => contraste(solido(color, fondo), fondo);

function exigir(color: string, fondos: readonly string[], minimo: number, que: string): void {
  for (const f of fondos) {
    expect(ratio(color, f), `${que} ${color} sobre ${f}`).toBeGreaterThanOrEqual(minimo);
  }
}

const temas = IDS_TEMAS as readonly IdTema[];

describe.each(temas)('tema %s: AA en todas las combinaciones', (id) => {
  const r: TemaResuelto = resolverTema(id, null);
  const fondos = fondosDeTexto(r);
  const fondosColor = fondosDeColor(r);
  /** `c` teñido sobre las superficies (etiquetas y botones secundarios) o el lateral (menú). */
  const tintes = (c: string, bajo = [r.tarjeta, r.elevada, r.pagina]): string[] =>
    TINTES[r.oscuro ? 'oscuro' : 'claro'].flatMap((a) => bajo.map((f) => fundir(c, a, f)));

  it('base clara u oscura coherente con el núcleo y con el grupo', () => {
    expect(r.oscuro).toBe(temaEsOscuro(id));
    expect(r.grupo === 'degradado').toBe((TEMAS_DEGRADADO as readonly string[]).includes(id));
    if (r.grupo === 'degradado') expect(r.degradado).toHaveLength(3);
    else expect(r.degradado).toBeNull();
  });

  it('textos (principal, secundarios, terciario, marcador, vacío) ≥ 4,5:1 en cada fondo', () => {
    for (const [n, c] of Object.entries({
      texto: r.texto,
      texto2: r.texto2,
      textoSecundario: r.textoSecundario,
      texto3: r.texto3,
      marcador: r.marcador,
      textoVacio: r.textoVacio,
    })) {
      exigir(c, fondos, AA, n);
    }
  });

  it('textos de estado, enlace, peligro y calidad ≥ 4,5:1 en cada fondo', () => {
    for (const [n, c] of Object.entries({ ...r.textoEstado, ...r.calidad })) {
      exigir(c, fondosColor, AA, n);
    }
  });

  it('colores de tipo: como texto, sobre su propio tinte y con texto encima', () => {
    for (const [n, c] of Object.entries(r.estado)) {
      exigir(c, [...fondosColor, ...tintes(c)], AA, `estado.${n}`);
      expect(contraste(textoSobre(c), c), `texto sobre ${n}`).toBeGreaterThanOrEqual(AA);
    }
    for (const [n, c] of Object.entries(r.etiqueta)) {
      const tipo = r.estado[n as keyof typeof r.estado];
      exigir(c, tintes(tipo), AA, `etiqueta.${n}`);
    }
  });

  it('acento: texto, menú activo, foco y botón primario en reposo, hover y pulsado', () => {
    exigir(r.primario, fondosColor, AA, 'acento como texto');
    const bajo = [r.lateral, r.tarjeta, r.elevada];
    exigir(r.primario, tintes(r.primario, bajo), AA, 'acento sobre su tinte (menú, etiqueta)');
    exigir(r.primario, fondosColor, GRANDE, 'anillo de foco');
    for (const f of [r.primario, r.primarioHover, r.primarioPulsado]) {
      expect(contraste(r.sobrePrimario, f), `botón primario ${f}`).toBeGreaterThanOrEqual(AA);
    }
  });

  it('revisión de diseño: texto, estado y acento con los velos reales encima', () => {
    // Velos que la interfaz pone sobre las superficies: el tinte máximo de `.wc-tarjeta-tema`, el
    // gris translúcido de las tarjetas locales y las franjas teñidas de cada estado.
    const base = [r.pagina, r.lateral, r.tarjeta, r.elevada];
    const velos = base.flatMap((f) => [fundir(r.primario, 0.08, f), fundir('#808080', 0.06, f)]);
    // Los claros llevan margen (4,6:1) porque es donde la revisión halló 4,1–4,45:1.
    const minimo = r.oscuro ? AA : 4.6;
    for (const [n, c] of Object.entries({ texto: r.texto, texto2: r.texto2, texto3: r.texto3 })) {
      exigir(c, velos, minimo, `${n} sobre velos`);
    }
    for (const [n, c] of Object.entries({ ...r.textoEstado, primario: r.primario })) {
      exigir(c, [...base, ...velos], minimo, `${n} sobre velos`);
    }
    // Y cada color de estado sobre su propia franja teñida (12 %) en cada superficie.
    for (const [n, c] of Object.entries(r.estado)) {
      exigir(
        c,
        base.map((f) => fundir(c, 0.12, f)),
        minimo,
        `estado.${n} sobre su franja`,
      );
    }
  });

  it('selección y bordes de control', () => {
    expect(contraste(r.texto, r.seleccion), 'texto seleccionado').toBeGreaterThanOrEqual(AA);
    exigir(r.bordeControl, fondosColor, GRANDE, 'borde de control');
  });

  it('editor de código: texto, sintaxis y números de línea', () => {
    const e = r.editor;
    for (const [n, c] of Object.entries(e)) {
      if (['fondo', 'margen', 'activa', 'numeros'].includes(n)) continue;
      exigir(c, [e.fondo, e.activa], AA, `editor.${n}`);
    }
    exigir(e.numeros, [e.margen, e.activa], AA, 'editor.numeros');
    exigir(e.texto, [e.margen], AA, 'editor.texto en el margen');
  });

  it('Naive UI recibe los colores resueltos y las variables CSS cubren el tema', () => {
    const t = temaDe(id, null);
    expect(t.common?.bodyColor).toBe(r.pagina);
    expect(t.common?.textColor2).toBe(r.texto2);
    expect(t.common?.primaryColor).toBe(r.primario);
    expect(t.Button?.textColorPrimary).toBe(r.sobrePrimario);
    expect(t.Input?.border).toBe(`1px solid ${bordeDeCampo(r)}`);
    const v = variablesDe(r);
    expect(v['--texto-enlace']).toBe(r.textoEstado.enlace);
    expect(v['--wc-ed-fondo']).toBe(r.editor.fondo);
    expect(v['--wc-fondo-degradado'] === 'none').toBe(r.degradado === null);
    // Con degradado la página y la cabecera dejan ver el fondo; las tarjetas son sólidas.
    if (r.degradado) {
      expect(t.Layout?.color).toBe('transparent');
      expect(String(t.Card?.color)).toMatch(/^#/);
    }
  });

  it.each(ACENTOS.map((a) => a.claro))('con el acento %s sigue en AA', (acento) => {
    const ra = resolverTema(id, acento);
    exigir(ra.primario, fondosDeColor(ra), AA, 'acento como texto');
    for (const f of [ra.primario, ra.primarioHover, ra.primarioPulsado]) {
      expect(contraste(ra.sobrePrimario, f), `botón primario ${f}`).toBeGreaterThanOrEqual(AA);
    }
    expect(contraste(ra.texto, ra.seleccion)).toBeGreaterThanOrEqual(AA);
  });
});

describe('ajustes de las paletas originales', () => {
  it('cada ajuste cambia el color (y nada en los temas WolfCore con su acento)', () => {
    for (const id of temas) {
      for (const a of resolverTema(id).ajustes) expect(a.de, `${id} ${a.token}`).not.toBe(a.a);
    }
    expect(resolverTema('claro').ajustes).toEqual([]);
    expect(resolverTema('oscuro').ajustes).toEqual([]);
  });

  it('un acento propio que no llega a AA se ajusta lo justo, sin cambiar de tono', () => {
    const r = resolverTema('claro', '#ffcc00');
    expect(r.primario).not.toBe('#ffcc00');
    expect(contraste(r.primario, r.pagina)).toBeGreaterThanOrEqual(AA);
    expect(contraste(r.primario, r.pagina)).toBeLessThan(AA + 1);
  });
});

describe('Avisos (NAlert) en los temas con nombre', () => {
  const conNombre = (IDS_TEMAS as readonly IdTema[]).filter((t) => t !== 'claro' && t !== 'oscuro');
  it.each(conNombre)(
    'con «%s» el texto de cada tipo de aviso llega a 4.5:1 sobre su fondo',
    (id) => {
      const alert = temaDe(id, null).Alert as Record<string, string>;
      expect(alert).toBeDefined();
      for (const tipo of ['Info', 'Success', 'Warning', 'Error']) {
        const fondo = alert[`color${tipo}`]!;
        expect(
          contraste(alert[`contentTextColor${tipo}`]!, fondo),
          `${id} ${tipo}`,
        ).toBeGreaterThanOrEqual(AA);
        expect(
          contraste(alert[`titleTextColor${tipo}`]!, fondo),
          `${id} ${tipo}`,
        ).toBeGreaterThanOrEqual(AA);
      }
    },
  );

  it('WolfCore claro y oscuro conservan los avisos de Naive (ya calibrados)', () => {
    expect(temaDe('claro', null).Alert).toBeUndefined();
    expect(temaDe('oscuro', null).Alert).toBeUndefined();
  });
});
