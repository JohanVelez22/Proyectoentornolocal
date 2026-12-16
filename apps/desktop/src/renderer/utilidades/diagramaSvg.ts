import type { AristaDiagrama, NodoDiagrama } from './diagramaEsquema';
import { alturaNodo, ANCHO_NODO } from './diagramaLayout';

/**
 * SVG del diagrama para exportarlo (F5). Se arma a mano con texto escapado y solo con formas
 * básicas (`rect`, `text`, `path`, `g`): nunca scripts, eventos, enlaces, `foreignObject`, imágenes
 * ni referencias externas. Así el archivo es seguro de abrir en cualquier visor.
 */
const MARGEN = 24;
const ALTO_CABECERA = 34;
const ALTO_COLUMNA = 22;

interface Paleta {
  fondo: string;
  nodo: string;
  cabecera: string;
  borde: string;
  texto: string;
  tenue: string;
  linea: string;
  pk: string;
  fk: string;
}
const CLARA: Paleta = {
  fondo: '#ffffff',
  nodo: '#ffffff',
  cabecera: '#e4e6f8',
  borde: '#b8bdd6',
  texto: '#1d2033',
  tenue: '#5b607a',
  linea: '#7a80a0',
  pk: '#b45309',
  fk: '#4f5bd5',
};
const OSCURA: Paleta = {
  fondo: '#1b1d2a',
  nodo: '#252838',
  cabecera: '#33376a',
  borde: '#4a4f72',
  texto: '#e8eaf6',
  tenue: '#a4a9c6',
  linea: '#8a90b4',
  pk: '#fbbf24',
  fk: '#8b93ff',
};

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
/** Texto seguro para contenido y atributos; quita además los caracteres de control. */
export const escaparXml = (t: string): string =>
  [...t]
    .filter((c) => {
      const n = c.codePointAt(0)!;
      // Sin controles, sin U+FFFE y U+FFFF (no son XML válido) ni sustitutos sueltos.
      if (n === 0xfffe || n === 0xffff || (n >= 0xd800 && n <= 0xdfff)) return false;
      return n >= 32 || n === 9 || n === 10 || n === 13;
    })
    .join('')
    .replace(/[&<>"']/g, (c) => ESCAPES[c]!);

const recortar = (t: string, max: number): string =>
  t.length > max ? `${t.slice(0, max - 1)}…` : t;
const num = (n: number): string => String(Math.round(n * 10) / 10);

export function svgDiagrama(
  nodos: NodoDiagrama[],
  aristas: AristaDiagrama[],
  posiciones: Record<string, { x: number; y: number }>,
  oscuro = false,
): { svg: string; ancho: number; alto: number } {
  const p = oscuro ? OSCURA : CLARA;
  const caja = new Map<string, { x: number; y: number; w: number; h: number }>();
  const columnasDe = new Map(nodos.map((n) => [n.id, n.columnas.map((c) => c.nombre)]));
  /** Altura (px desde el borde de arriba) de la fila de una columna; sin columna, la mitad de la tabla. */
  const yDe = (id: string, h: number, col: string | null): number => {
    const i = col === null ? -1 : (columnasDe.get(id)?.indexOf(col) ?? -1);
    return i < 0 ? h / 2 : ALTO_CABECERA + i * ALTO_COLUMNA + ALTO_COLUMNA / 2;
  };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodos) {
    const pos = posiciones[n.id] ?? { x: 0, y: 0 };
    const h = alturaNodo(n.columnas.length, n.ocultas);
    caja.set(n.id, { x: pos.x, y: pos.y, w: ANCHO_NODO, h });
    minX = Math.min(minX, pos.x);
    minY = Math.min(minY, pos.y);
    maxX = Math.max(maxX, pos.x + ANCHO_NODO);
    maxY = Math.max(maxY, pos.y + h);
  }
  if (nodos.length === 0) {
    minX = minY = 0;
    maxX = maxY = 200;
  }
  const ox = MARGEN - minX;
  const oy = MARGEN - minY;
  const ancho = Math.ceil(maxX - minX + MARGEN * 2);
  const alto = Math.ceil(maxY - minY + MARGEN * 2);

  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" font-family="Segoe UI, Arial, sans-serif" font-size="12">`,
    `<rect width="${ancho}" height="${alto}" fill="${p.fondo}"/>`,
  ];
  // Las relaciones van debajo de las tablas.
  for (const a of aristas) {
    const o = caja.get(a.origen);
    const d = caja.get(a.destino);
    if (!o || !d) continue;
    const x1 = o.x + o.w + ox;
    const y1 = o.y + yDe(a.origen, o.h, a.colOrigen) + oy;
    const x2 = d.x + ox;
    const y2 = d.y + yDe(a.destino, d.h, a.colDestino) + oy;
    const dx = Math.max(40, Math.abs(x2 - x1) / 2);
    partes.push(
      `<path d="M ${num(x1)} ${num(y1)} C ${num(x1 + dx)} ${num(y1)} ${num(x2 - dx)} ${num(y2)} ${num(x2)} ${num(y2)}" fill="none" stroke="${p.linea}" stroke-width="1.5"/>`,
      // Cardinalidad junto al punto medio de la línea.
      `<text x="${num((x1 + x2) / 2)}" y="${num((y1 + y2) / 2 - 4)}" text-anchor="middle" font-size="10" font-weight="700" fill="${p.fk}">${escaparXml(a.cardinalidad)}</text>`,
    );
  }
  for (const n of nodos) {
    const c = caja.get(n.id)!;
    const x = c.x + ox;
    const y = c.y + oy;
    partes.push(
      `<g data-tabla="${escaparXml(n.id.replace(/[()]/g, '').slice(0, 100))}">`,
      `<rect x="${num(x)}" y="${num(y)}" width="${c.w}" height="${c.h}" rx="6" fill="${p.nodo}" stroke="${p.borde}"${n.vista ? ' stroke-dasharray="4 3"' : ''}/>`,
      `<rect x="${num(x)}" y="${num(y)}" width="${c.w}" height="${ALTO_CABECERA}" rx="6" fill="${p.cabecera}"/>`,
      `<text x="${num(x + 8)}" y="${num(y + 22)}" font-family="Consolas, monospace" font-weight="700" fill="${p.texto}">${escaparXml(recortar(n.etiqueta, 30))}</text>`,
    );
    n.columnas.forEach((col, i) => {
      const cy = y + ALTO_CABECERA + i * ALTO_COLUMNA + 15;
      const marca = [col.pk ? 'PK' : '', col.fk ? 'FK' : ''].filter(Boolean).join(' ');
      if (marca) {
        partes.push(
          `<text x="${num(x + 6)}" y="${num(cy)}" font-size="9" font-weight="700" fill="${col.pk ? p.pk : p.fk}">${marca}</text>`,
        );
      }
      partes.push(
        `<text x="${num(x + 40)}" y="${num(cy)}" font-family="Consolas, monospace" fill="${p.texto}">${escaparXml(recortar(col.nombre, 16))}</text>`,
        `<text x="${num(x + c.w - 8)}" y="${num(cy)}" text-anchor="end" fill="${p.tenue}">${escaparXml(recortar(col.tipo, 14))}</text>`,
      );
    });
    if (n.ocultas > 0) {
      partes.push(
        `<text x="${num(x + 8)}" y="${num(y + c.h - 7)}" font-style="italic" fill="${p.tenue}">+${n.ocultas}</text>`,
      );
    }
    partes.push('</g>');
  }
  partes.push('</svg>');
  return { svg: partes.join('\n'), ancho, alto };
}
