/**
 * Lectura acotada del cuerpo de una respuesta HTTP. Las consultas de «Mi red» esperan respuestas
 * diminutas: un servidor que mande de más no debe ocupar memoria ni gastar datos de la persona.
 */

/**
 * El cuerpo de la respuesta, o null si pasa de `max` bytes. En cuanto se supera el tope se corta
 * la descarga: nunca se guarda en memoria más de `max` bytes (más el último trozo recibido).
 */
export async function cuerpoAcotado(r: Response, max: number): Promise<Uint8Array | null> {
  const declarado = Number(r.headers.get('content-length'));
  if (Number.isFinite(declarado) && declarado > max) {
    await r.body?.cancel().catch(() => undefined);
    return null;
  }
  if (!r.body) return new Uint8Array(0);
  const lector = r.body.getReader();
  const trozos: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await lector.cancel().catch(() => undefined);
      return null;
    }
    trozos.push(value);
  }
  const todo = new Uint8Array(total);
  let pos = 0;
  for (const t of trozos) {
    todo.set(t, pos);
    pos += t.byteLength;
  }
  return todo;
}

/** El cuerpo como texto UTF-8, o null si pasa de `max` bytes. */
export async function textoAcotado(r: Response, max: number): Promise<string | null> {
  const cuerpo = await cuerpoAcotado(r, max);
  return cuerpo === null ? null : new TextDecoder().decode(cuerpo);
}
