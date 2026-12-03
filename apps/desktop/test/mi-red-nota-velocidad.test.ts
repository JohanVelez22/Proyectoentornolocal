import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

const VUE = readFileSync(
  join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', 'MiRed.vue'),
  'utf8',
);
const IDS = [
  'es',
  'en',
  'pt',
  'fr',
  'de',
  'it',
  'ru',
  'zh',
  'ja',
  'ko',
  'hi',
  'tr',
  'id',
  'pl',
  'nl',
  'uk',
] as const;

describe('Mi red: la prueba de velocidad aclara qué mide', () => {
  it('la nota se muestra siempre dentro del bloque de velocidad, antes de medir', () => {
    const bloque = VUE.slice(VUE.indexOf('data-testid="mi-red-velocidad"'));
    const nota = bloque.indexOf('data-testid="mi-red-nota-velocidad"');
    expect(nota).toBeGreaterThan(0);
    expect(bloque.slice(nota, nota + 200)).toContain('t.velocidad.nota');
    // No depende de un resultado ni de que se esté midiendo.
    expect(bloque.slice(Math.max(0, nota - 160), nota)).not.toMatch(/v-if/);
  });

  it('dice que es la velocidad real de ahora contra Cloudflare y que puede ser menor que la contratada', () => {
    const es = diccionarios.es.herramientas.miRed.velocidad.nota;
    expect(es).toContain('Cloudflare');
    expect(es).toContain('en este momento');
    expect(es).toMatch(/menor que la que contrató/);
    expect(es).toMatch(/Wi-Fi/);
    expect(es).toMatch(/cable/);
  });

  it('existe, con Cloudflare y la idea del cable, en los 16 idiomas', () => {
    for (const id of IDS) {
      const nota = diccionarios[id].herramientas.miRed.velocidad.nota;
      expect(nota.length, id).toBeGreaterThan(60);
      expect(nota, id).toContain('Cloudflare');
      expect(nota, id).toMatch(/50/);
    }
  });
});
