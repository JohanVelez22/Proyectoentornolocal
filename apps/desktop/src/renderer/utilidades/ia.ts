/**
 * Datos de los proveedores de IA en la nube que la interfaz necesita para mostrar y armar el
 * formulario. Son copia de los del núcleo (una prueba lo comprueba); el núcleo vuelve a validar
 * todo lo que llega.
 */
import type { ProveedorIaPublico, TipoProveedorIa } from '../../shared/api';

/** Tipos que se agregan como tarjeta (Ollama tiene su propia sección). */
export const TIPOS_NUBE = ['openai', 'anthropic', 'gemini', 'hermes', 'compatible'] as const;
export type TipoNube = (typeof TIPOS_NUBE)[number];

/** URL base de cada tipo cuando no se escribe una (solo para mostrarla). */
export const URL_POR_DEFECTO: Record<TipoProveedorIa, string | null> = {
  ollama: 'http://127.0.0.1:11434',
  hermes: 'https://inference-api.nousresearch.com/v1',
  gemini: 'https://generativelanguage.googleapis.com',
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com',
  compatible: null,
};

/** Proveedor compatible con OpenAI que se ofrece ya relleno (copia del núcleo). */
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
    urlBase: 'http://127.0.0.1:1234/v1',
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
 * OmniRoute (pasarela local compatible con OpenAI, paquete npm `omniroute`, MIT). La URL y el puerto
 * son los que documenta su README; el núcleo tiene la misma copia (una prueba las compara).
 */
export const URL_BASE_OMNIROUTE = 'http://127.0.0.1:20128/v1';
export const DOC_OMNIROUTE = 'https://github.com/cheaper-inference/OmniRoute';
export const COMANDO_INSTALAR_OMNIROUTE = 'npm install -g omniroute';

/**
 * Guía rápida de un proveedor en la nube con capa gratuita o créditos: dónde se crea la clave, qué
 * modelo probar primero y cuándo se comprobó su dirección en la documentación oficial. El nombre es
 * el de su plantilla en `PRESETS_COMPATIBLES` (la dirección sale de allí, no se repite). Los límites
 * cambian a menudo: su texto (en `textos.exploradorIa.nube.limites`) es una orientación y la
 * documentación oficial manda.
 */
export interface GuiaNubeProveedor {
  /** Clave del texto de límites y de `data-testid`. */
  id: string;
  /** Nombre de la plantilla (`PRESETS_COMPATIBLES`). */
  preset: string;
  /** Página oficial donde se crea la clave. */
  claveUrl: string;
  /** Modelo gratuito (o de prueba) recomendado para empezar. */
  modelo: string;
  /**
   * Día (AAAA-MM-DD) en que se confirmaron en la documentación oficial la dirección, la página de
   * la clave y que el modelo recomendado sigue publicado y sin retirada anunciada.
   */
  verificado: string;
  /** Sin pagar nada: «gratis»; con un crédito de prueba: «creditos»; hay que pagar: «pago». */
  tipo: 'gratis' | 'creditos' | 'pago';
  /**
   * P11: su capa gratuita puede usar lo que se envía para mejorar sus modelos (Google lo dice en
   * las condiciones de la capa gratuita de Gemini; en OpenRouter depende del proveedor que sirve
   * cada modelo «:free»). Se avisa en su tarjeta.
   */
  entrena?: boolean;
}

