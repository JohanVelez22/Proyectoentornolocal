/** Lectura de los `NButton` de las plantillas, común a las pruebas de botones. */
interface Prop {
  type: number;
  name: string;
  value?: { content: string };
  arg?: { content: string };
  exp?: { content: string };
}
export interface Nodo {
  type: number;
  tag?: string;
  props: Prop[];
  children?: Nodo[];
  loc: { start: { line: number }; source: string };
}

const ELEMENTO = 1;
const TEXTO = 2;
const INTERPOLACION = 5;

const TIPOS = new Set(['default', 'primary', 'success', 'warning', 'error', 'info', 'tertiary']);

/** Tipos que puede tener el botón: el estático o los literales del `:type` dinámico. */
export function tiposDe(b: Nodo): Set<string> {
  const tipos = new Set<string>();
  for (const p of b.props) {
    if (p.type === 6 && p.name === 'type' && p.value) tipos.add(p.value.content);
    if (p.type === 7 && p.name === 'bind' && p.arg?.content === 'type' && p.exp) {
      for (const m of p.exp.content.matchAll(/'(\w+)'/g)) {
        if (TIPOS.has(m[1] as string)) tipos.add(m[1] as string);
      }
    }
  }
  return tipos;
}

/** Etiqueta: texto e interpolaciones de los hijos, sin el icono ni las plantillas. */
export function etiquetaDe(b: Nodo): string {
  const partes: string[] = [];
  for (const c of b.children ?? []) {
    if (c.type === TEXTO || c.type === INTERPOLACION) partes.push(c.loc.source);
    else if (c.type === ELEMENTO && !['template', 'NIcon', 'n-icon'].includes(c.tag ?? '')) {
      partes.push(c.loc.source);
    }
  }
  return partes.join(' ').replace(/\s+/g, ' ').trim();
}
