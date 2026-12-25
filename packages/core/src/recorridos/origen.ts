/**
 * Allowlist de orígenes de un recorrido. Igual que la de la auditoría de seguridad: un recorrido
 * solo corre contra un sitio LOCAL (loopback o dominios `.test`/`.localhost`); nunca contra un
 * sitio externo. Un recorrido importado que apunte fuera se rechaza con un mensaje claro.
 *
 * La regex se repite a propósito (defensa en profundidad): la misma comprobación vive también en el
 * proceso principal, en la ventana que hace las capturas, para no depender de una sola capa.
 */
const LOOPBACK = /^(localhost|127(?:\.\d{1,3}){3}|\[?::1\]?|0\.0\.0\.0)$/i;

/** ¿El host es local (loopback o `.test`/`.localhost`)? */
export function esLocal(host: string): boolean {
  return LOOPBACK.test(host) || /\.(test|localhost)$/i.test(host);
}

/** Resultado de comprobar un origen: permitido, o rechazado con el motivo (para enseñarlo). */
export type OrigenComprobado = { ok: true } | { ok: false; motivo: string };

/**
 * Un origen está permitido si está vacío (recorrido nuevo que aún no se grabó: correrá contra el
 * origen local actual del proyecto) o si su host es local. Cualquier otro (un sitio externo) se
 * rechaza.
 */
export function origenPermitido(origen: string): OrigenComprobado {
  if (origen === '') return { ok: true };
  let host: string;
  try {
    host = new URL(origen).hostname;
  } catch {
    return { ok: false, motivo: `El origen «${origen}» no es una dirección válida` };
  }
  if (esLocal(host)) return { ok: true };
  return {
    ok: false,
    motivo: `Un recorrido solo corre contra un sitio local; «${host}» es externo`,
  };
}
