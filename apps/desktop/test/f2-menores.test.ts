import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('menores de la auditoría (F2, idea 7): Acerca de, monoespaciado y Complementos', () => {
  it('M1: «Acerca de» pone el nombre y la versión en columna, con el nombre más grande', () => {
    const v = fuente('vistas', 'Ajustes.vue');
    expect(v).toMatch(/\.acerca\s*\{[^}]*flex-direction:\s*column/s);
    expect(v).toMatch(/\.acerca\s*\{[^}]*align-items:\s*flex-start/s);
    expect(v).toMatch(/\.acerca dt\s*\{[^}]*font-size:\s*var\(--wc-texto-lg\)/s);
    expect(v).toMatch(/\.acerca dd\s*\{[^}]*font-size:\s*var\(--wc-texto-sm\)/s);
  });

  it('M5: «sin versión» no va en monoespaciado; solo los números de versión', () => {
    const s = fuente('componentes', 'TarjetaServicio.vue');
    expect(s).toMatch(/\.version\s*\{[^}]*font-size:\s*var\(--wc-texto-xs\)[^}]*opacity:\s*0\.7/s);
    const css = /\.version\s*\{([^}]*)\}/s.exec(s)?.[1] ?? '';
    expect(css).not.toContain('fuente-mono');
    expect(s).toMatch(/\.version\.numero\s*\{[^}]*fuente-mono/s);
  });

  it('M14: el grupo de utilidades de Servicios se llama «Complementos» («Add-ons») en los 16 idiomas', () => {
    expect(diccionarios.es.servicios.grupos.complementos).toBe('Complementos');
    expect(diccionarios.en.servicios.grupos.complementos).toBe('Add-ons');
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.servicios.grupos.complementos.length, id).toBeGreaterThan(2);
      expect(d.servicios.gruposAyuda.complementos.length, id).toBeGreaterThan(10);
      expect(d.servicios.grupos.complementos, id).not.toBe(d.nav.herramientas);
      expect('herramientas' in d.servicios.grupos, `${id}: grupos.herramientas`).toBe(false);
      expect('herramientas' in d.servicios.gruposAyuda, `${id}: gruposAyuda.herramientas`).toBe(
        false,
      );
    }
    expect(diccionarios.es.servicios.gruposAyuda.complementos).not.toContain('día a día');
  });

  it('M14: Servicios muestra el grupo con la clave nueva', () => {
    expect(fuente('vistas', 'Servicios.vue')).toContain('complementos');
  });
});
