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

/** Esquemas que una ruta de paso nunca puede usar (ejecución o lectura de ficheros locales). */
const ESQUEMAS_PROHIBIDOS = /^\s*(javascript|data|file|blob|vbscript|about):/i;

/**
 * ¿La ruta de un paso «ir» se queda en el MISMO origen local del recorrido? Resuelve la ruta contra
 * el origen (una ruta relativa como `/login` es válida) y exige que el resultado tenga el mismo
 * protocolo+host+puerto. Rechaza URLs absolutas a otro sitio, `//otro`, y esquemas peligrosos
 * (javascript:, data:, file:, blob:). Si el origen viene vacío, usa un origen local de referencia,
 * de modo que una ruta absoluta o protocolo-relativa se rechaza igual.
 */
export function rutaMismoOrigen(ruta: string, origen: string): OrigenComprobado {
  if (ESQUEMAS_PROHIBIDOS.test(ruta))
    return { ok: false, motivo: `La ruta «${ruta}» usa un esquema no permitido` };
  let base: URL;
  try {
    base = new URL(origen || 'http://localhost/');
  } catch {
    return { ok: false, motivo: `El origen «${origen}» no es una dirección válida` };
  }
  if (!esLocal(base.hostname))
    return { ok: false, motivo: `El origen «${base.hostname}» no es local` };
  let destino: URL;
  try {
    destino = new URL(ruta, base);
  } catch {
    return { ok: false, motivo: `La ruta «${ruta}» no es válida` };
  }
  if (destino.origin !== base.origin)
    return { ok: false, motivo: `La ruta «${ruta}» sale del sitio local (va a ${destino.origin})` };
  return { ok: true };
}

/**
 * Antes de escribir una credencial: ¿el navegador está AHORA en el mismo origen local del recorrido?
 * Un clic pudo navegar a otro sitio; si es así, no se teclea nada. Compara protocolo+host+puerto y
 * exige que el host actual sea local.
 */
export function mismoOrigenActual(urlActual: string | null, origen: string): OrigenComprobado {
  if (!urlActual) return { ok: false, motivo: 'No se pudo saber en qué página está el navegador' };
  let actual: URL;
  let base: URL;
  try {
    actual = new URL(urlActual);
    base = new URL(origen);
  } catch {
    return { ok: false, motivo: 'El origen o la URL actual no son válidos' };
  }
  if (!esLocal(actual.hostname))
    return { ok: false, motivo: `El navegador está en un sitio externo (${actual.hostname})` };
  if (actual.origin !== base.origin)
    return {
      ok: false,
      motivo: `El navegador se fue a ${actual.origin}, distinto del sitio del recorrido`,
    };
  return { ok: true };
}
