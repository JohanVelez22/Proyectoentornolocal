import { z } from 'zod';
import { IDS_AGENTE, type IdAgente } from '../agentes/idsAgente';
import { esErrorWolf, type CodigoError, type DatosErrorWolf } from '../errores';
import type { TipoImagenChat } from '../chat/limites';
import { clienteAnthropic } from './clienteAnthropic';
import { clienteGemini } from './clienteGemini';
import { clienteOpenAi } from './clienteOpenAi';
import { errorIa } from './errores';
import { PLAZO_IA_MS, type FetchIa } from './http';
import { clienteIaOllama } from './ollama';
import { conRazonamiento } from './razonamiento';
import { envolverUsoIa, type OpcionesUsoIa } from './usoIa';

export const TIPOS_PROVEEDOR_IA = [
  'ollama',
  'hermes',
  'gemini',
  'openai',
  'anthropic',
  'compatible',
] as const;
export type TipoProveedorIa = (typeof TIPOS_PROVEEDOR_IA)[number];

/**
 * Configuración NO secreta de un proveedor (va en config.json). La clave vive solo en el
 * almacén de secretos del proceso principal, con el id `ia:<id>`.
 */
export interface ConfigProveedorIa {
  id: string;
  tipo: TipoProveedorIa;
  nombre: string;
  /** null = la URL por defecto del tipo (un `compatible` siempre necesita una). */
  urlBase: string | null;
  /** Modelo por defecto (para el .env, los agentes y el mensaje de prueba). */
  modelo: string | null;
}

/** URL base de cada tipo cuando `urlBase` es null. */
export const URL_BASE_POR_DEFECTO: Record<TipoProveedorIa, string | null> = {
  ollama: 'http://127.0.0.1:11434',
  hermes: 'https://inference-api.nousresearch.com/v1',
  gemini: 'https://generativelanguage.googleapis.com',
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com',
  compatible: null,
};

/** URL de la API compatible con OpenAI del servidor local de LM Studio (su puerto por omisión). */
export const URL_LMSTUDIO = 'http://127.0.0.1:1234/v1';

/** Proveedor compatible con OpenAI que se ofrece ya relleno (la URL se puede cambiar). */
export interface PresetCompatible {
  nombre: string;
  urlBase: string;
  /** Documentación oficial donde se confirmó la URL base. */
  documentacion: string;
  /** Ofrece modelos gratuitos (se muestra el filtro "Solo gratuitos"). */
  gratis?: boolean;
}

/**
 * Proveedores compatibles con OpenAI. Kilo, OmniRoute y FreeLLMAPI se verificaron en su
 * documentación oficial (D2); los dos últimos corren en el equipo del usuario, así que se usa
 * 127.0.0.1 (equivale al `localhost` de su documentación) y el puerto por defecto.
 */
