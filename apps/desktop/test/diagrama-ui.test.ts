import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { en } from '../src/renderer/i18n/en';
import { es } from '../src/renderer/i18n/es';

const R = join(__dirname, '..', 'src', 'renderer');
const leer = (r: string): string => readFileSync(join(R, r), 'utf8');
const dialogo = leer('componentes/DialogoDiagrama.vue');

describe('diálogo del diagrama (F5): solo lectura y acotado', () => {
  it('solo usa bd.esquema (metadatos) y bd.exportarDiagrama; ningún otro canal de la base', () => {
    const usados = new Set(
      [...dialogo.matchAll(/api\(\)\.([a-zA-Z]+\.[a-zA-Z]+)/g)].map((m) => m[1]),
    );
    expect([...usados].sort()).toEqual(['bd.esquema', 'bd.exportarDiagrama']);
  });

  it('no pide filas, SQL libre ni escritura', () => {
    for (const prohibido of [
      'consulta',
      'ejecutarSql',
      'sql.',
      'restaurar',
      'importar',
      'borrar',
    ]) {
      expect(dialogo.toLowerCase(), prohibido).not.toContain(prohibido.toLowerCase());
    }
  });

  it('dibuja solo lo visible, no deja conectar ni borrar y avisa de los topes', () => {
    expect(dialogo).toContain('only-render-visible-elements');
    expect(dialogo).toContain(':nodes-connectable="false"');
    expect(dialogo).toContain(':delete-key-code="null"');
    expect(dialogo).toContain('d.recortado(');
    expect(dialogo).toContain('d.topeAlcanzado(');
    expect(dialogo).toContain('posicionesEnWorker');
  });

  it('tiene filtro por esquema, búsqueda y exportación SVG y PNG', () => {
    expect(dialogo).toContain('esquemasDe(');
    expect(dialogo).toContain('d.buscar');
    expect(dialogo).toContain("exportar('svg')");
    expect(dialogo).toContain("exportar('png')");
  });

  it('con recorte, la vista inicial se centra en la tabla de enfoque y sus vecinas, legible', () => {
    expect(dialogo).toContain('vistaInicial');
    expect(dialogo).toMatch(/fitView\(\{\s*nodes:/);
    expect(dialogo).toContain('minZoom: 0.5');
  });

  it('la vista de bases lo abre', () => {
    const v = leer('vistas/BasesDeDatos.vue');
    expect(v).toContain('<DialogoDiagrama');
    // Desde el menú «…» de cada base (clave «diagrama»).
    expect(v).toContain("clave === 'diagrama'");
    expect(v).toContain('abrirDiagrama(base)');
  });
});

describe('textos del diagrama', () => {
  it('es y en tienen las mismas claves y los mismos parámetros', () => {
    const claves = Object.keys(es.diagramaBd).sort();
    expect(Object.keys(en.diagramaBd).sort()).toEqual(claves);
    for (const k of claves) {
      const a = (es.diagramaBd as Record<string, unknown>)[k];
      const b = (en.diagramaBd as Record<string, unknown>)[k];
      expect(typeof a, k).toBe(typeof b);
      if (typeof a === 'function')
        expect((a as () => void).length, k).toBe((b as () => void).length);
    }
  });
});
