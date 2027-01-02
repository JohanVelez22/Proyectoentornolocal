import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Regla de colores por acción (docs/convencion-botones.md), aplicada también a los menús
 * desplegables (NDropdown): una opción destructiva —Borrar / Eliminar— va en rojo, con el token
 * del tema `var(--texto-error)`, nunca con un color fijo (p. ej. `#dc2626`). El icono hereda ese
 * color del nodo de la opción, así que basta con marcar `props.style` de la opción.
 *
 * La prueba recorre el renderer, localiza cada opción de menú con `key: 'borrar'` o `key:
 * 'eliminar'` (objeto que además tiene `label:`) y exige que lleve `var(--texto-error)` y ningún
 * color hexadecimal. Cubre los menús de hoy y cualquiera que se añada mañana, sin tener que
 * listarlos a mano.
 */
const RAIZ = join(__dirname, '..', 'src', 'renderer');

function fuentes(dir: string): string[] {
  const out: string[] = [];
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    const st = statSync(ruta);
    if (st.isDirectory()) out.push(...fuentes(ruta));
    else if (/\.(vue|ts)$/.test(nombre) && !nombre.endsWith('.d.ts')) out.push(ruta);
  }
  return out;
}

/** Recorta el objeto-opción que empieza en el `key:` dado, hasta el siguiente `key:` o 400 chars. */
function bloqueOpcion(src: string, desde: number): string {
  const sig = src.indexOf('key:', desde + 4);
  const fin = sig === -1 ? desde + 400 : Math.min(sig, desde + 400);
  return src.slice(desde, fin);
}

const HEX = /#[0-9a-fA-F]{3,8}\b/;
const CLAVE_DESTRUCTIVA = /key:\s*['"](borrar|eliminar)['"]/g;

describe('color de las opciones destructivas de los menús', () => {
  const infracciones: string[] = [];
  const cubiertas: string[] = [];

  for (const ruta of fuentes(RAIZ)) {
    const src = readFileSync(ruta, 'utf8');
    for (const m of src.matchAll(CLAVE_DESTRUCTIVA)) {
      const bloque = bloqueOpcion(src, m.index ?? 0);
      // Solo opciones de menú (tienen label:); se saltan otros usos de key: 'borrar'.
      if (!/\blabel:/.test(bloque)) continue;
      const archivo = relative(RAIZ, ruta).replace(/\\/g, '/');
      const etiqueta = `${archivo} :: ${m[1]}`;
      cubiertas.push(etiqueta);
      if (!bloque.includes('var(--texto-error)')) {
        infracciones.push(
          `${etiqueta}: falta color rojo del tema (props.style con var(--texto-error))`,
        );
      } else if (HEX.test(bloque)) {
        infracciones.push(`${etiqueta}: usa un color fijo; use var(--texto-error) del tema`);
      }
    }
  }

  it('cada opción Borrar/Eliminar va en rojo con el token del tema', () => {
    expect(infracciones, infracciones.join('\n')).toEqual([]);
  });

  it('la prueba encuentra los menús destructivos conocidos', () => {
    // Guarda contra un cambio que deje la prueba sin nada que revisar (p. ej. un refactor del regex).
    expect(cubiertas.length).toBeGreaterThanOrEqual(3);
  });
});
