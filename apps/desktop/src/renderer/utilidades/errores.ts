/** Traducción de los errores del núcleo en la interfaz (por código estable). */
import { textos, type Textos } from '../i18n';

/** Lo que llega del preload: un `Error` con `codigo` y `datos` opcionales. */
export interface ErrorIpc {
  message?: string;
  mensaje?: string;
  codigo?: string;
  datos?: Record<string, string | number>;
}

/**
 * Texto del error en el idioma activo. Con un código que la interfaz conoce se traduce y se
 * rellenan los `{parámetros}`; si el código es desconocido (o falta), se muestra el mensaje en
 * español del núcleo, que siempre acompaña al error.
 */
/**
 * Códigos de un permiso de administrador (UAC) que nadie contestó a tiempo: la ventana de Windows
 * puede seguir abierta (no se puede cerrar desde aquí) y, si se acepta más tarde, ya no hace nada.
 */
const CODIGOS_UAC_VENCIDO = new Set([
  'hosts.tiempo_agotado',
  'discos.admin_tiempo',
  'doctor.reparacion_tiempo',
  'procesos.elevado_tiempo',
]);

export function traducirError(e: ErrorIpc, t: Textos = textos): string {
  const texto = traducirErrorBase(e, t);
  return e.codigo !== undefined && CODIGOS_UAC_VENCIDO.has(e.codigo)
    ? `${texto} ${t.errores.uacHuerfano}`
    : texto;
}

/**
 * Un mismo código puede necesitar otro texto según sus datos: el repositorio con submódulos de un
 * proyecto no confiado no trae una clave de configuración que nombrar, sino submódulos.
 */
function codigoDeTexto(e: ErrorIpc): string | undefined {
  if (e.codigo === 'git.config_no_confiable' && e.datos?.['clave'] === 'submodule') {
    return 'git.submodulos_no_confiable';
  }
  // El correo del PIN no salió: se dice por qué (clave rechazada, sin conexión…).
  if (e.codigo === 'telegram.correo_envio' && typeof e.datos?.['motivo'] === 'string') {
    const motivo = e.datos['motivo'];
    if (Object.hasOwn(textos.errores.codigos, motivo)) return motivo;
  }
  return e.codigo;
}

/**
 * Lo que dice Node cuando no hay conexión («fetch failed», «getaddrinfo ENOTFOUND…»): a una persona
 * no le dice nada. Los rechazos de un servicio local (ECONNREFUSED) traen su propio código o texto.
 */
const SIN_RED =
  /^(TypeError: )?(fetch failed|failed to fetch|terminated|network ?error)\.?$|\b(ENOTFOUND|EAI_AGAIN|ENETUNREACH|UND_ERR_CONNECT_TIMEOUT)\b/i;

function traducirErrorBase(e: ErrorIpc, t: Textos): string {
  const codigos = t.errores.codigos as Record<string, string | undefined>;
  const codigo = codigoDeTexto(e);
  const plantilla =
    codigo !== undefined && Object.hasOwn(codigos, codigo) ? codigos[codigo] : undefined;
  if (plantilla) {
    const detalles = t.errores.detalles as Record<string, string | undefined>;
    // `{cantidad|regla|reglas}`: el número con su sustantivo en singular o plural (nunca «regla(s)»).
    return plantilla.replace(
      /\{(\w+)(?:\|([^{}|]+)\|([^{}|]+))?\}/g,
      (marca, k: string, uno?: string, varios?: string) => {
        const v = e.datos?.[k];
        if (v === undefined) return marca;
        if (uno !== undefined && varios !== undefined)
          return `${v} ${Number(v) === 1 ? uno : varios}`;
        // Algunos detalles llegan como código (p. ej. `sintaxis.sobra_llave`): se traducen.
        const texto = String(v);
        return Object.hasOwn(detalles, texto) ? (detalles[texto] ?? texto) : texto;
      },
    );
  }
  const crudo = e.message || e.mensaje || '';
  if (SIN_RED.test(crudo.trim())) return t.r19.red.sinConexion;
  return crudo || t.errores.desconocido;
}

/** Texto claro de cualquier cosa que se haya lanzado (nunca una traza). */
export function mensajeDeError(e: unknown, t: Textos = textos): string {
  if (typeof e === 'string' && e) return e;
  if (e !== null && typeof e === 'object') return traducirError(e as ErrorIpc, t);
  return t.errores.desconocido;
}