export const PRESETS_COMPATIBLES: readonly PresetCompatible[] = [
  {
    nombre: 'OpenRouter',
    urlBase: 'https://openrouter.ai/api/v1',
    documentacion: 'https://openrouter.ai/docs/api-reference/overview',
    gratis: true,
  },
  {
    nombre: 'NVIDIA',
    urlBase: 'https://integrate.api.nvidia.com/v1',
    documentacion: 'https://build.nvidia.com/',
  },
  {
    nombre: 'Groq',
    urlBase: 'https://api.groq.com/openai/v1',
    documentacion: 'https://console.groq.com/docs/openai',
    gratis: true,
  },
  {
    nombre: 'Mistral',
    urlBase: 'https://api.mistral.ai/v1',
    // 16-dic-2026: su API ya no tiene uso gratuito (hace falta prepago o un plan Pro o Team).
    documentacion: 'https://docs.mistral.ai/api/',
  },
  {
    nombre: 'Google Gemini',
    urlBase: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    documentacion: 'https://aistudio.google.com/docs/openai',
    gratis: true,
  },
  {
    nombre: 'Cerebras',
    urlBase: 'https://api.cerebras.ai/v1',
    // 16-dic-2026: da 5 USD de crédito de prueba (30 días) tras añadir un método de pago.
    documentacion: 'https://inference-docs.cerebras.ai/resources/openai',
  },
  {
    nombre: 'Hugging Face',
    urlBase: 'https://router.huggingface.co/v1',
    documentacion: 'https://huggingface.co/docs/inference-providers/index',
  },
  {
    // La dirección lleva el identificador de la cuenta: hay que sustituir ID_DE_CUENTA.
    nombre: 'Cloudflare Workers AI',
    urlBase: 'https://api.cloudflare.com/client/v4/accounts/ID_DE_CUENTA/ai/v1',
    documentacion:
      'https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/',
    gratis: true,
  },
  {
    // P11: capa gratuita (sin método de pago enlazado) con su propia clave; dirección de su
    // documentación oficial (docs.sambanova.ai/docs/en/get-started/api-keys-urls, 16-dic-2026).
    nombre: 'SambaNova',
    urlBase: 'https://api.sambanova.ai/v1',
    documentacion: 'https://docs.sambanova.ai/',
    gratis: true,
  },
  {
    // P11: la clave de prueba de Cohere es gratuita (20 peticiones por minuto y 1000 llamadas al
    // mes, según docs.cohere.com/docs/rate-limits el 16-dic-2026); API de compatibilidad con OpenAI.
    nombre: 'Cohere',
    urlBase: 'https://api.cohere.ai/compatibility/v1',
    documentacion: 'https://docs.cohere.com/docs/compatibility-api',
    gratis: true,
  },
  {
    nombre: 'DeepSeek',
    urlBase: 'https://api.deepseek.com/v1',
    documentacion: 'https://api-docs.deepseek.com/',
  },
  {
    // Ollama habla el protocolo de OpenAI en su propio puerto (la IA local de WolfCore Dev lo usa
    // por su API nativa; esta plantilla es para quien lo quiere como un proveedor más).
    nombre: 'Ollama',
    urlBase: 'http://127.0.0.1:11434/v1',
    documentacion: 'https://docs.ollama.com/api/openai-compatibility',
    gratis: true,
  },
  {
    nombre: 'LM Studio',
    urlBase: URL_LMSTUDIO,
    documentacion: 'https://lmstudio.ai/docs/app/api/endpoints/openai',
  },
  {
    nombre: 'Kilo',
    urlBase: 'https://ai-gateway.kilo.ai/api/v1',
    documentacion: 'https://kilo.ai/docs/gateway/api-reference',
    gratis: true,
  },
  {
    nombre: 'OmniRoute',
    urlBase: 'http://127.0.0.1:20128/v1',
    documentacion: 'https://github.com/cheaper-inference/OmniRoute',
    gratis: true,
  },
  {
    nombre: 'FreeLLMAPI',
    urlBase: 'http://127.0.0.1:3001/v1',
    documentacion: 'https://github.com/tashfeenahmed/freellmapi',
    gratis: true,
  },
];

/**
 * ¿Es gratuito? Sufijo `:free` (OpenRouter) o precio cero de entrada y de salida cuando el
 * proveedor publica `pricing` con cadenas numéricas.
 */
export function esModeloGratis(m: {
  id: string;
  pricing?: { prompt?: string; completion?: string };
}): boolean {
  if (m.id.endsWith(':free')) return true;
  const cero = (x: unknown): boolean => typeof x === 'string' && x.trim() !== '' && Number(x) === 0;
  return cero(m.pricing?.prompt) && cero(m.pricing?.completion);
}

/** Tipos que no funcionan sin clave (Ollama y los compatibles locales sí). */
export const TIPOS_CON_CLAVE: ReadonlySet<TipoProveedorIa> = new Set([
  'hermes',
  'gemini',
  'openai',
  'anthropic',
]);

export const ID_PROVEEDOR_IA = /^[a-z0-9][a-z0-9-]{0,39}$/;
/** Nombres de modelo: los de OpenRouter llevan `/` y `:` (`meta-llama/llama-3:free`). */
const NOMBRE_MODELO = /^[A-Za-z0-9][A-Za-z0-9._:@/+-]{0,199}$/;

// Solo IPs de bucle local: `localhost` puede apuntar a otro sitio (archivo hosts, proxies).
const HOSTS_LOCALES = new Set(['127.0.0.1', '[::1]']);

/**
 * Valida una URL base: `https://`, o `http://` solo hacia 127.0.0.1 o [::1] (LM Studio,
 * Ollama). Sin usuario ni clave, sin consulta ni fragmento. El error nunca repite la URL.
 */
export function validarUrlBase(url: string): void {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw errorIa('ia.url_invalida');
  }
  const local = HOSTS_LOCALES.has(u.hostname.toLowerCase());
  if (
    (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) ||
    u.username !== '' ||
    u.password !== '' ||
    u.search !== '' ||
    u.hash !== '' ||
    url.includes('@') ||
    /[\s\\]/.test(url)
  ) {
    throw errorIa('ia.url_invalida');
  }
}

