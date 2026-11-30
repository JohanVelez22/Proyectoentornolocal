import { isDeepStrictEqual } from 'node:util';
import { applyEdits, parse, parseTree, type Edit, type Node, type ParseError } from 'jsonc-parser';
import { ErrorWolf } from '../errores';

/**
 * Edición mínima de un JSONC ajeno (`settings.json` de Windows Terminal o de VS Code, G2t).
 *
 * Solo se inserta o reemplaza UNA clave de texto, con un cambio local calculado sobre el árbol del
 * archivo (no con el formateador de `jsonc-parser`, que reescribe la línea vecina): los
 * comentarios, las comas finales, la sangría, el fin de línea y el BOM del resto del archivo
 * quedan byte a byte. Antes de devolver el texto se vuelve a leer y se comprueba que el
 * resultado es el original MÁS esa clave y nada más; si no, se rechaza.
 * Lo que no se puede editar con seguridad (sintaxis rota, raíz que no es un objeto, un camino
 * que pasa por una lista o un valor que no es objeto, claves repetidas en el camino, un valor
 * actual que no es texto) lanza `agentes.config_ilegible` sin devolver nada.
 */
const BOM = String.fromCharCode(0xfeff);

function ilegible(archivo: string): ErrorWolf {
  return new ErrorWolf(
    'agentes.config_ilegible',
    `No se pudo interpretar ${archivo}; no se modificó.`,
    { archivo, motivo: 'invalido' },
  );
}

const objeto = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

/** Una sangría del archivo: un tabulador, o los espacios de la primera línea sangrada (4 por omisión). */
function unidad(texto: string): string {
  const m = /^([ \t]+)\S/m.exec(texto);
  if (m && m[1]!.startsWith('\t')) return '\t';
  return ' '.repeat(m ? Math.min(Math.max(m[1]!.length, 1), 8) : 4);
}

const claveDe = (p: Node): unknown => p.children?.[0]?.value;

/** `"a": { "b": "valor" }` en una sola línea. */
function compacto(claves: readonly string[], valor: string): string {
  const [k, ...resto] = claves;
  return resto.length === 0
    ? `${JSON.stringify(k)}: ${JSON.stringify(valor)}`
    : `${JSON.stringify(k)}: { ${compacto(resto, valor)} }`;
}

/** La misma propiedad repartida en líneas, sangrada con `ind`. */
function repartido(
  ind: string,
  claves: readonly string[],
  valor: string,
  u: string,
  eol: string,
): string {
  const [k, ...resto] = claves;
  return resto.length === 0
    ? `${ind}${JSON.stringify(k)}: ${JSON.stringify(valor)}`
    : `${ind}${JSON.stringify(k)}: {${eol}${repartido(ind + u, resto, valor, u, eol)}${eol}${ind}}`;
}

/** Sangría de la línea donde está `pos`. */
function sangriaDeLinea(texto: string, pos: number): string {
  const ini = texto.lastIndexOf('\n', pos - 1) + 1;
  return /^[ \t]*/.exec(texto.slice(ini))![0];
}

