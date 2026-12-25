import { esCampoSensible, type PasoEscribir } from './tipos';

/** Convierte el nombre de un campo en un sufijo de id de secreto estable y seguro. */
function saneaCampo(campo: string): string {
  const base = campo
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return base || 'campo';
}

/**
 * Arma un paso «escribir» aplicando la regla de QA: si el campo huele a credencial, el valor NO se
 * guarda en claro; se devuelve el paso con una referencia a secreto y, aparte, el `{id, valor}` que
 * el servicio debe guardar en el almacén de secretos. Un campo normal queda como texto, sin secreto.
 */
export function pasoEscribir(
  campo: string,
  valor: string,
  idRecorrido: string,
): { paso: PasoEscribir; secreto?: { id: string; valor: string } } {
  if (esCampoSensible(campo)) {
    const id = `recorrido:${idRecorrido}:${saneaCampo(campo)}`;
    return { paso: { tipo: 'escribir', campo, valor: { secreto: id } }, secreto: { id, valor } };
  }
  return { paso: { tipo: 'escribir', campo, valor: { texto: valor } } };
}