/** URL base efectiva (sin barra final), ya validada. */
export function urlBaseDe(c: ConfigProveedorIa): string {
  const url = c.urlBase ?? URL_BASE_POR_DEFECTO[c.tipo];
  if (!url) throw errorIa('ia.url_invalida');
  validarUrlBase(url);
  return url.replace(/\/+$/, '');
}

export function validarModeloIa(modelo: string): void {
  if (typeof modelo !== 'string' || !NOMBRE_MODELO.test(modelo) || modelo.includes('..')) {
    throw errorIa('ia.modelo_invalido');
  }
}

export const ConfigProveedorIaSchema = z
  .object({
    id: z.string().regex(ID_PROVEEDOR_IA),
    tipo: z.enum(TIPOS_PROVEEDOR_IA),
    nombre: z.string().trim().min(1).max(60),
    urlBase: z.string().max(500).nullable().default(null),
    modelo: z.string().max(200).nullable().default(null),
  })
  .refine((c) => {
    try {
      urlBaseDe(c);
      if (c.modelo !== null) validarModeloIa(c.modelo);
      return true;
    } catch {
      return false;
    }
  });

export const ESTRATEGIAS_COMBO = ['prioridad', 'rapida', 'rotacion'] as const;

/** Proveedores de respaldo que admite un combo. */
export const MAX_RESPALDOS_COMBO = 3;
/** Tope de combos guardados. */
export const MAX_COMBOS_IA = 50;
/** Ids de agente (`claude-code`...): el núcleo vuelve a comprobar que existan. */
export const ID_AGENTE_COMBO = /^[a-z][a-z0-9-]{1,31}$/;

/**
 * Un combo agrupa proveedor, modelo y agente. Solo ids y nombres: nunca una clave (los campos de
 * más se quitan al leer).
 */
export const ComboIaSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
    nombre: z.string().trim().min(1).max(60),
    proveedorId: z.string().regex(ID_PROVEEDOR_IA),
    modelo: z.string().max(200).nullable().default(null),
    agente: z
      .enum(IDS_AGENTE as readonly [IdAgente, ...IdAgente[]])
      .nullable()
      .default(null),
    /** Proveedores de respaldo, en orden: se prueban si el anterior falla (hasta 3). */
    respaldos: z.array(z.string().regex(ID_PROVEEDOR_IA)).max(MAX_RESPALDOS_COMBO).default([]),
    /**
     * Cómo se ordena la cadena (G2j): `prioridad` (el orden dado), `rapida` (la de menor latencia
     * medida) o `rotacion` (empieza por uno distinto cada vez).
     */
    estrategia: z.enum(ESTRATEGIAS_COMBO).default('prioridad'),
    /** Segundos que se espera a cada proveedor antes de pasar al siguiente (respaldo por cuelgue). */
    plazoSeg: z.number().int().min(3).max(60).default(20),
    /** Tope en segundos de toda la cadena. */
    topeSeg: z.number().int().min(10).max(180).default(45),
  })
  .refine((c) => {
    try {
      if (c.modelo !== null) validarModeloIa(c.modelo);
      return (
        new Set(c.respaldos).size === c.respaldos.length && !c.respaldos.includes(c.proveedorId)
      );
    } catch {
      return false;
    }
  });
export type ComboIa = z.output<typeof ComboIaSchema>;

/** Lista de config.json: lo inválido o repetido se descarta sin perder lo demás. */
function listaValida<T>(esquema: z.ZodType<T>, clave: (x: T) => string, max?: number) {
  return z
    .array(z.unknown())
    .catch([])
    .default([])
    .transform((lista) => {
      const vistos = new Set<string>();
      const salida: T[] = [];
      for (const x of lista) {
        const r = esquema.safeParse(x);
        if (!r.success || vistos.has(clave(r.data))) continue;
        if (max !== undefined && salida.length >= max) break;
        vistos.add(clave(r.data));
        salida.push(r.data);
      }
      return salida;
    });
}

/**
 * `ia` de config.json. Un proveedor o un combo inválido (tipo desconocido, id o URL base no
 * válidos) se descarta sin perder los demás ni el resto de la configuración; los campos de más
 * (como una clave pegada por error) se quitan y el elemento se conserva sin ellos.
 */
