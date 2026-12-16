import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Un byte NUL literal dentro de un .ts hace que git lo trate como binario (`git diff` deja de
 * mostrar cambios): un `'\0'` se había escrito como el carácter NUL de verdad. Esta prueba falla si
 * algún .ts, .vue o .mjs del repositorio lo contiene.
 */
const RAIZ = path.resolve(__dirname, '..', '..', '..');
const OMITIR = new Set(['node_modules', '.git', 'out', 'release', 'dist', 'coverage', 'local']);

function* archivos(dir: string): Generator<string> {
  for (const n of readdirSync(dir)) {
    if (OMITIR.has(n)) continue;
    const ruta = path.join(dir, n);
    const info = statSync(ruta);
    if (info.isDirectory()) yield* archivos(ruta);
    else if (/\.(ts|vue|mjs|cjs)$/.test(n)) yield ruta;
  }
}

describe('el código fuente no lleva bytes NUL literales', () => {
  it('ningún .ts, .vue, .mjs ni .cjs de packages, apps y scripts contiene un byte NUL', () => {
    const malos: string[] = [];
    for (const base of ['packages', 'apps', 'scripts']) {
      for (const f of archivos(path.join(RAIZ, base))) {
        if (readFileSync(f).includes(0)) malos.push(path.relative(RAIZ, f));
      }
    }
    expect(malos).toEqual([]);
  });
});
