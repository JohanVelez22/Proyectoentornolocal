import { pedirFlujoIa } from './flujo';
import { errorEnFlujo, forma, numero, objeto, pedirJsonIa } from './http';
import {
  esModeloGratis,
  ordenarModelos,
  validarModeloIa,
  type ClienteIa,
  type ContextoCliente,
  type MensajeChatIa,
  type ModeloIa,
} from './proveedores';
import { camposRazonar } from './razonamiento';

/**
 * OpenAI y compatibles (Hermes de Nous Research, OpenRouter, Groq, Mistral, DeepSeek, LM
 * Studio): `GET {base}/models` y `POST {base}/chat/completions` con `Authorization: Bearer`.
 */
/** Un turno al formato de OpenAI: con imágenes, `content` pasa a ser una lista de partes. */
function aOpenAi(m: MensajeChatIa): { role: string; content: unknown } {
  const role = m.rol === 'usuario' ? 'user' : 'assistant';
  if (!m.imagenes?.length) return { role, content: m.texto };
  return {
    role,
    content: [
      ...(m.texto ? [{ type: 'text', text: m.texto }] : []),
      ...m.imagenes.map((i) => ({
        type: 'image_url',
        image_url: { url: `data:${i.tipo};base64,${i.base64}` },
      })),
    ],
  };
}

export function clienteOpenAi(ctx: ContextoCliente): ClienteIa {
  const cabeceras = (clave: string | null): Record<string, string> =>
    clave ? { authorization: `Bearer ${clave}` } : {};
  return {
    async modelos(clave, o) {
      const k = ctx.exigirClave(clave);
      const d = objeto(
        await pedirJsonIa({
          tipo: ctx.tipo,
          url: `${ctx.base}/models`,
          metodo: 'GET',
          cabeceras: cabeceras(k),
          clave: k,
          ...(o?.senal ? { senal: o.senal } : {}),
          plazoMs: ctx.plazoMs,
          fetchImpl: ctx.fetchImpl,
        }),
      );
      if (!d || !Array.isArray(d.data)) throw forma();
      const lista: ModeloIa[] = [];
      for (const m of d.data) {
        const o = objeto(m);
        const id = o?.id;
        if (typeof id !== 'string' || !id) continue;
        const precio = objeto(o?.pricing);
        const gratis = esModeloGratis({
          id,
          pricing: {
            ...(typeof precio?.prompt === 'string' ? { prompt: precio.prompt } : {}),
            ...(typeof precio?.completion === 'string' ? { completion: precio.completion } : {}),
          },
        });
        lista.push({ id, nombre: id, ...(gratis ? { gratis } : {}) });
      }
      return ordenarModelos(lista);
    },

    async mensaje(clave, modelo, texto, o) {
      validarModeloIa(modelo);
      const k = ctx.exigirClave(clave);
      const max = ctx.maxTokens(o);
      // Los modelos nuevos de OpenAI rechazan max_tokens; los compatibles solo conocen ese.
      const limite = ctx.tipo === 'openai' ? { max_completion_tokens: max } : { max_tokens: max };
      const d = objeto(
        await pedirJsonIa({
          tipo: ctx.tipo,
          url: `${ctx.base}/chat/completions`,
          metodo: 'POST',
          cabeceras: cabeceras(k),
          cuerpo: {
            model: modelo,
            messages: [
              ...(o?.sistema ? [{ role: 'system', content: o.sistema }] : []),
              { role: 'user', content: texto },
            ],
            ...limite,
          },
          clave: k,
          ...(o?.senal ? { senal: o.senal } : {}),
          plazoMs: ctx.plazoMs,
          fetchImpl: ctx.fetchImpl,
        }),
      );
      const eleccion = Array.isArray(d?.choices) ? objeto(d.choices[0]) : null;
      if (!eleccion) throw forma();
      const contenido = objeto(eleccion.message)?.content;
      const uso = objeto(d?.usage);
      const entrada = numero(uso?.prompt_tokens);
      const salida = numero(uso?.completion_tokens);
      return {
        texto: typeof contenido === 'string' ? contenido : '',
        ...(entrada !== undefined && salida !== undefined ? { tokens: { entrada, salida } } : {}),
      };
    },

    async chat(clave, modelo, mensajes, o) {
      validarModeloIa(modelo);
      const k = ctx.exigirClave(clave);
      const max = ctx.maxTokens(o);
      const limite = ctx.tipo === 'openai' ? { max_completion_tokens: max } : { max_tokens: max };
      let texto = '';
      let cortada = false;
      let entrada: number | undefined;
      let salida: number | undefined;
      await pedirFlujoIa({
        tipo: ctx.tipo,
        url: `${ctx.base}/chat/completions`,
        formato: 'sse',
        cabeceras: cabeceras(k),
        cuerpo: {
          model: modelo,
          messages: [
            ...(o?.sistema ? [{ role: 'system', content: o.sistema }] : []),
            ...mensajes.map(aOpenAi),
          ],
          stream: true,
          // Solo OpenAI garantiza entender `stream_options`; los compatibles pueden rechazarlo.
          ...(ctx.tipo === 'openai' ? { stream_options: { include_usage: true } } : {}),
          ...limite,
          ...camposRazonar(ctx.tipo, modelo, o?.razonar),
        },
        clave: k,
        ...(o?.senal ? { senal: o.senal } : {}),
        plazoMs: ctx.plazoMs,
        ...(o?.plazoInicialMs ? { plazoInicialMs: o.plazoInicialMs } : {}),
        fetchImpl: ctx.fetchImpl,
        alDato: (dato) => {
          const d = objeto(dato);
          if (d?.error !== undefined && d.error !== null) throw errorEnFlujo(d.error, ctx.tipo, k);
          const eleccion = Array.isArray(d?.choices) ? objeto(d.choices[0]) : null;
          if (eleccion) {
            const parte = objeto(eleccion.delta)?.content ?? objeto(eleccion.message)?.content;
            if (typeof parte === 'string' && parte !== '') {
              texto += parte;
              o?.alTexto?.(parte);
            }
            if (eleccion.finish_reason === 'length') cortada = true;
          }
          const uso = objeto(d?.usage);
          entrada = numero(uso?.prompt_tokens) ?? entrada;
          salida = numero(uso?.completion_tokens) ?? salida;
        },
      });
      return {
        texto,
        ...(entrada !== undefined && salida !== undefined ? { tokens: { entrada, salida } } : {}),
        ...(cortada ? { cortada } : {}),
      };
    },
  };
}
