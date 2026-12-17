/**
 * Modelos que «piensan» antes de contestar (17-dic): un Qwen 3.5 local puede gastar más de mil
 * tokens pensando un saludo, y la persona solo ve una espera larga. Para conversar se les pide que
 * contesten directo; «Pensar más» lo activa cuando la pregunta lo merece.
 *
 * Cada proveedor lo llama de otra forma y no todos los modelos lo admiten, así que:
 *  - solo se manda el campo a las familias que lo documentan;
 *  - si aun así lo rechaza (HTTP 400 o 422) sin haber escrito nada, se repite la petición sin él y
 *    se recuerda para no volver a perder ese viaje.
 * Los modelos que escriben su pensamiento dentro del texto (`<think>…</think>` al principio) lo
 * llevan quitado también durante el flujo.
 */
import { esErrorWolf } from '../errores';
import type { ClienteIa, OpcionesChatIa, RespuestaMensajeIa, TipoProveedorIa } from './proveedores';

/** Familias de las API compatibles con OpenAI que entienden `reasoning_effort`. */
const CON_ESFUERZO = /(?:^|\/)(?:gpt-oss|gpt-[5-9]|o[1345](?:-|$)|gemini-(?:[3-9]|flash|pro))/i;
const GEMINI_25 = /(?:^|\/)gemini-2\.5/i;
const GEMINI_3 = /(?:^|\/)gemini-(?:[3-9]|flash|pro)/i;

/** Los campos que se añaden al cuerpo de la petición (vacío = el modelo no los documenta). */
export function camposRazonar(
  tipo: TipoProveedorIa,
  modelo: string,
  razonar: boolean | undefined,
): Record<string, unknown> {
  if (razonar === undefined) return {};
  switch (tipo) {
    case 'ollama':
      // Ollama: gpt-oss solo entiende niveles; los demás, sí o no.
      return { think: /^gpt-oss/i.test(modelo) ? (razonar ? 'high' : 'low') : razonar };
    case 'gemini':
      if (GEMINI_25.test(modelo)) return { thinkingConfig: { thinkingBudget: razonar ? -1 : 0 } };
      if (GEMINI_3.test(modelo)) {
        return { thinkingConfig: { thinkingLevel: razonar ? 'high' : 'low' } };
      }
      return {};
    case 'anthropic':
      return {};
    default:
      if (GEMINI_25.test(modelo)) return { reasoning_effort: razonar ? 'high' : 'none' };
      return CON_ESFUERZO.test(modelo) ? { reasoning_effort: razonar ? 'high' : 'low' } : {};
  }
}

const ABRE = '<think>';
const CIERRA = '</think>';

/**
 * Quita el pensamiento escrito al principio de la respuesta. `pasar` recibe cada trozo y devuelve
 * lo que ya se puede enseñar; `fin`, lo que quedaba retenido.
 */
export function filtroPensamiento(): { pasar(t: string): string; fin(): string } {
  let estado: 'inicio' | 'dentro' | 'fuera' = 'inicio';
  let cola = '';
  return {
    pasar(t) {
      if (estado === 'fuera') return t;
      cola += t;
      if (estado === 'inicio') {
        const limpio = cola.trimStart();
        if (limpio.length < ABRE.length && ABRE.startsWith(limpio.toLowerCase())) return '';
        if (!limpio.toLowerCase().startsWith(ABRE)) {
          estado = 'fuera';
          const r = cola;
          cola = '';
          return r;
        }
        estado = 'dentro';
      }
      const i = cola.toLowerCase().indexOf(CIERRA);
      if (i < 0) return '';
      estado = 'fuera';
      const r = cola.slice(i + CIERRA.length).trimStart();
      cola = '';
      return r;
    },
    // Si nunca cerró, era pensamiento sin respuesta: no se enseña. Lo retenido del inicio, sí.
    fin: () => (estado === 'inicio' ? cola : ''),
  };
}

export function sinPensamiento(texto: string): string {
  const f = filtroPensamiento();
  return f.pasar(texto) + f.fin();
}

/** Parejas proveedor+modelo que rechazaron el campo en esta sesión. */
const rechazados = new Set<string>();
/** Solo pruebas. */
export const olvidarRechazados = (): void => rechazados.clear();

const rechazoDeForma = (e: unknown): boolean =>
  esErrorWolf(e) &&
  e.codigo === 'ia.respuesta_rara' &&
  (e.datos?.['estado'] === 400 || e.datos?.['estado'] === 422);

/** Envuelve un cliente: reintento sin el campo de razonar y pensamiento fuera del texto. */
export function conRazonamiento(
  cliente: ClienteIa,
  base: string,
  tipo: TipoProveedorIa,
): ClienteIa {
  return {
    modelos: (clave, o) => cliente.modelos(clave, o),
    async mensaje(clave, modelo, texto, o) {
      const r = await cliente.mensaje(clave, modelo, texto, o);
      return { ...r, texto: sinPensamiento(r.texto) };
    },
    async chat(clave, modelo, mensajes, o) {
      const llave = `${base}|${modelo}|${String(o?.razonar)}`;
      let escribio = false;
      const pedir = async (op: OpcionesChatIa | undefined): Promise<RespuestaMensajeIa> => {
        const f = filtroPensamiento();
        const avisar = op?.alTexto;
        const emitir = (t: string): void => {
          if (t !== '') avisar?.(t);
        };
        const r = await cliente.chat(clave, modelo, mensajes, {
          ...op,
          ...(avisar
            ? {
                alTexto: (t: string) => {
                  escribio = true;
                  emitir(f.pasar(t));
                },
              }
            : {}),
        });
        emitir(f.fin());
        return { ...r, texto: sinPensamiento(r.texto) };
      };
      const sinCampo = (): OpcionesChatIa => {
        const resto: OpcionesChatIa = { ...o };
        delete resto.razonar;
        return resto;
      };
      const lleva = Object.keys(camposRazonar(tipo, modelo, o?.razonar)).length > 0;
      if (!lleva || rechazados.has(llave)) return await pedir(sinCampo());
      try {
        return await pedir(o);
      } catch (e) {
        // Un fallo a mitad de la respuesta no es un rechazo del campo: repetir duplicaría el texto.
        if (escribio || !rechazoDeForma(e) || o?.senal?.aborted) throw e;
        const r = await pedir(sinCampo());
        rechazados.add(llave);
        return r;
      }
    },
  };
}
