import { NButton, useMessage, useNotification } from 'naive-ui';
import { h, inject, reactive } from 'vue';
import { routeLocationKey } from 'vue-router';
import { textos } from '../i18n';
import { useLobo } from '../stores/lobo';
import { prepararPregunta } from '../utilidades/ayudaError';
import { pasoDesdeError } from '../utilidades/reporte';
import { irADoctor, ofrecerDoctor } from '../utilidades/irADoctor';
import { solicitudes } from './solicitudes';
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

interface OpcionesAccion {
  /** Mensaje breve si sale bien. */
  exito?: string;
  /** Título de la notificación si falla. */
  tituloError?: string;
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
      const mensaje = mensajeDeError(e);
      const titulo = opciones.tituloError ?? textos.errores.titulo;
      const aviso = notification.error({
        title: titulo,
        content: mensaje,
        duration: 10000,
        keepAliveOnHover: true,
        action: () =>
          h('div', { class: 'wc-acciones-aviso' }, [
            h(
              NButton,
              {
                size: 'small',
                type: 'info',
                ghost: true,
                'data-testid': 'pedir-ayuda-zenpas',
                onClick: () => {
                  // La tienda se pide al pulsar: quien use esta función sin Pinia no la necesita.
                  useLobo().borrador = prepararPregunta(textos.p11a.ayuda.pregunta, {
                    herramienta: donde(),
                    error: mensaje,
                  }).texto;
                  aviso.destroy();
                },
              },
              { default: () => textos.p11a.ayuda.pedir },
            ),
            ofrecerDoctor()
              ? h(
                  NButton,
                  {
                    size: 'small',
                    type: 'primary',
                    ghost: true,
                    'data-testid': 'ir-a-doctor',
                    onClick: () => {
                      irADoctor();
                      aviso.destroy();
                    },
                  },
                  { default: () => textos.r19.doctor.buscarCausa },
                )
              : null,
            // Como enlace, no como otro botón: abre el reporte guiado con el error ya escrito.
            h(
              NButton,
              {
                size: 'small',
                text: true,
                type: 'primary',
                'data-testid': 'reportar-error',
                onClick: () => {
                  solicitudes.reporte = { paso: pasoDesdeError(donde(), mensaje) };
                  aviso.destroy();
                },
              },
              { default: () => textos.reporte.esteError },
            ),
          ]),
      });
      return undefined;
    } finally {
      ocupadas.delete(clave);
    }
  }

  const ocupado = (clave: string): boolean => ocupadas.has(clave);

  return { ejecutar, ocupado };
}
