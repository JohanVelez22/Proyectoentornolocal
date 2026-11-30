import { describe, expect, it } from 'vitest';
import type { EsquemaBase, TablaEsquema } from '../src/shared/api';
import { construirDiagrama } from '../src/renderer/utilidades/diagramaEsquema';
import { calcularPosiciones } from '../src/renderer/utilidades/diagramaCalculo';
import { alturaNodo, ANCHO_NODO } from '../src/renderer/utilidades/diagramaLayout';
import { validarDiagrama } from '../src/main/diagramaExportar';
import { escaparXml, svgDiagrama } from '../src/renderer/utilidades/diagramaSvg';

const t = (nombre: string, columnas: string[], fks: TablaEsquema['clavesForaneas'] = []) =>
  ({
    esquema: 'x',
    nombre,
    tipo: 'tabla',
    columnas: columnas.map((c, i) => ({
      nombre: c,
      tipo: 'varchar(20)',
      nulo: false,
      porDefecto: null,
      primaria: i === 0,
    })),
    indices: [],
    clavesForaneas: fks,
    clavesEntrantes: [],
  }) as TablaEsquema;

function armar(e: EsquemaBase) {
  const d = construirDiagrama(e);
  const pos = calcularPosiciones(
    d.nodos.map((n) => ({
      id: n.id,
      ancho: ANCHO_NODO,
      alto: alturaNodo(n.columnas.length, n.ocultas),
    })),
    d.aristas.map((a) => ({ origen: a.origen, destino: a.destino })),
  );
  return { d, pos };
}

const base = (tablas: TablaEsquema[]): EsquemaBase => ({
  motor: 'mysql',
  base: 'x',
  tablas,
  truncado: false,
});

