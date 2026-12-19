import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// 18-dic: el desplegable del disco crecía con su lista y se cortaba contra el borde de abajo de la
// ventana, con «Limpiar» y los accesos fuera de la vista.
const base = join(__dirname, '../src/renderer');
const leer = (r: string): string => readFileSync(join(base, r), 'utf8');

describe('desplegables de la cabecera', () => {
  it('el alto máximo se mide sobre la ventana', () => {
    expect(leer('estilos.css')).toMatch(/--wc-alto-desplegable: calc\(100vh - \d+px\);/);
  });

  it.each([
    ['componentes/BotonDisco.vue', 'disco-panel'],
    ['componentes/BotonMemoria.vue', 'memoria-panel'],
  ])('%s no pasa de ese alto y se desplaza', (archivo, clase) => {
    const regla = new RegExp(`\\.${clase} \\{([^}]*)\\}`).exec(leer(archivo))?.[1] ?? '';
    expect(regla).toContain('max-height: var(--wc-alto-desplegable)');
    expect(regla).toContain('overflow-y: auto');
  });

  it('en el del disco se desplaza la lista, no los botones', () => {
    const regla = /\.disco-panel > \.categorias \{([^}]*)\}/.exec(
      leer('componentes/BotonDisco.vue'),
    )?.[1];
    expect(regla).toContain('flex-shrink: 1');
    expect(regla).toContain('overflow-y: auto');
  });

  it('un panel nuevo con NPopover debe añadirse a esta prueba', () => {
    const con = readdirSync(join(base, 'componentes'), { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.vue') && leer(join('componentes', f)).includes('<NPopover'))
      .map((f) => f.replaceAll('\\', '/'))
      .sort();
    // BotonDictado es un aviso de una frase: no necesita tope.
    expect(con).toEqual(['BotonDictado.vue', 'BotonDisco.vue', 'BotonMemoria.vue']);
  });
});
