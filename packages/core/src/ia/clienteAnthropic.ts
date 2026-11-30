import { pedirFlujoIa } from './flujo';
import { errorEnFlujo, forma, numero, objeto, pedirJsonIa } from './http';
import {
  ordenarModelos,
  validarModeloIa,
  type ClienteIa,
  type ContextoCliente,
  type MensajeChatIa,
  type ModeloIa,
} from './proveedores';

/** Versión de la API de Anthropic que se envía en `anthropic-version`. */
export const VERSION_ANTHROPIC = '2023-06-01';

/** Un turno al formato de Anthropic: las imágenes van antes del texto, en base64. */
function aAnthropic(m: MensajeChatIa): { role: string; content: unknown } {
  const role = m.rol === 'usuario' ? 'user' : 'assistant';
  if (!m.imagenes?.length) return { role, content: m.texto };
  return {
    role,
    content: [
      ...m.imagenes.map((i) => ({
        type: 'image',
        source: { type: 'base64', media_type: i.tipo, data: i.base64 },
      })),
      ...(m.texto ? [{ type: 'text', text: m.texto }] : []),
    ],
  };
}

/** Anthropic: `GET /v1/models` y `POST /v1/messages` con `x-api-key` y `anthropic-version`. */
export function clienteAnthropic(ctx: ContextoCliente): ClienteIa {
  const cabeceras = (clave: string | null): Record<string, string> => ({
    ...(clave ? { 'x-api-key': clave } : {}),
    'anthropic-version': VERSION_ANTHROPIC,
  });
  return {
    async modelos(clave, o) {
      const k = ctx.exigirClave(clave);
      const d = objeto(
        await pedirJsonIa({
          tipo: ctx.tipo,
          url: `${ctx.base}/v1/models?limit=1000`,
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
        const x = objeto(m);
        if (typeof x?.id !== 'string' || !x.id) continue;
        const nombre = typeof x.display_name === 'string' && x.display_name ? x.display_name : x.id;
        lista.push({ id: x.id, nombre });
      }
      return ordenarModelos(lista);
    },

    async mensaje(clave, modelo, texto, o) {
      validarModeloIa(modelo);
      const k = ctx.exigirClave(clave);
      const d = objeto(
        await pedirJsonIa({
          tipo: ctx.tipo,
          url: `${ctx.base}/v1/messages`,
          metodo: 'POST',
          cabeceras: cabeceras(k),
          cuerpo: {
            model: modelo,
            max_tokens: ctx.maxTokens(o),
            ...(o?.sistema ? { system: o.sistema } : {}),
            messages: [{ role: 'user', content: texto }],
          },
          clave: k,
          ...(o?.senal ? { senal: o.senal } : {}),
          plazoMs: ctx.plazoMs,
          fetchImpl: ctx.fetchImpl,
        }),
      );
      if (!d || !Array.isArray(d.content)) throw forma();
      const partes = d.content
        .map((p) => objeto(p))
        .filter((p) => p?.type === 'text' && typeof p.text === 'string')
        .map((p) => p!.text as string);
      const uso = objeto(d.usage);
      const entrada = numero(uso?.input_tokens);
      const salida = numero(uso?.output_tokens);
      return {
        texto: partes.join(''),
        ...(entrada !== undefined && salida !== undefined ? { tokens: { entrada, salida } } : {}),
      };
    },

    async chat(clave, modelo, mensajes, o) {
      validarModeloIa(modelo);
      const k = ctx.exigirClave(clave);
      let texto = '';
      let cortada = false;
      let entrada: number | undefined;
      let salida: number | undefined;
      const agregar = (t: unknown): void => {
        if (typeof t === 'string' && t !== '') {
          texto += t;
          o?.alTexto?.(t);
        }
      };
      await pedirFlujoIa({
        tipo: ctx.tipo,
        url: `${ctx.base}/v1/messages`,
        formato: 'sse',
        cabeceras: cabeceras(k),
        cuerpo: {
          model: modelo,
          max_tokens: ctx.maxTokens(o),
          stream: true,
          ...(o?.sistema ? { system: o.sistema } : {}),
          messages: mensajes.map(aAnthropic),
        },
        clave: k,
        ...(o?.senal ? { senal: o.senal } : {}),
        plazoMs: ctx.plazoMs,
        ...(o?.plazoInicialMs ? { plazoInicialMs: o.plazoInicialMs } : {}),
        fetchImpl: ctx.fetchImpl,
        alDato: (dato) => {
          const d = objeto(dato);
          if (d?.type === 'error') throw errorEnFlujo(d.error ?? d, ctx.tipo, k);
          if (d?.type === 'content_block_delta') {
            const delta = objeto(d.delta);
            if (delta?.type === 'text_delta') agregar(delta.text);
          } else if (d?.type === 'message_start') {
            entrada = numero(objeto(objeto(d.message)?.usage)?.input_tokens) ?? entrada;
          } else if (d?.type === 'message_delta') {
            if (objeto(d.delta)?.stop_reason === 'max_tokens') cortada = true;
            salida = numero(objeto(d.usage)?.output_tokens) ?? salida;
          } else if (Array.isArray(d?.content)) {
            // El proveedor no hizo flujo: el mensaje entero.
            for (const p of d.content) {
              const x = objeto(p);
              if (x?.type === 'text') agregar(x.text);
            }
            if (d.stop_reason === 'max_tokens') cortada = true;
            const uso = objeto(d.usage);
            entrada = numero(uso?.input_tokens) ?? entrada;
            salida = numero(uso?.output_tokens) ?? salida;
          }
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
