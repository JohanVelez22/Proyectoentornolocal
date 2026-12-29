import { ErrorWolf } from '../errores';
import { errorIa } from './errores';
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
import { camposRazonar } from './razonamiento';

/** `models/gemini-x` → `gemini-x`; sin barras ni `..` (no puede armar otra ruta). */
function idModelo(modelo: string): string {
  validarModeloIa(modelo);
  const id = modelo.replace(/^models\//, '');
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/.test(id) || id.includes('..')) {
    throw errorIa('ia.modelo_invalido');
  }
  return id;
}

const RECHAZOS = new Set([
  'SAFETY',
  'RECITATION',
  'BLOCKLIST',
  'PROHIBITED_CONTENT',
  'SPII',
  'IMAGE_SAFETY',
]);

/** Gemini contesta 200 y sin texto cuando sus filtros paran la pregunta o la respuesta. */
function rechazada(
  d: Record<string, unknown> | null,
  candidato: Record<string, unknown> | null,
): boolean {
  return (
    typeof objeto(d?.promptFeedback)?.blockReason === 'string' ||
    RECHAZOS.has(String(candidato?.finishReason))
  );
}
const respuestaBloqueada = (): ErrorWolf =>
  new ErrorWolf('ia.bloqueada', 'El proveedor bloqueó la respuesta por sus filtros de contenido.');

/** Un turno al formato de Gemini: el rol del modelo se llama `model` y las imágenes van en `inlineData`. */
function aGemini(m: MensajeChatIa): { role: string; parts: unknown[] } {
  return {
    role: m.rol === 'usuario' ? 'user' : 'model',
    parts: [
      ...(m.imagenes ?? []).map((i) => ({ inlineData: { mimeType: i.tipo, data: i.base64 } })),
      ...(m.texto ? [{ text: m.texto }] : []),
    ],
  };
}

/**
 * Google Gemini: `GET /v1beta/models` y `POST /v1beta/models/{modelo}:generateContent`. La
 * clave va SIEMPRE en la cabecera `x-goog-api-key`, nunca como `?key=` en la URL.
 */
export function clienteGemini(ctx: ContextoCliente): ClienteIa {
  const cabeceras = (clave: string | null): Record<string, string> =>
    clave ? { 'x-goog-api-key': clave } : {};
  return {
    async modelos(clave, o) {
      const k = ctx.exigirClave(clave);
      const d = objeto(
        await pedirJsonIa({
          tipo: ctx.tipo,
          url: `${ctx.base}/v1beta/models?pageSize=1000`,
          metodo: 'GET',
          cabeceras: cabeceras(k),
          clave: k,
          ...(o?.senal ? { senal: o.senal } : {}),
          plazoMs: ctx.plazoMs,
          fetchImpl: ctx.fetchImpl,
        }),
      );
      if (!d || !Array.isArray(d.models)) throw forma();
      const lista: ModeloIa[] = [];
      for (const m of d.models) {
        const x = objeto(m);
        if (typeof x?.name !== 'string') continue;
        const metodos = x.supportedGenerationMethods;
        // Solo los que generan texto (no los de embeddings).
        if (Array.isArray(metodos) && !metodos.includes('generateContent')) continue;
        const id = x.name.replace(/^models\//, '');
        if (!id) continue;
        const nombre = typeof x.displayName === 'string' && x.displayName ? x.displayName : id;
        lista.push({ id, nombre });
      }
      return ordenarModelos(lista);
    },

    async mensaje(clave, modelo, texto, o) {
      const id = idModelo(modelo);
      const k = ctx.exigirClave(clave);
      const d = objeto(
        await pedirJsonIa({
          tipo: ctx.tipo,
          url: `${ctx.base}/v1beta/models/${id}:generateContent`,
          metodo: 'POST',
          cabeceras: cabeceras(k),
          cuerpo: {
            ...(o?.sistema ? { systemInstruction: { parts: [{ text: o.sistema }] } } : {}),
            contents: [{ role: 'user', parts: [{ text: texto }] }],
            generationConfig: { maxOutputTokens: ctx.maxTokens(o) },
          },
          clave: k,
          ...(o?.senal ? { senal: o.senal } : {}),
          plazoMs: ctx.plazoMs,
          fetchImpl: ctx.fetchImpl,
        }),
      );
      if (!d || !Array.isArray(d.candidates)) throw forma();
      const partes = objeto(objeto(d.candidates[0])?.content)?.parts;
      const textoRespuesta = Array.isArray(partes)
        ? partes
            .map((p) => objeto(p)?.text)
            .filter((t): t is string => typeof t === 'string')
            .join('')
        : '';
      const candidatos = d.candidates;
      if (
        textoRespuesta === '' &&
        rechazada(d, Array.isArray(candidatos) ? objeto(candidatos[0]) : null)
      )
        throw respuestaBloqueada();
      const uso = objeto(d.usageMetadata);
      const entrada = numero(uso?.promptTokenCount);
      const salida = numero(uso?.candidatesTokenCount);
      return {
        texto: textoRespuesta,
        ...(entrada !== undefined && salida !== undefined ? { tokens: { entrada, salida } } : {}),
      };
    },

    async chat(clave, modelo, mensajes, o) {
      const id = idModelo(modelo);
      const k = ctx.exigirClave(clave);
      let texto = '';
      let cortada = false;
      let bloqueada = false;
      let entrada: number | undefined;
      let salida: number | undefined;
      await pedirFlujoIa({
        tipo: ctx.tipo,
        url: `${ctx.base}/v1beta/models/${id}:streamGenerateContent?alt=sse`,
        formato: 'sse',
        cabeceras: cabeceras(k),
        cuerpo: {
          ...(o?.sistema ? { systemInstruction: { parts: [{ text: o.sistema }] } } : {}),
          contents: mensajes.map(aGemini),
          generationConfig: {
            maxOutputTokens: ctx.maxTokens(o),
            ...camposRazonar(ctx.tipo, id, o?.razonar),
          },
        },
        clave: k,
        ...(o?.senal ? { senal: o.senal } : {}),
        plazoMs: ctx.plazoMs,
        ...(o?.plazoInicialMs ? { plazoInicialMs: o.plazoInicialMs } : {}),
        fetchImpl: ctx.fetchImpl,
        alDato: (dato) => {
          const d = objeto(dato);
          if (d?.error !== undefined && d.error !== null) throw errorEnFlujo(d.error, ctx.tipo, k);
          const candidato = Array.isArray(d?.candidates) ? objeto(d.candidates[0]) : null;
          const partes = objeto(candidato?.content)?.parts;
          if (Array.isArray(partes)) {
            for (const p of partes) {
              const t = objeto(p)?.text;
              if (typeof t === 'string' && t !== '') {
                texto += t;
                o?.alTexto?.(t);
              }
            }
          }
          if (candidato?.finishReason === 'MAX_TOKENS') cortada = true;
          if (rechazada(d, candidato)) bloqueada = true;
          const uso = objeto(d?.usageMetadata);
          entrada = numero(uso?.promptTokenCount) ?? entrada;
          salida = numero(uso?.candidatesTokenCount) ?? salida;
        },
      });
      if (texto === '' && bloqueada) throw respuestaBloqueada();
      return {
        texto,
        ...(entrada !== undefined && salida !== undefined ? { tokens: { entrada, salida } } : {}),
        ...(cortada ? { cortada } : {}),
      };
    },
  };
}
