import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Detalles que el usuario pidió iguales en toda la aplicación (19 dic). */
const leer = (...p: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');
const boton = (fuente: string, marca: string): string =>
  (fuente.match(/<NButton\b(?:"[^"]*"|[^">])*>/g) ?? []).find((b) => b.includes(marca)) ?? '';

describe('homogeneidad (19 dic)', () => {
  it('«Instalar» de un agente es igual venga de npm o de winget (Antigravity)', () => {
    for (const b of [
      boton(leer('componentes', 'TarjetaAgente.vue'), "ve('instalar')"),
      boton(leer('componentes', 'InstalarConWinget.vue'), '-pedir`'),
    ]) {
      expect(b).toMatch(/\stype="success"/);
      expect(b).toMatch(/\sghost\b/);
    }
  });

  it('los grupos del menú lateral se separan con aire, sin líneas', () => {
    const s = leer('componentes', 'Marco.vue');
    for (const sel of [':deep(.n-menu .n-menu-item-group + .n-menu-item-group) {', '.menu-pie {']) {
      const i = s.indexOf(sel);
      expect(i, sel).toBeGreaterThan(-1);
      expect(s.slice(i, s.indexOf('}', i))).not.toContain('border');
    }
  });

  it('Doctor no enseña dos veces «Revisar ahora»: sin hallazgos manda el del centro', () => {
    expect(leer('vistas', 'Doctor.vue')).toContain(
      'v-if="doctor.revisando || doctor.hallazgos.length > 0 || subpestana !== \'revision\'"',
    );
  });
});
