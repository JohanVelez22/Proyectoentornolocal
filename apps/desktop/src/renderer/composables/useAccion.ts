import { useMessage, useNotification } from 'naive-ui';
import { inject, reactive, getCurrentScope, onScopeDispose } from 'vue';
import { routeLocationKey } from 'vue-router';
import { textos } from '../i18n';
import { accionesError } from './accionesError';
import { mensajeDeError } from '../utilidades/errores';

export { mensajeDeError };

/** Códigos que significan «lo canceló la persona», no «algo falló». */
const CANCELADOS = new Set([
  'herramientas.ocr_cancelada',
  'herramientas.transcripcion_cancelada',
  'herramientas.voz_cancelada',
  'herramientas.mejora_cancelada',
  'conversor.cancelado',
  'diff.cancelado',
]);

/**
 * Códigos que son un aviso, no un fallo: nada salió mal, solo que no se pudo hacer ahora (p. ej.
 * conda-forge aún no tiene la versión pedida). Se muestran en una línea de advertencia, sin la
 * notificación grave con «Pedir ayuda».
 */
const AVISOS_LEVES = new Set(['servicios.respaldo_sin_cambio']);

interface OpcionesAccion {
  /** Mensaje breve si sale bien. */
  exito?: string;
  /** Título de la notificación si falla. */
  tituloError?: string;
  /** Si la pantalla que lo pidió ya se cerró, el fallo no se muestra encima de otra. */
  soloAbierta?: boolean;
}

/**
 * Envuelve una llamada al núcleo: marca la clave como ocupada y, si falla, muestra el mensaje
 * claro del núcleo en una notificación (nunca una traza).
 *
 * Errores con ayuda (ronda del 15 dic): la notificación trae «Pedir ayuda a Zen-Pas», que abre el
 * asistente con la pregunta ya escrita y sin enviarla (sin claves ni nombre de usuario, ver
 * `prepararPregunta`). Como casi todas las acciones de las pantallas pasan por aquí, cualquier
 * error de una acción tiene esa salida sin tocar cada pantalla. Al lado, «Reportar este problema»
 * abre el reporte guiado con el error (limpio) ya escrito; tampoco envía nada.
 */
export function useAccion() {
  const notification = useNotification();
  const message = useMessage();
  // La pantalla actual da contexto a la pregunta. Sin router (pruebas, ventanas sueltas), el nombre de la app.
  const ruta = inject(routeLocationKey, null);
  const ocupadas = reactive(new Set<string>());
  let abierta = true;
  if (getCurrentScope()) onScopeDispose(() => (abierta = false));

  function donde(): string {
    const seccion = ruta?.meta?.['seccion'];
    const nav = textos.nav as Record<string, string | undefined>;
    return (typeof seccion === 'string' ? nav[seccion] : undefined) ?? textos.app.nombre;
  }

  async function ejecutar<T>(
    clave: string,
    fn: () => Promise<T>,
    opciones: OpcionesAccion = {},
  ): Promise<T | undefined> {
    ocupadas.add(clave);
    try {
      const r = await fn();
      if (opciones.exito) message.success(opciones.exito);
      return r;
    } catch (e) {
      // Detenido a propósito mientras arrancaba: es una parada normal, no un error.
      if ((e as { codigo?: unknown } | null)?.codigo === 'detenido-al-iniciar') return undefined;
      // Cancelado por quien lo pidió («Cancelar» en una lectura, una transcripción…): se dice en
      // una línea, no como un error con «Pedir ayuda».
      if (CANCELADOS.has(String((e as { codigo?: unknown } | null)?.codigo))) {
        message.info(mensajeDeError(e));
        return undefined;
      }
      // Aviso, no fallo: no se pudo hacer ahora (conda-forge sin la versión aún). Línea de
      // advertencia, sin la notificación grave.
      if (AVISOS_LEVES.has(String((e as { codigo?: unknown } | null)?.codigo))) {
        message.warning(mensajeDeError(e));
        return undefined;
      }
      if (opciones.soloAbierta && !abierta) return undefined;
      const mensaje = mensajeDeError(e);
      const titulo = opciones.tituloError ?? textos.errores.titulo;
      const aviso = notification.error({
        title: titulo,
        content: mensaje,
        duration: 10000,
        keepAliveOnHover: true,
        action: () => accionesError(mensaje, donde(), () => aviso.destroy()),
      });
      return undefined;
    } finally {
      ocupadas.delete(clave);
    }
  }

  /**
   * Lectura que la pantalla hace sola al abrirse (nadie la pidió con un botón): falla con el mismo
   * aviso, pero solo si la pantalla sigue abierta.
   */
  const leerDatos = <T>(clave: string, fn: () => Promise<T>): Promise<T | undefined> =>
    ejecutar(clave, fn, { soloAbierta: true });

  const ocupado = (clave: string): boolean => ocupadas.has(clave);

  return { ejecutar, leerDatos, ocupado };
}
