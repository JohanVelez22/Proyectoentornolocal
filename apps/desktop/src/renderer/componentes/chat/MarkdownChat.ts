import { defineComponent, h, type PropType, type VNode } from 'vue';
import { api } from '../../api';
import {
  nombrarPedido,
  parsearMarkdown,
  type Bloque,
  type Enlinea,
} from '../../utilidades/chatMarkdown';
import BloqueCodigo from './BloqueCodigo.vue';

/**
 * Dibuja el Markdown de una respuesta del Chat con nodos de Vue (nunca `v-html`): el texto del
 * modelo solo llega a la página como texto, así que nada de lo que escriba puede añadir etiquetas,
 * manejadores ni imágenes. Los enlaces (solo `http` y `https`, ya filtrados por el analizador) se
 * abren en el navegador del sistema: la ventana nunca navega.
 */

function abrirFuera(href: string): void {
  void api()
    .sistema.abrirUrl(href)
    .catch(() => undefined);
}

function enlinea(h_: readonly Enlinea[]): (VNode | string)[] {
  return h_.map((n, i): VNode | string => {
    switch (n.t) {
      case 'texto':
        return n.v;
      case 'codigo':
        return h('code', { key: i, class: 'md-codigo' }, n.v);
      case 'enfasis':
        return h('em', { key: i }, enlinea(n.h));
      case 'fuerte':
        return h('strong', { key: i }, enlinea(n.h));
      case 'tachado':
        return h('del', { key: i }, enlinea(n.h));
      case 'salto':
        return h('br', { key: i });
      case 'enlace':
        return h(
          'a',
          {
            key: i,
            class: 'md-enlace',
            href: n.href,
            // La dirección real a la vista: el texto de un enlace puede decir otra cosa.
            title: n.href,
            rel: 'noopener noreferrer nofollow',
            onClick: (e: MouseEvent) => {
              e.preventDefault();
              abrirFuera(n.href);
            },
          },
          enlinea(n.h),
        );
    }
  });
}

function bloque(b: Bloque, i: number): VNode {
  switch (b.t) {
    case 'parrafo':
      return h('p', { key: i }, enlinea(b.h));
    case 'encabezado':
      return h(`h${b.nivel}`, { key: i, class: `md-h md-h${b.nivel}` }, enlinea(b.h));
    case 'codigo':
      return h(BloqueCodigo, {
        key: i,
        codigo: b.v,
        lenguaje: b.lenguaje,
        archivo: b.archivo,
      });
    case 'cita':
      return h('blockquote', { key: i }, b.h.map(bloque));
    case 'lista':
      return h(
        b.ordenada ? 'ol' : 'ul',
        { key: i, ...(b.ordenada && b.inicio !== 1 ? { start: b.inicio } : {}) },
        b.items.map((it, j) => h('li', { key: j }, it.map(bloque))),
      );
    case 'regla':
      return h('hr', { key: i });
    case 'tabla':
      return h('div', { key: i, class: 'md-tabla' }, [
        h('table', [
          h(
            'thead',
            h(
              'tr',
              b.cabecera.map((c, j) =>
                h('th', { key: j, style: estiloCelda(b.alineacion[j] ?? null) }, enlinea(c)),
              ),
            ),
          ),
          h(
            'tbody',
            b.filas.map((f, r) =>
              h(
                'tr',
                { key: r },
                f.map((c, j) =>
                  h('td', { key: j, style: estiloCelda(b.alineacion[j] ?? null) }, enlinea(c)),
                ),
              ),
            ),
          ),
        ]),
      ]);
  }
}

function estiloCelda(a: 'left' | 'center' | 'right' | null): Record<string, string> | undefined {
  return a ? { textAlign: a } : undefined;
}

export default defineComponent({
  name: 'MarkdownChat',
  props: {
    texto: { type: String as PropType<string>, required: true },
    /** Lo que pidió la persona: da nombre al archivo si el modelo no lo puso. */
    pregunta: { type: String as PropType<string | undefined>, default: undefined },
  },
  setup(props) {
    return () =>
      h(
        'div',
        { class: 'md', 'data-testid': 'markdown-chat' },
        nombrarPedido(parsearMarkdown(props.texto), props.pregunta).map(bloque),
      );
  },
});
