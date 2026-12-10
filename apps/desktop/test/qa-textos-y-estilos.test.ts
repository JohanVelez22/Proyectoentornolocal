import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Ronda de QA del paquete instalado: textos que sonaban raros y estilos que no seguían la regla
 * común (campos de búsqueda, guía dentro de una tarjeta, accesos de Túneles).
 */
const fuente = (...r: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('textos', () => {
  it('«Automatic (app language)» y no «Automatic (the app language’s)»', () => {
    const en = diccionarios.en.multimedia.ajustes;
    expect(en.vozAutomatica).toBe('Automatic (app language)');
    expect(en.idiomaApp).toBe('App language ({idioma})');
    for (const [id, d] of Object.entries(diccionarios)) {
      const v = d.multimedia.ajustes.vozAutomatica;
      expect(v, id).not.toMatch(/the app language’s|la del idioma de la app/);
    }
  });

  it('el título de IA › Local no nombra a un solo motor, en ningún idioma', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.ia.local.titulo, id).not.toContain('Ollama');
    }
  });
});

describe('estilos', () => {
  it('los campos de búsqueda de modelos usan la letra normal (sin monoespaciada ni cursiva)', () => {
    const f = fuente('componentes', 'ExploradorModelos.vue');
    expect(f).not.toContain('class="mono"');
    expect(f).not.toContain('--fuente-mono');
  });

  it('la guía «Cómo crear su bot» usa el artículo en versión de tarjeta (tamaño y ancho de la tarjeta)', () => {
    expect(fuente('componentes', 'telegram', 'PestanaConexion.vue')).toContain(
      'wc-articulo wc-articulo--en-tarjeta',
    );
    const css = fuente('estilos.css');
    const i = css.indexOf('.wc-articulo.wc-articulo--en-tarjeta {');
    expect(i).toBeGreaterThan(-1);
    const bloque = css.slice(i, css.indexOf('}', i));
    expect(bloque).toContain('--wc-texto-sm: 13px');
    expect(bloque).toContain('max-inline-size: none');
  });

  it('«Compartir carpeta o archivo…» y «Túneles manuales…» son botones con icono, no enlaces sueltos', () => {
    const v = fuente('vistas', 'Tuneles.vue');
    for (const id of ['tuneles-compartir', 'tuneles-manuales']) {
      const re = new RegExp(`<NButton[^>]*data-testid="${id}"`, 's');
      const m = re.exec(v);
      expect(m, id).not.toBeNull();
      expect(m![0]).toContain('secondary');
      expect(m![0]).not.toMatch(/\stext\s/);
    }
    expect(v).toContain('ShareSocialOutline');
    expect(v).toContain('BookOutline');
  });
});