export const ConfigIaSchema = z
  .object({
    proveedores: listaValida(ConfigProveedorIaSchema, (p) => p.id),
    combos: listaValida(ComboIaSchema, (c) => c.id, MAX_COMBOS_IA),
  })
  .catch({ proveedores: [], combos: [] })
  .prefault({});

export interface ModeloIa {
  id: string;
  nombre: string;
  /** Solo si el proveedor lo permite saber (sufijo `:free` o precio cero). */
  gratis?: boolean;
}

export interface RespuestaMensajeIa {
  texto: string;
  tokens?: { entrada: number; salida: number };
  /** El proveedor cortó la respuesta por el tope de longitud (solo `chat`). */
  cortada?: boolean;
}

/** Una imagen adjunta: los bytes ya en base64 (sin el prefijo `data:`). */
export interface ImagenChatIa {
  tipo: TipoImagenChat;
  base64: string;
}

/** Un turno de una conversación. Los de `usuario` y `asistente` deben alternarse. */
export interface MensajeChatIa {
  rol: 'usuario' | 'asistente';
  texto: string;
  imagenes?: ImagenChatIa[];
}

export interface OpcionesChatIa {
  maxTokens?: number;
  senal?: AbortSignal;
  sistema?: string;
  /** Cada trozo de texto según llega (el flujo); sin él, solo se devuelve el total. */
  alTexto?: (trozo: string) => void;
  /** Espera hasta el primer dato; después manda el plazo del cliente (entre un trozo y el siguiente). */
  plazoInicialMs?: number;
  /**
   * P3b: ventana de contexto (tokens) que se pide a un Ollama cuando el mensaje lleva documentos
   * (`num_ctx`); los demás proveedores la ignoran (su ventana la fija el servicio o el modelo).
   */
  contextoTokens?: number;
  /**
   * Cuánto mantiene un Ollama el modelo cargado tras responder (`keep_alive`, p. ej. «15m»); los
   * demás proveedores lo ignoran.
   */
  keepAlive?: string;
  /**
   * `false`: contestar directo, sin pensar antes (lo rápido, para conversar); `true`: pensar más.
   * Sin él, lo que haga el modelo por omisión. Ver `razonamiento.ts`.
   */
  razonar?: boolean;
  /** Solo un Ollama: menos temperatura = respuestas más firmes y menos inventadas. */
  temperatura?: number;
}

export interface ClienteIa {
  /** Lista los modelos (no gasta tokens). */
  modelos(clave: string | null, o?: { senal?: AbortSignal }): Promise<ModeloIa[]>;
  /**
   * Un mensaje corto; `maxTokens` acota la respuesta (16 por defecto). `sistema` son las
   * instrucciones del asistente, en el campo propio de cada proveedor y aparte del texto del usuario.
   */
  mensaje(
    clave: string | null,
    modelo: string,
    texto: string,
    o?: { maxTokens?: number; senal?: AbortSignal; sistema?: string; contextoTokens?: number },
  ): Promise<RespuestaMensajeIa>;
  /**
   * Una conversación completa (G3c): los turnos anteriores, imágenes si el modelo las admite y la
   * respuesta en flujo si el proveedor lo permite (`alTexto` recibe cada trozo).
   */
  chat(
    clave: string | null,
    modelo: string,
    mensajes: readonly MensajeChatIa[],
    o?: OpcionesChatIa,
  ): Promise<RespuestaMensajeIa>;
}

export interface OpcionesClienteIa {
  /** Plazo de cada petición (20 s por defecto). */
  plazoMs?: number;
  /** Si se da, cada mensaje y cada chat se anota en el historial de uso (G2i): solo cifras. */
  uso?: OpcionesUsoIa;
}

/** Tope de cualquier respuesta (con «Pensar más», lo pensado también cuenta). */
export const MAX_TOKENS_RESPUESTA = 8192;
/** Tope de la respuesta de un mensaje de prueba. */
export const MAX_TOKENS_PRUEBA = 16;

/** Lo que cada familia necesita para armar sus peticiones. */
export interface ContextoCliente {
  tipo: TipoProveedorIa;
  base: string;
  fetchImpl: FetchIa;
  plazoMs: number;
  /** Comprueba la clave (y si el tipo la exige) antes de ponerla en una cabecera. */
  exigirClave(clave: string | null): string | null;
  maxTokens(o?: { maxTokens?: number }): number;
}

