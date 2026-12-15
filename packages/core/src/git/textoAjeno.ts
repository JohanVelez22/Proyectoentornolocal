/**
 * Texto de un repositorio ajeno (título, autor, mensaje de commit) listo para mostrarse en una
 * línea: los controles pasan a un espacio y se quitan las marcas de dirección y los invisibles, que
 * cambiarían el orden en que se lee. Se conservan U+200C y U+200D: los necesitan el persa, el hindi
 * y los emojis compuestos.
 */
// eslint-disable-next-line no-control-regex
const CONTROLES = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g;
const INVISIBLES = /\u061c|\u200b|[\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g;

export function textoAjeno(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.replace(INVISIBLES, '').replace(CONTROLES, ' ').trim().slice(0, max);
}
