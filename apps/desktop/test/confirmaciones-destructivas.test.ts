import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Las confirmaciones destructivas (borrar, vaciar, quitar, bloquear) se hacen con `dialog.warning/error`
 * y un botón positivo rojo (`positiveButtonProps: { type: 'error' }`). Esta prueba fija, sobre el código,
 * que cada una (29-dic, QA):
 *  - lleva la clase `wc-boton-destructivo` (borde 2px + negrita, para distinguirse de «Cancelar»);
 *  - NO se autoenfoca (`autoFocus: false`): Enter o Espacio nunca borran, el foco no queda en el botón rojo;
 *  - ofrece un «Cancelar» (`negativeText`).
 */
const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', 'src', 'renderer');

function archivosFuente(dir: string): string[] {
  const salida: string[] = [];
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) salida.push(...archivosFuente(ruta));
    else if (ruta.endsWith('.vue') || ruta.endsWith('.ts')) salida.push(ruta);
  }
  return salida;
}

type Sitio = { archivo: string; linea: number; bloque: string };

const sitios: Sitio[] = [];
for (const archivo of archivosFuente(RAIZ)) {
  const lineas = readFileSync(archivo, 'utf8').split('\n');
  lineas.forEach((l, i) => {
    if (/positiveButtonProps:\s*\{[^}]*type:\s*'error'/.test(l)) {
      // La ventana abarca las líneas de la misma llamada al diálogo; autoFocus y negativeText pueden ir
      // justo antes o justo después de `positiveButtonProps`.
      const bloque = lineas.slice(Math.max(0, i - 16), i + 5).join('\n');
      sitios.push({ archivo: relative(RAIZ, archivo), linea: i + 1, bloque });
    }
  });
}

describe('confirmaciones destructivas', () => {
  it('hay varias (el barrido encuentra los botones rojos de confirmar)', () => {
    expect(sitios.length).toBeGreaterThanOrEqual(8);
  });

  it('cada botón destructivo lleva la clase, no se autoenfoca y ofrece Cancelar', () => {
    const fallos: string[] = [];
    for (const s of sitios) {
      const donde = `${s.archivo}:${s.linea}`;
      if (!s.bloque.includes("class: 'wc-boton-destructivo'"))
        fallos.push(`${donde}: sin clase wc-boton-destructivo`);
      if (!/autoFocus:\s*false/.test(s.bloque))
        fallos.push(`${donde}: sin autoFocus:false (Enter borraría)`);
      if (!/negativeText:/.test(s.bloque)) fallos.push(`${donde}: sin negativeText (Cancelar)`);
    }
    expect(fallos, `\n${fallos.join('\n')}`).toEqual([]);
  });
});