/** Edición que añade `claves` (aún inexistentes) como propiedad del objeto `nodo`. */
function insertarEn(
  cuerpo: string,
  nodo: Node,
  claves: readonly string[],
  valor: string,
  u: string,
  eol: string,
): Edit[] {
  const fin = nodo.offset + nodo.length;
  const multilinea = /[\r\n]/.test(cuerpo.slice(nodo.offset, fin));
  const props = nodo.children ?? [];
  if (props.length === 0) {
    const interior = cuerpo.slice(nodo.offset + 1, fin - 1);
    if (!multilinea) {
      const nuevo = ` ${compacto(claves, valor)} `;
      return /^\s*$/.test(interior)
        ? [{ offset: nodo.offset + 1, length: interior.length, content: nuevo }]
        : [{ offset: nodo.offset + 1, length: 0, content: nuevo }];
    }
    const ind = sangriaDeLinea(cuerpo, nodo.offset) + u;
    return [
      { offset: nodo.offset + 1, length: 0, content: eol + repartido(ind, claves, valor, u, eol) },
    ];
  }
  const ultima = props.at(-1)!;
  const finValor = ultima.offset + ultima.length;
  const resto = cuerpo.slice(finValor);
  if (multilinea) {
    // La coma (si ya había una final) y un comentario de línea se quedan donde estaban.
    const m = /^[ \t]*(,)?([ \t]*\/\/[^\r\n]*)?(?=[ \t]*(?:\r?\n|$))/.exec(resto);
    const primera = props[0]!;
    const propia = /^[ \t]*$/.test(
      cuerpo.slice(cuerpo.lastIndexOf('\n', primera.offset - 1) + 1, primera.offset),
    );
    if (m && propia) {
      const ind = sangriaDeLinea(cuerpo, primera.offset);
      const edits: Edit[] = [];
      if (!m[1]) edits.push({ offset: finValor, length: 0, content: ',' });
      edits.push({
        offset: finValor + m[0].length,
        length: 0,
        content: `${eol}${repartido(ind, claves, valor, u, eol)}${m[1] ? ',' : ''}`,
      });
      return edits;
    }
  }
  // Una sola línea (o una disposición rara): se añade en la misma línea, siempre válido.
  return [{ offset: finValor, length: 0, content: `, ${compacto(claves, valor)}` }];
}

/** Pone `valor` (un texto) en `camino` del JSONC `texto` (null o vacío: archivo nuevo). */
export function ponerValorJsonc(
  texto: string | null,
  camino: readonly string[],
  valor: string,
  o: { archivo: string },
): string {
  if (typeof valor !== 'string' || camino.length === 0) throw ilegible(o.archivo);
  const nuevo = texto === null || texto.replace(BOM, '').trim() === '';
  if (nuevo) {
    const u = '  ';
    return `{\n${repartido(u, camino, valor, u, '\n')}\n}\n`;
  }
  const bom = texto.startsWith(BOM) ? BOM : '';
  const cuerpo = texto.slice(bom.length);
  const errores: ParseError[] = [];
  const raiz: unknown = parse(cuerpo, errores, { allowTrailingComma: true });
  const arbol = parseTree(cuerpo, [], { allowTrailingComma: true });
  if (errores.length > 0 || !objeto(raiz) || !arbol || arbol.type !== 'object') {
    throw ilegible(o.archivo);
  }
  // El camino solo puede pasar por objetos; el último valor, si existe, debe ser un texto.
  let nodo: Node = arbol;
  let i = 0;
  let edits: Edit[] | null = null;
  for (; i < camino.length; i++) {
    const coinciden = (nodo.children ?? []).filter((p) => claveDe(p) === camino[i]);
    if (coinciden.length > 1) throw ilegible(o.archivo);
    const prop = coinciden[0];
    if (!prop) break;
    const val = prop.children?.[1];
    if (!val) throw ilegible(o.archivo);
    if (i === camino.length - 1) {
      if (val.type !== 'string') throw ilegible(o.archivo);
      if (val.value === valor) return texto;
      edits = [{ offset: val.offset, length: val.length, content: JSON.stringify(valor) }];
    } else if (val.type === 'object') {
      nodo = val;
    } else {
      throw ilegible(o.archivo);
    }
  }
  edits ??= insertarEn(
    cuerpo,
    nodo,
    camino.slice(i),
    valor,
    unidad(cuerpo),
    cuerpo.includes('\r\n') ? '\r\n' : '\n',
  );
  const salida = applyEdits(cuerpo, edits);
  // Comprobación final: el resultado es el original más esa clave, y nada más.
  const e2: ParseError[] = [];
  const leido: unknown = parse(salida, e2, { allowTrailingComma: true });
  const esperado = structuredClone(raiz);
  let destino = esperado;
  for (const clave of camino.slice(0, -1)) {
    const siguiente = destino[clave];
    if (objeto(siguiente)) destino = siguiente;
    else {
      const creado: Record<string, unknown> = {};
      destino[clave] = creado;
      destino = creado;
    }
  }
  destino[camino[camino.length - 1]!] = valor;
  if (e2.length > 0 || !isDeepStrictEqual(leido, esperado)) throw ilegible(o.archivo);
  return bom + salida;
}
