import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from '@vue/compiler-sfc';
import { describe, expect, it } from 'vitest';

/**
 * Botones de la misma fila (revisión de diseño, 3 dic): junto a otros botones con texto, todos
 * comparten variante (`secondary`, `primary` el principal…). `quaternary` y `text` quedan para los
 * botones de solo icono, los circulares y los enlaces dentro de una frase (un botón suelto, sin
 * hermanos con texto).
 *
 * La prueba lee cada `.vue` sin montarlo: por cada elemento mira sus hijos directos `NButton`
 * con texto y falla si alguno es `quaternary`/`text` teniendo otro botón con texto al lado.
 * `EXCEPCIONES` lista, con su motivo, los casos justificados; solo puede encogerse: si una entrada
 * ya no es una infracción la prueba pide quitarla.
 */
const RAIZ = join(__dirname, '..', 'src', 'renderer');

/** Excepciones: `archivo:línea` (del botón) → motivo. Vacía: todo se arregló. */
const EXCEPCIONES: Record<string, string> = {};

interface Nodo {
  type: number;
  tag?: string;
  props: { type: number; name: string; value?: { content: string }; arg?: { content: string } }[];
  children?: Nodo[];
  loc: { start: { line: number } };
}

const ELEMENTO = 1;
const TEXTO = 2;
const INTERPOLACION = 5;

function archivos(dir: string, acumulado: string[] = []): string[] {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) archivos(ruta, acumulado);
    else if (ruta.endsWith('.vue')) acumulado.push(ruta);
  }
  return acumulado;
}

function tiene(el: Nodo, nombre: string): boolean {
  return el.props.some(
    (p) =>
      (p.type === 6 && p.name === nombre) ||
      (p.type === 7 && p.name === 'bind' && p.arg?.content === nombre),
  );
}

const esBoton = (n: Nodo): boolean =>
  n.type === ELEMENTO && (n.tag === 'NButton' || n.tag === 'n-button');
const suave = (b: Nodo): boolean => tiene(b, 'quaternary') || tiene(b, 'text');

/** Botón con texto: no circular y con texto, interpolación o un hijo que no sea solo el icono. */
function conTexto(b: Nodo): boolean {
  if (tiene(b, 'circle')) return false;
  return (b.children ?? []).some(
    (c) =>
      c.type === TEXTO ||
      c.type === INTERPOLACION ||
      (c.type === ELEMENTO && c.tag !== 'template' && c.tag !== 'NIcon' && c.tag !== 'n-icon'),
  );
}

export function infracciones(): string[] {
  const salida: string[] = [];
  for (const archivo of archivos(RAIZ)) {
    const { descriptor } = parse(readFileSync(archivo, 'utf8'));
    if (!descriptor.template) continue;
    const desfase = 0; // las posiciones del AST ya son del archivo entero
    const visitar = (n: Nodo): void => {
      const hijos = (n.children ?? []).filter((c) => c.type === ELEMENTO);
      const botones = hijos.filter(esBoton).filter(conTexto);
      if (botones.length > 1) {
        for (const b of botones.filter(suave)) {
          salida.push(
            `${relative(RAIZ, archivo).replace(/\\/g, '/')}:${b.loc.start.line + desfase}`,
          );
        }
      }
      hijos.forEach(visitar);
    };
    visitar(descriptor.template.ast as unknown as Nodo);
  }
  return salida;
}

describe('botones de la misma fila: misma variante', () => {
  const actuales = infracciones();

  it('ningún botón con texto en quaternary/text comparte fila con otro botón con texto', () => {
    const nuevas = actuales.filter((i) => !(i in EXCEPCIONES));
    expect(nuevas, 'use secondary (o primary) en toda la fila').toEqual([]);
  });

  it('las excepciones siguen siendo infracciones reales (el listado solo puede encogerse)', () => {
    const sobrantes = Object.keys(EXCEPCIONES).filter((e) => !actuales.includes(e));
    expect(sobrantes, 'quite estas excepciones: ya no hacen falta').toEqual([]);
  });

  it('cada excepción lleva su motivo', () => {
    for (const [k, motivo] of Object.entries(EXCEPCIONES)) {
      expect(motivo.length, k).toBeGreaterThan(10);
    }
  });
});
