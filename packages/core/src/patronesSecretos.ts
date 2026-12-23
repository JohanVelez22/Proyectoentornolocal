/**
 * Patrones de secretos que se enmascaran en todo texto que sale del núcleo: registros de
 * recetas y procesos (`sanear`) y resúmenes de errores de proveedores de IA (`sinSecretosIa`).
 * Una sola lista para que nada quede cubierto en un sitio y no en el otro. Sin dependencias.
 */
export const PATRONES_SECRETOS: readonly (readonly [RegExp, string])[] = [
  // Credenciales en URLs: esquema://usuario:clave@host
  [/(:\/\/)[^\s/@:]+:[^\s/@]*@/g, '$1***@'],
  // password=…, PASSWORD=…, DB_PASSWORD=…, --password=…
  [/(password\s*=\s*)("[^"]*"|'[^']*'|\S+)/gi, '$1***'],
  // Clave → valor entre comillas, con `=>` o `:` (lo que imprime `dump()` de un array de PHP, un
  // JSON o un array de configuración): "password" => "…", 'DB_PASSWORD' => '…', "api_key": "…"
  [
    /((["'])[\w.-]*(?:password|passwd|pwd|secret|token|api[_-]?key|private[_-]?key|access[_-]?key|credential)[\w.-]*\2\s*(?:=>|:)\s*)(?:"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/gi,
    '$1***',
  ],
  // Valores de banderas de línea de órdenes: --token X, --authtoken=X, --api-key X, --secret X (también con prefijo: --ngrok-authtoken)
  [
    /((?<![\w-])--(?:[a-z0-9]+[-_])*(?:auth[-_]?token|token|api[-_]?key|secret|password|passwd|authkey)(?:=|[ \t]+(?!-)))("[^"]*"|'[^']*'|\S+)/gi,
    '$1***',
  ],
  // Clave pegada de mysql: -pclave
  // (un puerto pegado, `-p3000`, no: es el de vite, next o php -S)
  [/(^|\s)-p(?!\d{1,5}(?:\s|$))(?=\S)\S+/g, '$1-p***'],
  // Tokens de GitHub
  [/\bgithub_pat_[A-Za-z0-9_]+/g, 'github_pat_***'],
  [/\b(gh[pousr])_[A-Za-z0-9]+/g, '$1_***'],
  // Claves de IA: OpenAI y compatibles (sk-), Google (AIza), Groq, xAI, Perplexity, Hugging Face
  [/\bsk-[A-Za-z0-9_-]{8,}/g, 'sk-***'],
  [/\bAIza[0-9A-Za-z_-]{20,}/g, 'AIza***'],
  [/\bgsk_[A-Za-z0-9_-]{8,}/g, 'gsk_***'],
  [/\bxai-[A-Za-z0-9_-]{8,}/g, 'xai-***'],
  [/\bpplx-[A-Za-z0-9_-]{8,}/g, 'pplx-***'],
  [/\bhf_[A-Za-z0-9_-]{8,}/g, 'hf_***'],
  // Claves de Stripe (secretas y restringidas) y el secreto de sus webhooks
  [/\b([sr]k_(?:live|test)_)[A-Za-z0-9]{8,}/g, '$1***'],
  [/\bwhsec_[A-Za-z0-9]{8,}/g, 'whsec_***'],
  // Tokens de GitLab (personales, de proyecto y de despliegue)
  [/\b(gl(?:pat|dt|ptt|rt))-[A-Za-z0-9_-]{16,}/g, '$1-***'],
  // Webhooks de Slack y Discord: quien tenga la dirección puede publicar en el canal
  [/(https:\/\/hooks\.slack\.com\/services\/)[A-Za-z0-9/_-]+/g, '$1***'],
  [
    /(https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/)[0-9]+\/[A-Za-z0-9_-]+/g,
    '$1***',
  ],
  // Tokens de Slack (xoxb-, xoxp-, xoxa-, xoxr-, xoxs-)
  [/\b(xox[abprs])-[A-Za-z0-9-]{8,}/g, '$1-***'],
  // JWT sueltos (cabecera.cuerpo.firma, las dos primeras partes son JSON en base64url)
  [/\beyJ[A-Za-z0-9_-]{6,}\.eyJ[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}/g, 'eyJ***'],
  // Token de un bot de Telegram (123456789:AA…), también dentro de una URL `…/bot<token>/método`
  [/(bot)?\d{5,15}:[A-Za-z0-9_-]{30,60}(?![A-Za-z0-9_-])/g, '$1***'],
  // Cabeceras de autenticación
  [/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi, '$1 ***'],
  [/(x-(?:api|goog-api)-key["']?\s*[:=]\s*["']?)[^\s"',}]+/gi, '$1***'],
  // Claves en la consulta de una URL
  [/([?&](?:key|api_key|apikey|token)=)[^&\s"']+/gi, '$1***'],
  // Líneas de .env o variables: NOMBRE_API_KEY=…, NOMBRE_TOKEN=…, NOMBRE_SECRET=…
  [
    // Insensible a mayúsculas solo en el nombre (el valor es `\S+`). `PWD` suelto no: es el
    // directorio actual; sí `*_PWD`.
    /(^|\s)((?:[A-Z0-9_]*(?:API_KEY|TOKEN|SECRET|PASSWORD|PASSWD|_PASS|_PWD)|PASS)\s*=\s*)\S+/gim,
    '$1$2***',
  ],
  // Claves de acceso de AWS
  [/\bAKIA[0-9A-Z]{16}\b/g, 'AKIA***'],
  // Claves privadas PEM (con o sin cuerpo; sin cierre, hasta el final del texto)
  [
    /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
    '[clave privada omitida]',
  ],
];

/**
 * Aplica todos los patrones de `PATRONES_SECRETOS`. Con `marcador`, cada secreto (incluido su
 * prefijo, como `sk-`) pasa a ser ese texto en lugar de `***` (para leerlo en voz alta).
 */
export function enmascararSecretos(texto: string, marcador?: string): string {
  let t = texto;
  for (const [patron, reemplazo] of PATRONES_SECRETOS) {
    t = t.replace(
      patron,
      marcador === undefined ? reemplazo : reemplazoHablado(reemplazo, marcador),
    );
  }
  return t;
}

/** `$1***` → `$1<marcador>`; `sk-***` → `<marcador>`; el resto entero → `<marcador>`. */
function reemplazoHablado(reemplazo: string, marcador: string): string {
  const literal = marcador.replaceAll('$', '$$$$');
  const grupos = (reemplazo.match(/\$\d/g) ?? []).join('');
  return grupos === '' ? literal : `${grupos} ${literal}`;
}

/**
 * Nombres de variable de un `.env` cuyo valor es secreto: `*_KEY`, `*_SECRET`, `*_PASSWORD`,
 * `*_PASS`, `*_TOKEN`, `*_PWD`, `APP_KEY`, claves de API y de credenciales, y las de estilo
 * CodeIgniter (`database.default.password`). Se enmascaran aunque el valor no tenga forma de secreto.
 */
export const NOMBRE_VARIABLE_SECRETA =
  /(?:SECRET|PASSWORD|PASSWD|PASS|PWD|TOKEN|API[_-]?KEY|PRIVATE[_-]?KEY|CREDENTIAL)|(?:^|[._])KEY$|_KEY(?:_BASE)?$|^APP_KEY$|(?:^|[._])(?:password|pass|pwd|secret|token)$/i;
