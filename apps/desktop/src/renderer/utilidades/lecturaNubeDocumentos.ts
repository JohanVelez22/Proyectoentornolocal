/**
 * ¿Puede una respuesta leerse con la voz de un proveedor? No si pudo salir de documentos adjuntos
 * cuyo contenido la persona no confirmó enviar a la nube: entonces se lee con la voz local.
 *
 * - Chat: el texto de los documentos queda en la conversación y vuelve con cada mensaje, y lo que
 *   se guarda de una respuesta no dice si la escribió un modelo local (sin confirmación) o uno de
 *   la nube (con ella). Por eso basta con que la conversación tuviera documentos hasta esa
 *   respuesta (criterio prudente).
 * - Zen-Pas: cada respuesta dice si vino de un modelo local (`via.local`). Una de la nube con
 *   documentos exigió su confirmación (el núcleo la pide); una local, o sin `via`, no.
 */

interface MensajeConDocumentos {
  documentos?: readonly unknown[] | undefined;
}

const conDocumentos = (m: MensajeConDocumentos): boolean => (m.documentos?.length ?? 0) > 0;

/** Chat: algún mensaje hasta la respuesta `id` (incluida) llevaba documentos. */
export function respuestaChatConDocumentos(
  mensajes: readonly (MensajeConDocumentos & { id: string })[],
  id: string,
): boolean {
  for (const m of mensajes) {
    if (conDocumentos(m)) return true;
    if (m.id === id) return false;
  }
  return false;
}

interface MensajeLoboLectura extends MensajeConDocumentos {
  id: number;
  rol: string;
  fija?: string | undefined;
  via?: { local: boolean } | undefined;
}

/** Zen-Pas: la respuesta `id` no debe ir a la voz de un proveedor. */
export function respuestaLoboSinNube(mensajes: readonly MensajeLoboLectura[], id: number): boolean {
  let docs = false;
  for (const m of mensajes) {
    if (m.rol === 'usuario' && conDocumentos(m)) docs = true;
    if (m.id === id) {
      // Las respuestas fijas las escribe la interfaz: no citan ningún documento.
      if (m.fija) return false;
      return docs && m.via?.local !== false;
    }
  }
  return docs;
}

/** Modo «Hablar»: hay documentos en la conversación o esperando a enviarse con la pregunta. */
export function conversacionConDocumentos(
  mensajes: readonly MensajeConDocumentos[],
  pendientes: number,
): boolean {
  return pendientes > 0 || mensajes.some(conDocumentos);
}
