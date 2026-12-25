import { esCampoSensible, type PasoEscribir, type Recorrido } from './tipos';

/** Convierte el nombre de un campo en un sufijo de id de secreto estable y seguro. */
function saneaCampo(campo: string): string {
  const base = campo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita acentos (ó→o) y la tilde de la ñ (ñ→n)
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

/**
 * Refuerza la regla de QA sobre un recorrido entero antes de guardarlo: cualquier campo sensible que
 * aún tenga el valor en claro se pasa a una referencia a secreto. Devuelve el recorrido ya seguro y
 * la lista de secretos `{id,valor}` que el servicio debe guardar en el almacén. Idempotente: un paso
 * que ya es una referencia a secreto se deja igual.
 */
export function asegurarSecretos(
  recorrido: Recorrido,
  idRecorrido: string,
): { recorrido: Recorrido; secretos: { id: string; valor: string }[] } {
  const secretos: { id: string; valor: string }[] = [];
  const pasos = recorrido.pasos.map((p) => {
    if (p.tipo === 'escribir' && 'texto' in p.valor && esCampoSensible(p.campo)) {
      const r = pasoEscribir(p.campo, p.valor.texto, idRecorrido);
      if (r.secreto) secretos.push(r.secreto);
      return r.paso;
    }
    return p;
  });
  return { recorrido: { ...recorrido, pasos }, secretos };
}
