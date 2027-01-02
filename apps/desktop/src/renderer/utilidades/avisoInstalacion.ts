import type { MessageApi } from 'naive-ui';
import type { ResultadoInstalacion } from '../../shared/api';
import { textos } from '../i18n';

/**
 * Aviso cuando la versión que quedó instalada no es la pedida: conda-forge aún no tenía la nueva en
 * su índice y se cayó a la anterior. `null` cuando se instaló justo la pedida (no hay nada que
 * avisar). `nombre` es el nombre visible del servicio (p. ej. «Mailpit»).
 */
export function avisoRespaldoVersion(nombre: string, r: ResultadoInstalacion): string | null {
  // Sin versión instalada (p. ej. un doble de prueba que no la trae) no se inventa un aviso.
  return !r.version || r.version === r.pedida
    ? null
    : textos.instalar.respaldoVersion(nombre, r.version, r.pedida);
}

// El `useMessage()` de Naive UI es un singleton (el mismo objeto para todos los componentes), así
// que `Marco` lo registra una vez aquí y los stores y composables —que no pueden llamar a
// `useMessage()`— avisan por este camino.
let apiMensaje: MessageApi | null = null;

/** `Marco` registra aquí el `useMessage()` de la app. Las pruebas pueden pasar un doble o `null`. */
export function registrarMensajeInstalacion(api: MessageApi | null): void {
  apiMensaje = api;
}

/** Nombre visible del servicio; cae a su identificador si el i18n no lo trae. */
function nombreServicio(servicio: string): string {
  const servicios = textos.instalar.servicios as Record<string, { nombre?: string } | undefined>;
  return servicios[servicio]?.nombre ?? servicio;
}

/**
 * Muestra el aviso de respaldo si la instalación cayó a una versión anterior y devuelve su texto;
 * si se instaló la pedida —o no hubo resultado— no hace nada y devuelve `null`. Lo llaman todos los
 * caminos que instalan desde el catálogo (stores, composables y vistas) para avisar por igual.
 */
export function avisarRespaldoInstalacion(
  servicio: string,
  r: ResultadoInstalacion | null | undefined,
): string | null {
  if (!r) return null;
  const aviso = avisoRespaldoVersion(nombreServicio(servicio), r);
  if (aviso) apiMensaje?.warning(aviso);
  return aviso;
}
