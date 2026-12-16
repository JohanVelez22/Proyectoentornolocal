// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import Desplegable from '../src/renderer/componentes/Desplegable.vue';
import { diccionarios } from '../src/renderer/i18n';
import {
  coincideBusqueda,
  normalizar,
  ordenarPorBusqueda,
  rangoBusqueda,
} from '../src/renderer/utilidades/busquedaDesplegable';

/**
 * Ronda del usuario: los desplegables buscan al escribir, como en WolfCore System (con «p» sale
 * Python primero), sin tener que borrar el valor elegido y sin distinguir tildes.
 */
const op = (label: string) => ({ label, value: label });
const lenguajes = ['Apache', 'Node.js', 'PHP 8.4', 'Python', 'Ruby', 'Perl'].map(op);

describe('búsqueda de los desplegables', () => {
  it('ignora mayúsculas y tildes', () => {
    expect(normalizar('  Árbol ÑANDÚ ')).toBe('arbol nandu');
    expect(coincideBusqueda('arbol', op('Árbol'))).toBe(true);
    expect(coincideBusqueda('ÁRB', op('arbol'))).toBe(true);
  });

  it('con «p», primero lo que empieza por p y Apache (la contiene) al final', () => {
    const r = ordenarPorBusqueda(lenguajes, 'p').map((o) => o.label);
    expect(r.slice(0, 3)).toEqual(['PHP 8.4', 'Python', 'Perl']);
    expect(r.indexOf('Apache')).toBeGreaterThan(r.indexOf('Perl'));
    expect(lenguajes.filter((o) => coincideBusqueda('p', o)).map((o) => o.label)).not.toContain(
      'Ruby',
    );
  });

  it('una palabra interna también cuenta como inicio («js» encuentra Node.js)', () => {
    expect(rangoBusqueda('js', op('Node.js'))).toBe(1);
    expect(rangoBusqueda('8.4', op('PHP 8.4'))).toBe(1);
  });

  it('sin patrón devuelve las opciones tal cual y respeta los grupos', () => {
    expect(ordenarPorBusqueda(lenguajes, '')).toBe(lenguajes);
    const grupos = [{ type: 'group', label: 'Web', key: 'w', children: [op('Apache'), op('PHP')] }];
    const r = ordenarPorBusqueda(grupos as never, 'p') as unknown as typeof grupos;
    expect(r[0]!.children.map((o) => o.label)).toEqual(['PHP', 'Apache']);
  });

  it('el aviso de «sin resultados» existe en los 16 idiomas y lleva lo escrito', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const f = (d as { app: { desplegableSinResultados?: (q: string) => string } }).app
        .desplegableSinResultados;
      expect(f, id).toBeTypeOf('function');
      expect(f!('zz9'), id).toContain('zz9');
    }
  });

  it('Desplegable busca por defecto y se puede apagar con :filterable="false"', async () => {
    const montar = async (props: Record<string, unknown>) => {
      const el = document.createElement('div');
      document.body.appendChild(el);
      const app = createApp({ render: () => h(Desplegable, { options: lenguajes, ...props }) });
      app.mount(el);
      await nextTick();
      const input = el.querySelector('input');
      app.unmount();
      el.remove();
      return input;
    };
    // Con búsqueda, Naive pinta un campo de texto dentro del desplegable.
    expect(await montar({ value: 'Python' })).not.toBeNull();
    expect(await montar({ value: 'Python', filterable: false })).toBeNull();
    const fuente = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'componentes', 'Desplegable.vue'),
      'utf8',
    );
    // El filtrable por defecto va ANTES de $attrs: así quien pase `:filterable="false"` manda.
    expect(fuente.indexOf(':filterable="buscable"')).toBeLessThan(
      fuente.indexOf('v-bind="$attrs"'),
    );
    expect(fuente.indexOf('v-bind="$attrs"')).toBeLessThan(fuente.indexOf(':options="opciones"'));
  });
});