/** Crea el cliente de la familia del proveedor. Valida la URL base al crearlo. */
export function crearClienteIa(
  c: ConfigProveedorIa,
  fetchImpl?: FetchIa,
  o: OpcionesClienteIa = {},
): ClienteIa {
  if (!(TIPOS_PROVEEDOR_IA as readonly string[]).includes(c.tipo)) {
    throw errorIa('ia.proveedor_invalido');
  }
  const ctx: ContextoCliente = {
    tipo: c.tipo,
    base: urlBaseDe(c),
    fetchImpl: fetchImpl ?? ((u, i) => fetch(u, i)),
    plazoMs: o.plazoMs ?? PLAZO_IA_MS,
    exigirClave(clave) {
      if (clave === null || clave === '') {
        if (TIPOS_CON_CLAVE.has(c.tipo)) throw errorIa('ia.sin_clave');
        return null;
      }
      if (!/^[\x21-\x7e]{1,4096}$/.test(clave)) throw errorIa('ia.clave_mal_formada');
      return clave;
    },
    maxTokens(op) {
      const n = op?.maxTokens ?? MAX_TOKENS_PRUEBA;
      return Number.isInteger(n) && n >= 1 ? Math.min(n, MAX_TOKENS_RESPUESTA) : MAX_TOKENS_PRUEBA;
    },
  };
  const cliente = ((): ClienteIa => {
    switch (c.tipo) {
      case 'anthropic':
        return clienteAnthropic(ctx);
      case 'gemini':
        return clienteGemini(ctx);
      case 'ollama':
        return clienteIaOllama(ctx);
      default:
        return clienteOpenAi(ctx);
    }
  })();
  const listo = conRazonamiento(cliente, ctx.base, c.tipo);
  return o.uso
    ? envolverUsoIa(listo, { proveedor: c.nombre, local: esProveedorLocal(c) }, o.uso)
    : listo;
}

/** Un Ollama en este equipo (127.0.0.1 o [::1]) no saca nada de él. */
export function esProveedorLocal(p: Pick<ConfigProveedorIa, 'tipo' | 'urlBase'>): boolean {
  if (p.tipo !== 'ollama') return false;
  if (p.urlBase === null) return true;
  try {
    const h = new URL(p.urlBase).hostname.toLowerCase();
    // Como `validarUrlBase`: `localhost` puede apuntar a otro sitio, así que no cuenta.
    return h === '127.0.0.1' || h === '[::1]';
  } catch {
    return false;
  }
}

export interface ResultadoPruebaIa {
  ok: boolean;
  latenciaMs: number;
  modelos: ModeloIa[];
  /** Ids de los modelos gratuitos de la lista. */
  modelosGratis: string[];
  error?: { codigo: CodigoError; datos?: DatosErrorWolf };
}

/**
 * Prueba de conexión gratuita: solo lista los modelos. Nunca lanza; el error trae el código y
 * datos sin la clave.
 */
export async function probarConexion(
  c: ConfigProveedorIa,
  clave: string | null,
  o: OpcionesClienteIa & { fetchImpl?: FetchIa; senal?: AbortSignal; ahora?: () => number } = {},
): Promise<ResultadoPruebaIa> {
  const ahora = o.ahora ?? (() => performance.now());
  const inicio = ahora();
  try {
    const cliente = crearClienteIa(c, o.fetchImpl, o);
    const modelos = await cliente.modelos(clave, o.senal ? { senal: o.senal } : {});
    return {
      ok: true,
      latenciaMs: Math.round(ahora() - inicio),
      modelos,
      modelosGratis: modelos.filter((m) => m.gratis).map((m) => m.id),
    };
  } catch (e) {
    const latenciaMs = Math.round(ahora() - inicio);
    if (esErrorWolf(e) && e.codigo.startsWith('ia.')) {
      return {
        ok: false,
        latenciaMs,
        modelos: [],
        modelosGratis: [],
        error: { codigo: e.codigo, ...(e.datos ? { datos: e.datos } : {}) },
      };
    }
    return {
      ok: false,
      latenciaMs,
      modelos: [],
      modelosGratis: [],
      error: { codigo: 'ia.respuesta_rara' },
    };
  }
}

/** Ordena por id y quita repetidos. */
export function ordenarModelos(lista: ModeloIa[]): ModeloIa[] {
  const vistos = new Map<string, ModeloIa>();
  for (const m of lista) if (!vistos.has(m.id)) vistos.set(m.id, m);
  return [...vistos.values()].sort((a, b) => a.id.localeCompare(b.id));
}
