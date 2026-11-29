import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('diseño y uso (G1a)', () => {
  it('T3: el marcador por defecto de Naive se anula y los campos llevan un ejemplo propio', () => {
    const app = fuente('App.vue');
    expect(app).toMatch(/Input:\s*\{\s*\.\.\.base\.Input,\s*placeholder:\s*''/);
    expect(app).toMatch(/InputNumber:\s*\{\s*\.\.\.base\.InputNumber,\s*placeholder:\s*''/);
    expect(app).toMatch(
      /Select:\s*\{\s*\.\.\.base\.Select,\s*placeholder:\s*textos\.acciones\.elegirOpcion/,
    );
    for (const f of [
      ['componentes', 'DialogoProveedorSmtp.vue'],
      ['componentes', 'DialogoProveedorIa.vue'],
      ['componentes', 'DialogoCombo.vue'],
    ]) {
      expect(fuente(...f), f.join('/')).toContain('conEj(');
    }
  });
});
