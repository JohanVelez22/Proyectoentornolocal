/**
 * Lista permitida para los SVG que la aplicación guarda (diagrama de la base y vectorizado de
 * imágenes). No es una lista de prohibidos: solo pasan las etiquetas de la política y, de cada
 * una, los atributos de la política con un VALOR que cumple su forma. Sin prefijos de espacio de
 * nombres, sin `<?` ni `<!` (comentarios, CDATA, DOCTYPE, entidades), sin estilos, enlaces,
 * eventos ni objetos; los textos solo admiten las cinco entidades básicas; ningún valor puede
 * llevar `(` (nada de `url()`, `rgb()` ni `calc()`), `javascript:` ni `data:`.
 */
export type ValidadorValor = (valor: string) => boolean;

export interface PoliticaSvg {
  etiquetas: ReadonlySet<string>;
  atributos: Readonly<Record<string, ValidadorValor>>;
}

const NUMERO = /^-?\d{1,7}(?:\.\d{1,6})?$/;
const COLOR = /^(?:#[0-9a-fA-F]{3,8}|none)$/;
const OPACIDAD = /^(?:0|1|0?\.\d{1,4}|1\.0{1,4})$/;
const ENTIDADES_OK = /&(?:amp|lt|gt|quot|#39);/g;

export const SVG_NS = 'http://www.w3.org/2000/svg';

export const valorNumero: ValidadorValor = (v) => NUMERO.test(v);
export const valorColor: ValidadorValor = (v) => COLOR.test(v);
export const valorOpacidad: ValidadorValor = (v) => OPACIDAD.test(v);
export const valorXmlns: ValidadorValor = (v) => v === SVG_NS;
export const valorViewBox: ValidadorValor = (v) =>
  /^-?\d{1,7}(?:\.\d{1,6})? -?\d{1,7}(?:\.\d{1,6})? \d{1,7}(?:\.\d{1,6})? \d{1,7}(?:\.\d{1,6})?$/.test(
    v,
  );
/** Trazado: solo comandos de línea y curva, números, separadores y exponentes. */
export const valorRuta: ValidadorValor = (v) =>
  v.length <= 4_000_000 && /^[MmLlHhVvCcSsQqTtZz0-9eE.,\s-]*$/.test(v);
export const valorLista: ValidadorValor = (v) =>
  /^\d{1,4}(?:\.\d{1,3})?(?:[ ,]+\d{1,4}(?:\.\d{1,3})?)*$/.test(v);
export const valorFuente: ValidadorValor = (v) => /^[A-Za-z0-9 ,_-]{1,100}$/.test(v);
export const valorPeso: ValidadorValor = (v) => /^(?:normal|bold|[1-9]00)$/.test(v);
export const valorEstilo: ValidadorValor = (v) => v === 'normal' || v === 'italic';
export const valorAncla: ValidadorValor = (v) => v === 'start' || v === 'middle' || v === 'end';
/** Texto de un atributo de datos: solo las entidades básicas, sin `&` sueltos. */
export const valorTexto: ValidadorValor = (v) =>
  v.length <= 1000 && !/&/.test(v.replace(ENTIDADES_OK, ''));

/** Etiquetas y atributos que genera `diagramaSvg.ts`. */
export const POLITICA_DIAGRAMA: PoliticaSvg = {
  etiquetas: new Set(['svg', 'g', 'rect', 'text', 'path']),
  atributos: {
    xmlns: valorXmlns,
    width: valorNumero,
    height: valorNumero,
    viewBox: valorViewBox,
    'font-family': valorFuente,
    'font-size': valorNumero,
    'font-weight': valorPeso,
    'font-style': valorEstilo,
    'text-anchor': valorAncla,
    fill: valorColor,
    stroke: valorColor,
    'stroke-width': valorNumero,
    'stroke-dasharray': valorLista,
    x: valorNumero,
    y: valorNumero,
    rx: valorNumero,
    d: valorRuta,
    'data-tabla': valorTexto,
  },
};

/** Lo que arma `vectorizar.ts`: fondo y trazados rellenos, sin texto. */
export const POLITICA_VECTORIZADO: PoliticaSvg = {
  etiquetas: new Set(['svg', 'rect', 'path']),
  atributos: {
    xmlns: valorXmlns,
    width: valorNumero,
    height: valorNumero,
    viewBox: valorViewBox,
    fill: valorColor,
    'fill-opacity': valorOpacidad,
    opacity: valorOpacidad,
    stroke: valorColor,
    'stroke-width': valorNumero,
    x: valorNumero,
    y: valorNumero,
    d: valorRuta,
  },
};

const ETIQUETA = /^<(\/?)([A-Za-z][A-Za-z0-9]*)((?:\s+[A-Za-z][A-Za-z0-9-]*="[^"<>]*")*)\s*(\/?)>$/;
const ATRIBUTO = /\s+([A-Za-z][A-Za-z0-9-]*)="([^"<>]*)"/g;

export function svgPermitido(t: string, politica: PoliticaSvg): boolean {
  if (!t.startsWith('<svg ') || !t.endsWith('</svg>')) return false;
  // Cada `<` abre una etiqueta (en los textos va escapado) y cada etiqueta debe ser de la lista.
  const partes = t.split('<');
  for (let i = 1; i < partes.length; i++) {
    const trozo = '<' + partes[i]!;
    const fin = trozo.indexOf('>');
    if (fin < 0) return false;
    const m = ETIQUETA.exec(trozo.slice(0, fin + 1));
    if (!m || !politica.etiquetas.has(m[2]!)) return false;
    const vistos = new Set<string>();
    for (const a of m[3]!.matchAll(ATRIBUTO)) {
      const nombre = a[1]!;
      const valor = a[2]!;
      const valida = Object.hasOwn(politica.atributos, nombre) ? politica.atributos[nombre] : null;
      if (!valida || vistos.has(nombre) || valor.includes('(') || !valida(valor)) return false;
      vistos.add(nombre);
    }
    // El texto que sigue a la etiqueta: sin `&` sueltos ni `>`.
    const texto = trozo.slice(fin + 1).replace(ENTIDADES_OK, '');
    if (/[&>]/.test(texto)) return false;
  }
  return true;
}
