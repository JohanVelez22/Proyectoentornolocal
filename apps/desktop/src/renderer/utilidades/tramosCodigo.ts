/**
 * Parte un texto de la interfaz en tramos normales y de código según las comillas invertidas de
 * Markdown (`así`), para pintar el código con `<code>` en vez de mostrar las comillas (QA final,
 * M11). Sin HTML: cada tramo se pinta como texto. Una comilla sin pareja queda como texto.
 */
export interface TramoCodigo {
  texto: string;
  codigo: boolean;
}

export function tramosCodigo(texto: string): TramoCodigo[] {
  const partes = texto.split('`');
  if (partes.length % 2 === 0) return [{ texto, codigo: false }];
  return partes.map((t, i) => ({ texto: t, codigo: i % 2 === 1 })).filter((t) => t.texto !== '');
}