describe('svgDiagrama', () => {
  const { d, pos } = armar(
    base([
      t('clientes', ['id']),
      t(
        'pedidos',
        ['id', 'cliente_id'],
        [
          {
            nombre: 'fk',
            columnas: ['cliente_id'],
            destino: { esquema: 'x', tabla: 'clientes' },
            columnasDestino: ['id'],
            alBorrar: null,
            alActualizar: null,
          },
        ],
      ),
    ]),
  );

  it('dibuja la relación de campo a campo y escribe su cardinalidad', () => {
    const { svg } = svgDiagrama(d.nodos, d.aristas, pos);
    expect(svg).toContain('>1:N</text>');
    const a = d.aristas[0]!;
    expect(a.colOrigen).toBe('cliente_id');
    const o = d.nodos.find((n) => n.id === a.origen)!;
    const oPos = pos[a.origen]!;
    const fila = o.columnas.findIndex((c) => c.nombre === 'cliente_id');
    // El trazo arranca en la fila de cliente_id (34 de cabecera + 22 por columna + media fila).
    const y1 = oPos.y + 34 + fila * 22 + 11;
    const m = /<path d="M ([0-9.-]+) ([0-9.-]+) C/.exec(svg)!;
    const minY = Math.min(...Object.values(pos).map((q) => q.y));
    expect(Number(m[2])).toBeCloseTo(y1 - minY + 24, 0);
  });

  it('es un SVG sin scripts, eventos, enlaces ni objetos incrustados', () => {
    const { svg } = svgDiagrama(d.nodos, d.aristas, pos);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).not.toMatch(/<script|<foreignObject|<iframe|<object|<embed|<use|<image|<a[ >]/i);
    expect(svg).not.toMatch(/\son[a-z]+\s*=/i);
    expect(svg).not.toMatch(/javascript:|href\s*=|<!ENTITY|<!DOCTYPE|url\(/i);
  });

  it('dibuja cada tabla, sus columnas y una línea por relación', () => {
    const { svg, ancho, alto } = svgDiagrama(d.nodos, d.aristas, pos);
    expect(svg.match(/data-tabla="/g)).toHaveLength(2);
    expect(svg).toContain('>clientes<');
    expect(svg).toContain('>cliente_id<');
    expect(svg.match(/<path /g)).toHaveLength(1);
    expect(Number.isFinite(ancho) && ancho > 0).toBe(true);
    expect(Number.isFinite(alto) && alto > 0).toBe(true);
  });

  it('escapa nombres con caracteres de marcado', () => {
    const raro = armar(base([t('a<b&"c\'>', ['x"><script>alert(1)</script>'])]));
    const { svg } = svgDiagrama(raro.d.nodos, raro.d.aristas, raro.pos);
    expect(svg).not.toContain('<script');
    expect(svg).toContain('a&lt;b&amp;&quot;c&#39;&gt;');
  });

  it('sin tablas da un SVG mínimo válido', () => {
    const { svg, ancho, alto } = svgDiagrama([], [], {});
    expect(svg.startsWith('<svg')).toBe(true);
    expect(ancho).toBeGreaterThan(0);
    expect(alto).toBeGreaterThan(0);
  });

  it('250 tablas se generan en menos de 300 ms', () => {
    const tablas = Array.from({ length: 250 }, (_, i) => t(`t${i}`, ['id', 'a', 'b', 'c']));
    const g = armar(base(tablas));
    const t0 = performance.now();
    const { svg } = svgDiagrama(g.d.nodos, g.d.aristas, g.pos);
    const ms = performance.now() - t0;
    console.info(`svg 250 tablas: ${ms.toFixed(1)} ms, ${svg.length} bytes`);
    expect(ms).toBeLessThan(300);
  });

  it('el tema oscuro cambia la paleta, no la estructura', () => {
    const claro = svgDiagrama(d.nodos, d.aristas, pos, false).svg;
    const oscuro = svgDiagrama(d.nodos, d.aristas, pos, true).svg;
    expect(claro).not.toBe(oscuro);
    expect(oscuro.match(/data-tabla="/g)).toHaveLength(2);
  });

  it('quita U+FFFE, U+FFFF y sustitutos sueltos, y conserva emojis y acentos', () => {
    const c = (...n: number[]): string => String.fromCharCode(...n);
    const t = 'a' + c(0xfffe) + 'b' + c(0xffff) + 'c' + c(0xd800) + 'd' + c(0xdc00) + 'e ñ 😀';
    expect(escaparXml(t)).toBe('abcde ñ 😀');
  });

  it('lo que genera svgDiagrama pasa la lista permitida del proceso principal, también con nombres raros', () => {
    const raro = armar(
      base([t('data:x', ['javascript:alert(1)', 'url(a)', "a&b<c>'d", 'x:script'])]),
    );
    for (const g of [armar(base([t('a', ['id']), t('b', ['id', 'a_id'])])), raro]) {
      const { svg } = svgDiagrama(g.d.nodos, g.d.aristas, g.pos, true);
      expect(() => validarDiagrama('svg', svg)).not.toThrow();
    }
  });
});

describe('validarDiagrama: valores de atributo (IMG-1)', () => {
  const svg = (cuerpo: string): string =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10">${cuerpo}</svg>`;
  it.each([
    ['fill con url()', '<rect fill="url(#a)"/>'],
    ['stroke con nombre de color', '<rect stroke="red"/>'],
    ['coordenada no numérica', '<rect x="1px"/>'],
    ['ruta con una función', '<path d="M 1 1 url(a)"/>'],
    ['data-tabla con paréntesis', '<g data-tabla="a(b)"/>'],
  ])('rechaza %s', (_n, cuerpo) => {
    expect(() => validarDiagrama('svg', svg(cuerpo))).toThrow();
  });
  it('rechaza un xmlns ajeno', () => {
    expect(() =>
      validarDiagrama('svg', svg('').replace('www.w3.org/2000/svg', 'evil.test/svg')),
    ).toThrow();
  });
});

describe('svgDiagrama con tablas de nombre raro (IMG-1)', () => {
  it('un nombre con paréntesis o muy largo sigue pasando la lista permitida', () => {
    const g = armar(base([t('ventas(2024)' + 'x'.repeat(400), ['id'])]));
    const { svg } = svgDiagrama(g.d.nodos, g.d.aristas, g.pos, false);
    expect(() => validarDiagrama('svg', svg)).not.toThrow();
  });
});
