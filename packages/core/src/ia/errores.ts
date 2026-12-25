import { ErrorWolf, type CodigoError, type DatosErrorWolf } from '../errores';
import { enmascararSecretos } from '../patronesSecretos';
import type { TipoProveedorIa } from './proveedores';

/** Largo máximo del resumen de un cuerpo de error (cabe en `datos` de ErrorWolf). */
const MAX_DETALLE = 200;
/** Solo se muestran los 4 finales de claves de al menos 16 caracteres (12 siguen ocultos). */
const MIN_PARA_FINAL = 16;

/**
 * Resumen de un texto de un proveedor sin la clave usada (literal) ni nada que parezca una
 * clave, en una línea y cortado a 200 caracteres.
 */
export function sinSecretosIa(texto: string, clave?: string | null): string {
  let t = texto;
  if (clave) t = quitarClave(t, clave);
  t = enmascararSecretos(t);
  // Una sola línea: los controles (y cualquier espacio) pasan a ser un espacio.
  t = Array.from(t, (ch) => (ch.charCodeAt(0) < 0x20 || ch.charCodeAt(0) === 0x7f ? ' ' : ch))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
  return t.length > MAX_DETALLE ? `${t.slice(0, MAX_DETALLE - 1)}…` : t;
}

/**
 * Las claves más cortas que esto ('x', 'lm-studio', marcadores de servidores locales) no se
 * buscan como subcadena: aparecerían en casi cualquier texto y darían coincidencias falsas.
 */
export const MIN_CLAVE_SUBCADENA = 12;

export const esClaveCorta = (clave: string): boolean => clave.length < MIN_CLAVE_SUBCADENA;

const escaparRe = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Quita la clave de un texto: una clave larga en cualquier sitio; una corta solo como palabra
 * suelta (no dentro de otra palabra, para no destrozar el mensaje).
 */
export function quitarClave(texto: string, clave: string, reemplazo = '***'): string {
  if (!clave) return texto;
  if (!esClaveCorta(clave)) return texto.split(clave).join(reemplazo);
  const re = new RegExp(`(?<![A-Za-z0-9_.-])${escaparRe(clave)}(?![A-Za-z0-9_.-])`, 'g');
  return texto.replace(re, () => reemplazo);
}

/**
 * ¿El texto de un `.env` (o de su copia) contiene la clave? Una clave larga, en cualquier
 * sitio; una corta, solo como valor completo de una variable `*_API_KEY` (con o sin comillas).
 */
export function envContieneClave(texto: string, clave: string): boolean {
  if (!clave) return false;
  if (!esClaveCorta(clave)) return texto.includes(clave);
  const re = new RegExp(`^[A-Z0-9_]*_API_KEY=["']?${escaparRe(clave)}["']?\\r?$`, 'm');
  return re.test(texto);
}

/** `****` y los 4 últimos caracteres (solo si la clave es lo bastante larga para ocultar el resto). */
export function enmascararClave(clave: string | null | undefined): string {
  if (!clave || clave.length < MIN_PARA_FINAL) return '****';
  return `****${clave.slice(-4)}`;
}

/** Los 4 últimos caracteres para la interfaz, o null si la clave es demasiado corta. */
export function finalDeClave(clave: string | null | undefined): string | null {
  if (!clave || clave.length < MIN_PARA_FINAL) return null;
  return clave.slice(-4);
}

