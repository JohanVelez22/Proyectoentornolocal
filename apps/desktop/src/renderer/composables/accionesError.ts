import { NButton, type MessageApi, type NotificationApi } from 'naive-ui';
import { h, type VNode } from 'vue';
import { textos } from '../i18n';
import { useLobo } from '../stores/lobo';
import { prepararPregunta } from '../utilidades/ayudaError';
import { irADoctor, ofrecerDoctor } from '../utilidades/irADoctor';
import { pasoDesdeError } from '../utilidades/reporte';
import { solicitudes } from './solicitudes';

/** Nombre visible de la pantalla abierta, para dar contexto a la pregunta y al reporte. */
export function pantallaActual(): string {
  const seccion = /^#\/([a-z-]+)/.exec(window.location.hash)?.[1] ?? '';
  const clave = seccion.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  return (textos.nav as Record<string, string | undefined>)[clave] ?? textos.app.nombre;
}

function pedirAyuda(mensaje: string, donde: string): void {
  // La tienda se pide al pulsar: quien use esto sin Pinia no la necesita.
  useLobo().borrador = prepararPregunta(textos.p11a.ayuda.pregunta, {
    herramienta: donde,
    error: mensaje,
  }).texto;
}

/**
 * Las salidas de un error: pedir ayuda a Zen-Pas (con la pregunta escrita y sin enviar), buscar la
 * causa con Doctor (si no hay un diálogo abierto) y reportarlo.
 */
export function accionesError(mensaje: string, donde: string, cerrar: () => void): VNode {
  return h('div', { class: 'wc-acciones-aviso' }, [
    h(
      NButton,
      {
        size: 'small',
        type: 'primary',
        ghost: true,
        'data-testid': 'pedir-ayuda-zenpas',
        onClick: () => {
          pedirAyuda(mensaje, donde);
          cerrar();
        },
      },
      { default: () => textos.p11a.ayuda.pedir },
    ),
    ofrecerDoctor()
      ? h(
          NButton,
          {
            size: 'small',
            type: 'info',
            ghost: true,
            'data-testid': 'ir-a-doctor',
            onClick: () => {
              irADoctor();
              cerrar();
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
          solicitudes.reporte = { paso: pasoDesdeError(donde, mensaje) };
          cerrar();
        },
      },
      { default: () => textos.reporte.esteError },
    ),
  ]);
}

/**
 * Ningún error se queda sin salida (19-dic): los avisos de error que una pantalla lanza por su
 * cuenta reciben las mismas acciones que los de `useAccion`, y los mensajes breves, un enlace para
 * pedir ayuda. Se hace una sola vez, en la raíz, sobre las funciones que comparte toda la ventana.
 */
export function ponerAyudaEnErrores(notificacion: NotificationApi, mensaje: MessageApi): void {
  const avisar = notificacion.error;
  notificacion.error = (o) => {
    if (o.action || typeof o.content !== 'string') return avisar(o);
    const texto = o.content;
    const aviso = avisar({
      ...o,
      duration: o.duration === undefined ? undefined : Math.max(o.duration, 10000),
      keepAliveOnHover: true,
      action: () => accionesError(texto, pantallaActual(), () => aviso.destroy()),
    });
    return aviso;
  };
  const decir = mensaje.error;
  mensaje.error = (contenido, o) => {
    if (typeof contenido !== 'string') return decir(contenido, o);
    const m = decir(
      () =>
        h('span', { class: 'wc-mensaje-ayuda' }, [
          h('span', contenido),
          h(
            NButton,
            {
              text: true,
              type: 'primary',
              'data-testid': 'pedir-ayuda-zenpas',
              onClick: () => {
                pedirAyuda(contenido, pantallaActual());
                m.destroy();
              },
            },
            { default: () => textos.p11a.ayuda.pedir },
          ),
        ]),
      { ...o, duration: Math.max(o?.duration ?? 0, 8000), keepAliveOnHover: true },
    );
    return m;
  };
}