export const GUIAS_NUBE: readonly GuiaNubeProveedor[] = [
  {
    id: 'gemini',
    preset: 'Google Gemini',
    claveUrl: 'https://aistudio.google.com/apikey',
    // Alias oficial: Google lo cambia de versión avisando dos semanas antes.
    modelo: 'gemini-flash-latest',
    verificado: '2026-12-16',
    tipo: 'gratis',
    entrena: true,
  },
  {
    id: 'groq',
    preset: 'Groq',
    claveUrl: 'https://console.groq.com/keys',
    // Groq retiró llama-3.3-70b-versatile el 16-ago-2026 y recomienda este en su lugar.
    modelo: 'openai/gpt-oss-120b',
    verificado: '2026-12-16',
    tipo: 'gratis',
  },
  {
    id: 'openrouter',
    preset: 'OpenRouter',
    claveUrl: 'https://openrouter.ai/settings/keys',
    // Los modelos «:free» cambian a menudo (el de Llama 3.3 70B ya no existe): este enrutador
    // oficial elige uno gratuito que esté disponible.
    modelo: 'openrouter/free',
    verificado: '2026-12-16',
    tipo: 'gratis',
    entrena: true,
  },
  {
    id: 'cloudflare',
    preset: 'Cloudflare Workers AI',
    // Página de Workers AI del panel («Use REST API»): da el token y el identificador de la cuenta.
    claveUrl: 'https://dash.cloudflare.com/?to=/:account/ai/workers-ai',
    modelo: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    verificado: '2026-12-16',
    tipo: 'gratis',
  },
  {
    id: 'nvidia',
    preset: 'NVIDIA',
    // Su guía oficial pide la clave con «Get API Key» en la página de un modelo; el acceso de
    // prueba es gratuito para los miembros de su programa de desarrolladores.
    claveUrl: 'https://build.nvidia.com/meta/llama-3_3-70b-instruct',
    modelo: 'meta/llama-3.3-70b-instruct',
    verificado: '2026-12-16',
    tipo: 'gratis',
  },
  {
    id: 'cerebras',
    preset: 'Cerebras',
    claveUrl: 'https://cloud.cerebras.ai/',
    // 5 USD de crédito de prueba (30 días) tras añadir un método de pago verificado.
    modelo: 'gpt-oss-120b',
    verificado: '2026-12-16',
    tipo: 'creditos',
  },
  {
    id: 'mistral',
    preset: 'Mistral',
    claveUrl: 'https://console.mistral.ai/api-keys',
    // Alias oficial (hoy Mistral Small 4). Su API ya no tiene uso gratuito: prepago o plan de pago.
    modelo: 'mistral-small-latest',
    verificado: '2026-12-16',
    tipo: 'pago',
  },
  {
    id: 'huggingface',
    preset: 'Hugging Face',
    // El enlace de su documentación ya marca el permiso «Make calls to Inference Providers».
    claveUrl:
      'https://huggingface.co/settings/tokens/new?ownUserPermissions=inference.serverless.write&tokenType=fineGrained',
    modelo: 'deepseek-ai/DeepSeek-V4.1-Flash',
    verificado: '2026-12-16',
    tipo: 'pago',
  },
];

/**
 * «Free LLM API» (P11): FreeLLMAPI, un enrutador de código abierto (MIT) que la persona instala en
 * su equipo y que reúne en una dirección las capas gratuitas de varios proveedores con las claves
 * PROPIAS de cada quien (no reparte claves ajenas). Dirección, puerto y modelo `auto` son los de su
 * README, comprobados el día indicado; se usa 127.0.0.1 (equivale a su `localhost`).
 */
export const FREE_LLM_API = {
  preset: 'FreeLLMAPI',
  modelo: 'auto',
  repositorio: 'https://github.com/tashfeenahmed/freellmapi',
  verificado: '2026-12-16',
} as const;

/** Dirección base de una guía (la de su plantilla). */
export function urlBaseDeGuia(g: GuiaNubeProveedor): string {
  return PRESETS_COMPATIBLES.find((p) => p.nombre === g.preset)?.urlBase ?? '';
}

/** Enlace a la documentación oficial del preset elegido (null si no hay preset). */
export function documentacionDePreset(nombre: string | null): string | null {
  return PRESETS_COMPATIBLES.find((p) => p.nombre === nombre)?.documentacion ?? null;
}

/** Con el filtro "Solo gratuitos" activo, deja solo los modelos que la prueba marcó como gratis. */
export function soloGratuitos(
  modelos: readonly string[],
  gratis: readonly string[],
  activo: boolean,
): string[] {
  if (!activo) return [...modelos];
  const g = new Set(gratis);
  return modelos.filter((m) => g.has(m));
}

/** Tipos que no funcionan sin clave. */
export const TIPOS_CON_CLAVE: ReadonlySet<TipoProveedorIa> = new Set([
  'hermes',
  'gemini',
  'openai',
  'anthropic',
]);