const MENSAJES: Partial<Record<CodigoError, string>> = {
  'ia.clave_invalida': 'El proveedor rechazó la clave: revísela o genere una nueva.',
  'ia.sin_saldo': 'La cuenta del proveedor no tiene saldo o cuota disponible.',
  'ia.limite': 'El proveedor limitó las peticiones: espere un momento y vuelva a probar.',
  'ia.region': 'El proveedor no da servicio desde su país o región.',
  'ia.sin_red': 'No se pudo conectar con el proveedor: revise la red o la URL base.',
  'ia.url_invalida':
    'La URL base no es válida: use https:// (o http:// solo hacia 127.0.0.1 o [::1]), sin usuario ni clave.',
  'ia.plazo': 'El proveedor tardó demasiado en responder.',
  'ia.respuesta_rara': 'El proveedor respondió algo inesperado.',
  'ia.cancelado': 'Se canceló la petición al proveedor.',
  'ia.sin_clave': 'Este proveedor necesita una clave: guárdela primero.',
  'ia.clave_mal_formada': 'La clave no tiene un formato válido (sin espacios ni saltos de línea).',
  'ia.modelo_invalido': 'El nombre del modelo no es válido.',
  'ia.modelo_no_disponible': 'El modelo no existe o su cuenta no tiene acceso a él.',
  'ia.proveedor_invalido': 'La configuración del proveedor no es válida.',
  'ia.reglas_sin_confirmar': 'Confirme que quiere escribir las reglas en el archivo del proyecto.',
  'ia.reglas_cambio':
    'El archivo cambió desde la vista previa: vuelva a mirarla antes de escribir.',
  'ia.reglas_marcas_rotas':
    'Las marcas de WolfCore Dev del archivo están incompletas o repetidas: arréglelas a mano; no se modificó nada.',
  'ia.reglas_bloque_alterado':
    'El bloque de WolfCore Dev (entre sus marcas) no se puede cambiar, quitar ni añadir desde aquí: edite solo lo de fuera.',
  'ia.reglas_secreto':
    'El texto nuevo parece contener una clave o un secreto: no se guarda. Estos archivos suelen subirse al repositorio.',
  'ia.reglas_demasiado_grande': 'El archivo es demasiado grande (más de 1 MiB): no se modificó.',
  'ia.combo_invalido':
    'El combo no es válido: revise el nombre, el proveedor, el modelo y el agente.',
  'ia.combo_datos_sensibles':
    'El texto parece contener una clave o un secreto: no se envió nada al proveedor.',
  'ia.combo_cambio':
    'El .env cambió desde la vista previa: vuelva a mirarla antes de aplicar el combo.',
  'ia.combo_quita_clave':
    'El bloque de IA del .env trae una clave guardada: aplicar el combo la quitaría. Confirme aparte que quiere quitarla.',
  'ia.combo_no_existe': 'El combo ya no existe.',
  'ia.plantillas_sin_confirmar': 'Confirme que quiere importar las plantillas de proveedor.',
  'ia.plantillas_invalidas':
    'El archivo de plantillas no es válido o trae algo que no debe (una clave, una dirección insegura o campos de más): no se importó nada.',
  'ia.combo_sin_confirmar': 'Confirme que quiere aplicar el combo al archivo .env del proyecto.',
  'ia.plantillas_grande': 'El archivo de plantillas es demasiado grande: no se importó nada.',
  'ia.plantillas_clave':
    'El archivo de plantillas trae un campo de clave: por seguridad no se importó nada.',
  'ia.plantillas_url':
    'Una plantilla tiene una dirección que no es http(s) segura o no es la oficial de su tipo: no se importó nada.',
  'ia.plantillas_nombre_repetido': 'Hay dos plantillas con el mismo nombre: no se importó nada.',
  'ia.plantillas_nombre_existe': 'Ya hay un proveedor con ese nombre: cámbielo antes de importar.',
  'ia.catalogo_sin_red':
    'No se pudo leer el catálogo en línea: se sigue usando el que ya tiene la aplicación.',
  'ia.catalogo_invalido':
    'La respuesta del catálogo en línea no es válida o es demasiado grande: se descartó y se sigue usando el que ya tiene la aplicación.',
  'ia.lmstudio_descarga_fallo': 'LM Studio no pudo descargar el modelo.',
  'ia.explorador_nombre': 'El nombre del modelo no es válido.',
  'ia.imagen_no_generada': 'El proveedor no devolvió ninguna imagen.',
  'ia.sin_modelo_imagen':
    'Este proveedor no tiene ningún modelo que genere imágenes: elija otro o instale uno que las admita.',
  'ia.servidor_imagen':
    'No se pudo conectar con el servidor local de imágenes. Compruebe que ComfyUI o Stable Diffusion WebUI está en marcha y vuelva a intentarlo.',
  'ia.respuesta_grande':
    'El proveedor devolvió una imagen demasiado grande. Pruebe con un tamaño menor o con otro proveedor.',
};

/** ErrorWolf de IA con el mensaje en español de respaldo; `datos` nunca lleva la clave. */
export function errorIa(codigo: CodigoError, datos?: DatosErrorWolf, extra?: string): ErrorWolf {
  const base = MENSAJES[codigo] ?? 'Error del proveedor de IA.';
  return new ErrorWolf(codigo, extra ? `${base} ${extra}` : base, datos);
}

const contiene = (t: string, ...partes: string[]): boolean => partes.some((p) => t.includes(p));

/**
 * Traduce el estado HTTP y el cuerpo de error de un proveedor a un código estable. El cuerpo
 * solo se mira en minúsculas para buscar señales conocidas; nunca se devuelve.
 */
export function clasificarErrorIa(
  status: number,
  cuerpo: string,
  tipo: TipoProveedorIa,
): CodigoError {
  const t = cuerpo.toLowerCase();
  const region = contiene(
    t,
    'unsupported_country',
    'country, region, or territory',
    'user location is not supported',
    'not available in your country',
    'not available in your region',
  );
  const saldo = contiene(
    t,
    'insufficient_quota',
    'credit balance is too low',
    'insufficient credits',
    'insufficient_credits',
    'insufficient balance',
    'billing',
    'payment required',
  );
  const clave = contiene(
    t,
    'api_key_invalid',
    'api key not valid',
    'invalid api key',
    'invalid_api_key',
    'incorrect api key',
    'invalid x-api-key',
    'authentication_error',
  );
  const modelo =
    contiene(t, 'model_not_found', 'not_found_error') ||
    (t.includes('model') && contiene(t, 'not found', 'does not exist', 'no access'));

  if (region) return 'ia.region';
  if (status === 402 || saldo) return 'ia.sin_saldo';
  if (status === 401 || clave) return 'ia.clave_invalida';
  if (status === 403) return 'ia.clave_invalida';
  if (status === 429) return 'ia.limite';
  // Anthropic responde 529 cuando está sobrecargado.
  if (tipo === 'anthropic' && status === 529) return 'ia.limite';
  if (status === 404) return modelo ? 'ia.modelo_no_disponible' : 'ia.url_invalida';
  if (status === 400 && modelo) return 'ia.modelo_no_disponible';
  return 'ia.respuesta_rara';
}
