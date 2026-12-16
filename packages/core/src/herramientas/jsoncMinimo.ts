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

/** Valor que se puede poner: un texto, un número o un booleano (nunca un objeto ni una lista). */
export type ValorJsonc = string | number | boolean;

const valorAceptable = (v: unknown): v is ValorJsonc =>
  typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v));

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
function compacto(claves: readonly string[], valor: ValorJsonc): string {
  const [k, ...resto] = claves;
  return resto.length === 0
    ? `${JSON.stringify(k)}: ${JSON.stringify(valor)}`
    : `${JSON.stringify(k)}: { ${compacto(resto, valor)} }`;
}

/** La misma propiedad repartida en líneas, sangrada con `ind`. */
function repartido(
  ind: string,
  claves: readonly string[],
  valor: ValorJsonc,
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
  valor: ValorJsonc,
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

/** Pone `valor` (un texto, un número o un booleano) en `camino` del JSONC `texto` (null o vacío: archivo nuevo). */
export function ponerValorJsonc(
  texto: string | null,
  camino: readonly string[],
  valor: ValorJsonc,
  o: { archivo: string },
): string {
  if (!valorAceptable(valor) || camino.length === 0) throw ilegible(o.archivo);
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
  // El camino solo puede pasar por objetos; el último valor, si existe, debe ser del mismo tipo.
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
      if (val.type !== typeof valor) throw ilegible(o.archivo);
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

/**
 * Quita la clave de `camino` (si existe) del JSONC `texto`: lo demás queda igual (comentarios,
 * sangría, fin de línea, BOM). Es la mitad de «Deshacer» cuando la clave no existía antes. Si el
 * camino no existe, devuelve el texto tal cual. Comprueba que el resultado es el original SIN esa
 * clave y nada más; si no, lanza `agentes.config_ilegible`.
 */
export function quitarValorJsonc(
  texto: string,
  camino: readonly string[],
  o: { archivo: string },
): string {
  if (camino.length === 0) throw ilegible(o.archivo);
  const bom = texto.startsWith(BOM) ? BOM : '';
  const cuerpo = texto.slice(bom.length);
  const errores: ParseError[] = [];
  const raiz: unknown = parse(cuerpo, errores, { allowTrailingComma: true });
  const arbol = parseTree(cuerpo, [], { allowTrailingComma: true });
  if (errores.length > 0 || !objeto(raiz) || !arbol || arbol.type !== 'object') {
    throw ilegible(o.archivo);
  }
  let nodo: Node = arbol;
  let prop: Node | undefined;
  for (let i = 0; i < camino.length; i++) {
    const coinciden = (nodo.children ?? []).filter((p) => claveDe(p) === camino[i]);
    if (coinciden.length > 1) throw ilegible(o.archivo);
    prop = coinciden[0];
    if (!prop) return texto;
    const val = prop.children?.[1];
    if (!val) throw ilegible(o.archivo);
    if (i < camino.length - 1) {
      if (val.type !== 'object') throw ilegible(o.archivo);
      nodo = val;
    }
  }
  const props = nodo.children ?? [];
  const k = props.indexOf(prop!);
  const ini = prop!.offset;
  const fin = prop!.offset + prop!.length;
  let edit: Edit;
  const tras = /^[ \t]*,/.exec(cuerpo.slice(fin));
  if (tras) {
    // Con coma detrás: se quita la propiedad, su coma y los espacios o el salto de línea que sigan.
    const resto = cuerpo.slice(fin + tras[0].length);
    const sig = /^[ \t]*(?:\r?\n)?/.exec(resto)![0];
    const lineaPropia = /^[ \t]*$/.test(cuerpo.slice(cuerpo.lastIndexOf('\n', ini - 1) + 1, ini));
    const desde = lineaPropia ? cuerpo.lastIndexOf('\n', ini - 1) + 1 : ini;
    edit = {
      offset: desde,
      length:
        fin +
        tras[0].length +
        (lineaPropia ? sig.length : /^[ \t]*/.exec(resto)![0].length) -
        desde,
      content: '',
    };
  } else if (k > 0) {
    // Última propiedad (sin coma): se quita también la coma de la anterior.
    const previa = props[k - 1]!;
    const finPrevia = previa.offset + previa.length;
    const coma = /^[ \t\r\n]*,/.exec(cuerpo.slice(finPrevia));
    if (!coma) throw ilegible(o.archivo);
    edit = { offset: finPrevia, length: fin - finPrevia, content: '' };
  } else {
    // Única propiedad del objeto.
    const lineaPropia = /^[ \t]*$/.test(cuerpo.slice(cuerpo.lastIndexOf('\n', ini - 1) + 1, ini));
    if (lineaPropia) {
      const desde = cuerpo.lastIndexOf('\n', ini - 1) + 1;
      const salto = /^[ \t]*(?:\r?\n)/.exec(cuerpo.slice(fin))?.[0].length ?? 0;
      edit = { offset: desde, length: fin - desde + salto, content: '' };
    } else {
      // En una sola línea (`{ "k": "v" }`) se quitan también los espacios de alrededor: `{}`.
      const antes = /[ \t]*$/.exec(cuerpo.slice(0, ini))![0].length;
      const despues = /^[ \t]*/.exec(cuerpo.slice(fin))![0].length;
      edit = { offset: ini - antes, length: fin - ini + antes + despues, content: '' };
    }
  }
  const salida = applyEdits(cuerpo, [edit]);
  const e2: ParseError[] = [];
  const leido: unknown = parse(salida, e2, { allowTrailingComma: true });
  const esperado = structuredClone(raiz);
  let destino: Record<string, unknown> = esperado;
  for (const clave of camino.slice(0, -1)) destino = destino[clave] as Record<string, unknown>;
  delete destino[camino[camino.length - 1]!];
  if (e2.length > 0 || !isDeepStrictEqual(leido, esperado)) throw ilegible(o.archivo);
  return bom + salida;
}
