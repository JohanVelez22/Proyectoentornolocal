import type { SelectOption } from 'naive-ui';

/**
 * Búsqueda de los desplegables (ronda usuario, como en WolfCore System): sin distinguir
 * mayúsculas ni tildes, y primero lo que empieza por lo escrito.
 */

/** «Árbol Ñandú» → «arbol nandu». */
export function normalizar(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Texto en el que se busca: la etiqueta si es texto; si no, el valor. */
function textoDe(o: SelectOption): string {
  if (typeof o.label === 'string') return o.label;
  if (typeof o.value === 'string' || typeof o.value === 'number') return String(o.value);
  return '';
}

/** 0: empieza por lo escrito; 1: alguna palabra empieza por ello; 2: lo contiene; 3: no está. */
export function rangoBusqueda(patron: string, o: SelectOption): number {
  const p = normalizar(patron);
  if (!p) return 0;
  const t = normalizar(textoDe(o));
  if (t.startsWith(p)) return 0;
  // Empieza en alguna palabra: justo después de un espacio o separador («js» en «node.js», «8.4»
  // en «php 8.4»).
  for (let i = t.indexOf(p); i !== -1; i = t.indexOf(p, i + 1)) {
    if (i === 0 || /[\s._:/()·-]/.test(t[i - 1]!)) return 1;
  }
  return t.includes(p) ? 2 : 3;
}

export function coincideBusqueda(patron: string, o: SelectOption): boolean {
  return rangoBusqueda(patron, o) < 3;
}

/**
 * Las mismas opciones con las mejores coincidencias delante (orden estable dentro de cada
 * nivel). Los grupos conservan su sitio y se ordenan por dentro. Sin patrón, tal cual.
 */
export function ordenarPorBusqueda(opciones: SelectOption[], patron: string): SelectOption[] {
  if (!normalizar(patron)) return opciones;
  const ordenar = (lista: SelectOption[]): SelectOption[] =>
    lista
      .map((o, i) => ({ o, i, r: rangoBusqueda(patron, o) }))
      .sort((a, b) => a.r - b.r || a.i - b.i)
      .map((x) => x.o);
  const conGrupos = opciones.some((o) => (o as { type?: string }).type === 'group');
  if (!conGrupos) return ordenar(opciones);
  return opciones.map((o) => {
    const g = o as SelectOption & { type?: string; children?: SelectOption[] };
    return g.type === 'group' && Array.isArray(g.children)
      ? ({ ...g, children: ordenar(g.children) } as SelectOption)
      : o;
  });
}
