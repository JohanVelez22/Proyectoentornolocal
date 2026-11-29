import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Los recursos del aspecto de Lobo: existen, pesan poco y se cargan con la CSP actual (img-src 'self').

const RENDERER = path.join(__dirname, '..', 'src', 'renderer');
const CARPETA = path.join(RENDERER, 'assets', 'lobo');
const cabeza = readFileSync(path.join(RENDERER, 'componentes', 'LoboCabeza.vue'), 'utf8');

describe('recursos de Lobo', () => {
  const importados = [...cabeza.matchAll(/from '(\.\.\/assets\/lobo\/[^']+)'/g)].map((m) => m[1]!);

  it('cada imagen que importa la cabeza existe, es webp y está dentro de assets/lobo', () => {
    expect(importados.length).toBeGreaterThanOrEqual(5);
    for (const ruta of importados) {
      const abs = path.resolve(RENDERER, 'componentes', ruta);
      expect(path.dirname(abs), ruta).toBe(CARPETA);
      expect(existsSync(abs), ruta).toBe(true);
      const bytes = readFileSync(abs);
      expect(bytes.subarray(0, 4).toString('latin1'), ruta).toBe('RIFF');
      expect(bytes.subarray(8, 12).toString('latin1'), ruta).toBe('WEBP');
    }
  });

  it('no sobra ni falta nada: la carpeta solo tiene lo que se importa, y pesa menos de 400 KB', () => {
    const enDisco = readdirSync(CARPETA).sort();
    expect(enDisco).toEqual(importados.map((r) => path.basename(r)).sort());
    const total = enDisco.reduce((s, f) => s + statSync(path.join(CARPETA, f)).size, 0);
    expect(total).toBeLessThan(400 * 1024);
  });

  it('el componente no carga nada de fuera (solo recursos propios) y la CSP lo permite', () => {
    expect(cabeza).not.toMatch(/https?:\/\//);
    const html = readFileSync(path.join(RENDERER, 'index.html'), 'utf8');
    expect(html).toMatch(/img-src 'self'/);
  });
});