/**
 * La misma regla que `validarUrlBase` del núcleo (se vuelve a comprobar allí): `https://`, o `http://`
 * solo hacia 127.0.0.1 o [::1]; sin usuario, espacios, consulta ni fragmento.
 */
export function urlBaseValida(url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  const local = u.hostname === '127.0.0.1' || u.hostname === '[::1]';
  return !(
    (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) ||
    u.username !== '' ||
    u.password !== '' ||
    u.search !== '' ||
    u.hash !== '' ||
    url.includes('@') ||
    /[\s\\]/.test(url)
  );
}

/** URL que usará el proveedor (la escrita o la del tipo), sin barra final. */
export function urlEfectiva(p: Pick<ProveedorIaPublico, 'tipo' | 'urlBase'>): string | null {
  return (p.urlBase ?? URL_POR_DEFECTO[p.tipo])?.replace(/\/+$/, '') ?? null;
}

/** `••••abcd` o null si no hay clave (o no se pudo leer su final). */
export function claveEnmascarada(p: Pick<ProveedorIaPublico, 'clave'>): string | null {
  if (!p.clave.configurada) return null;
  return p.clave.final ? `••••${p.clave.final}` : '••••';
}

/** Id nuevo a partir del nombre (`OpenRouter personal` → `openrouter-personal`), sin repetir. */
export function idDeNombre(nombre: string, tipo: string, existentes: readonly string[]): string {
  const base =
    nombre
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 34)
      .replace(/-+$/, '') || tipo;
  let id = base;
  for (let i = 2; existentes.includes(id); i++) id = `${base}-${i}`;
  return id;
}

/** Agentes que puede llevar un combo (ids del núcleo, `IDS_AGENTE`) y su nombre propio. */
export const AGENTES_COMBO: readonly { id: string; nombre: string }[] = [
  { id: 'claude-code', nombre: 'Claude Code' },
  { id: 'codex', nombre: 'Codex CLI' },
  { id: 'hermes', nombre: 'Hermes Agent' },
  { id: 'opencode', nombre: 'Opencode' },
  { id: 'gemini-cli', nombre: 'Gemini CLI' },
  { id: 'qwen-code', nombre: 'Qwen Code' },
  { id: 'copilot-cli', nombre: 'GitHub Copilot CLI' },
  { id: 'antigravity', nombre: 'Antigravity CLI' },
];

/** Nombre del agente de un combo (o su id si no se conoce). */
export const nombreAgenteCombo = (id: string): string =>
  AGENTES_COMBO.find((a) => a.id === id)?.nombre ?? id;

/** ¿IPv4 privada (10/8, 172.16/12, 192.168/16), de enlace local (169.254/16) o CGNAT (100.64/10)? */
function ipv4Privada(a: number, b: number): boolean {
  return (
    a === 10 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254) ||
    // CGNAT (100.64.0.0/10): redes compartidas de operador y de VPN (p. ej. Tailscale).
    (a === 100 && b >= 64 && b <= 127)
  );
}

/**
 * ¿La URL base apunta a un equipo de la red local o a una dirección de enlace local? Cubre
 * 10/8, 172.16/12, 192.168/16, 169.254/16, 100.64/10 (CGNAT), fc00::/7 y fe80::/10 (también IPv4 dentro de IPv6).
 * El bucle local (127.0.0.1, ::1, localhost) no cuenta: es el caso normal de los servidores
 * locales. Un nombre de host no se resuelve: solo se mira la dirección escrita.
 */
export function hostPrivadoDe(url: string): boolean {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (v4) return ipv4Privada(Number(v4[1]), Number(v4[2]));
  if (!host.startsWith('[') || !host.endsWith(']')) return false;
  const v6 = host.slice(1, -1);
  // IPv4 dentro de IPv6 (`::ffff:a00:1` es 10.0.0.1).
  const mapeada = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(v6);
  if (mapeada) {
    const alta = parseInt(mapeada[1]!, 16);
    return ipv4Privada(alta >> 8, alta & 0xff);
  }
  const primero = parseInt(v6.split(':')[0] || '0', 16);
  return (primero & 0xfe00) === 0xfc00 || (primero & 0xffc0) === 0xfe80;
}
