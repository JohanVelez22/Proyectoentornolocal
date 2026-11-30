import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// G1 (e): los botones que guardan van en verde (type="success") en toda la app.
const RAIZ = path.join(__dirname, '..', 'src', 'renderer');

function vues(dir: string, salida: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) vues(p, salida);
    else if (p.endsWith('.vue')) salida.push(p);
  }
  return salida;
}

describe('botones de guardar', () => {
  it('ninguno principal (azul) dice «guardar»: son success', () => {
    const malos: string[] = [];
    for (const f of vues(RAIZ)) {
      const t = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
      for (const m of t.matchAll(/<NButton\b([^>]*?)>([\s\S]*?)<\/NButton>/g)) {
        const cuerpo = (m[2] ?? '').replace(/\s+/g, ' ');
        if (/type="primary"/.test(m[1] ?? '') && /guardar\w*\b/i.test(cuerpo)) {
          if (/guardarComo|guardarSin/.test(cuerpo)) continue;
          malos.push(`${path.relative(RAIZ, f)}: ${cuerpo.trim().slice(0, 50)}`);
        }
      }
    }
    expect(malos).toEqual([]);
  });
});
