import { NOMBRES_IDIOMA_IA } from '../lobo/asistente';
import { MAX_PASOS, RecorridoSchema, type Recorrido } from './tipos';

/**
 * «Generar con IA» y «Probar con IA»: todo lo que NO necesita el motor del Chat ni el navegador vive
 * aquí, puro y probable sin red. El modelo nunca decide la forma: emite texto, y WolfCore lo valida
 * contra la lista CERRADA de pasos (`RecorridoSchema`) antes de aceptarlo. Una credencial jamás se
 * guarda en claro: el servicio pasa los campos sensibles a referencia (ver `construir.ts`).
 */

/** Tope de la descripción en lenguaje natural que la persona escribe. */
export const MAX_DESCRIPCION_RECORRIDO_IA = 2000;

/** Instrucción de sistema para «Generar con IA»: describe la gramática cerrada y las reglas. */
export function sistemaGenerarRecorrido(origen: string, idioma: string): string {
  const nombre = NOMBRES_IDIOMA_IA[idioma] ?? 'English';
  return [
    'You turn a plain-language description of a user flow into a WolfCore "recorrido": a short,',
    "repeatable functional smoke test that WolfCore replays headless against the person's OWN local",
    'development website. You never run anything yourself; you only write the steps.',
    `The site is at ${origen || 'the local origin'}. Every route is RELATIVE and same-origin: it`,
    'MUST start with "/" (for example "/login"). Never use an absolute URL, a "//host" form or any',
    'scheme such as http:, file: or javascript:.',
    'Reply with ONE fenced ```json code block and nothing else inside it but a JSON array of steps.',
    'Each step is EXACTLY one of these shapes (no other keys, no other "tipo"):',
    '  {"tipo":"ir","ruta":"/path"}                         navigate to a route',
    '  {"tipo":"pulsar","objetivo":"Visible button text"}   click a button or link by its text, or a simple CSS selector',
    '  {"tipo":"escribir","campo":"Field label","valor":{"texto":"value"}}   type into a field',
    '  {"tipo":"verTexto","texto":"Text that must appear"}  assert the page shows this text',
    '  {"tipo":"verEstado","codigo":200}                    assert the current page HTTP status',
    '  {"tipo":"esperar","ms":500}                          wait up to 10000 ms',
    'NEVER write a real password, token, API key or any other credential. For a password, username',
    'or other secret field, still emit an "escribir" step but leave the value empty ({"texto":""}):',
    'WolfCore turns credential fields into a private reference the person fills in before running.',
    `Keep it short and realistic (at most ${MAX_PASOS} steps). Put any explanation OUTSIDE the code`,
    `block, in ${nombre}.`,
  ].join('\n');
}

/** Extrae el primer bloque cercado (```…```); null si no hay uno con contenido. */
export function extraerBloque(texto: string): string | null {
  const m = /```[^\n`]*\n([\s\S]*?)```/.exec(texto);
  if (!m) return null;
  const dentro = (m[1] ?? '').trim();
  return dentro === '' ? null : dentro;
}

export type RecorridoInterpretado =
  { ok: true; recorrido: Recorrido } | { ok: false; motivo: 'sinJson' | 'invalido' };

/**
 * Convierte la respuesta del modelo en un recorrido validado. Acepta un array de pasos o un objeto
 * `{ pasos: [...] }`. El nombre y el origen los pone WolfCore (no el modelo). Devuelve el recorrido
 * con los valores TAL CUAL: el blindaje de las credenciales lo hace el servicio al guardarlo.
 */
export function interpretarRecorridoIa(
  texto: string,
  nombre: string,
  origen: string,
): RecorridoInterpretado {
  const bloque = extraerBloque(texto);
  if (bloque === null) return { ok: false, motivo: 'sinJson' };
  let datos: unknown;
  try {
    datos = JSON.parse(bloque);
  } catch {
    return { ok: false, motivo: 'sinJson' };
  }
  const pasos = Array.isArray(datos)
    ? datos
    : datos !== null &&
        typeof datos === 'object' &&
        Array.isArray((datos as { pasos?: unknown }).pasos)
      ? (datos as { pasos: unknown[] }).pasos
      : null;
  if (!pasos) return { ok: false, motivo: 'invalido' };
  const v = RecorridoSchema.safeParse({ nombre, origen, pasos: pasos.slice(0, MAX_PASOS) });
  if (!v.success) return { ok: false, motivo: 'invalido' };
  return { ok: true, recorrido: v.data };
}
