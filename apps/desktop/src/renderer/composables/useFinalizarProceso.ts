import { useDialog, useMessage, useNotification } from 'naive-ui';
import { h } from 'vue';
import { api } from '../api';
import NotaPermiso from '../componentes/comun/NotaPermiso.vue';
import { textos } from '../i18n';
import { mensajeDeError } from '../utilidades/errores';

/** Lo que hace falta para finalizar un proceso de la lista de puertos o de una alerta. */
export interface ProcesoAFinalizar {
  pid: number;
  nombre: string;
  /** Hora de creación de la lista: el núcleo no finaliza un PID reutilizado. */
  creado: string | null;
}

export interface OpcionesFinalizarProceso {
  /** Nombre escrito como confirmación (por defecto, el del proceso). */
  confirmacion?: string;
  /** Mensaje breve si se finaliza sin elevar. */
  exito: (nombre: string) => string;
  /** Justo antes de explicar un acceso denegado (p. ej. para cerrar un modal). */
  alDenegar?: () => void;
}

/** Si el error es un acceso denegado del núcleo, si se puede ofrecer elevar; si no, null. */
export function accesoDenegado(e: unknown): { elevable: boolean } | null {
  const x = e as { codigo?: unknown; datos?: Record<string, unknown> } | null;
  if (!x || x.codigo !== 'procesos.acceso_denegado') return null;
  return { elevable: x.datos?.['elevable'] === 1 };
}

/**
 * Finalizar un proceso con su explicación cuando Windows lo niega (P6b). Si la app no puede
 * (proceso elevado o de otra cuenta), se explica por qué y se dan las alternativas (reiniciar o el
 * Administrador de tareas como administrador). Solo si el núcleo dice que es un servidor de
 * WolfCore Dev (`elevable`), se ofrece «Finalizar con permisos de administrador»: un UAC explícito
 * que el usuario acepta, con el PID y la hora de la lista (la ruta la vuelve a leer el núcleo).
 */
export function useFinalizarProceso() {
  const dialog = useDialog();
  const message = useMessage();
  const notification = useNotification();
  const ta = textos.panel.alertas;

  const avisarError = (e: unknown): void => {
    notification.error({
      title: textos.errores.titulo,
      content: mensajeDeError(e),
      duration: 10000,
      keepAliveOnHover: true,
    });
  };

  function explicarDenegado(
    p: ProcesoAFinalizar,
    confirmacion: string,
    elevable: boolean,
  ): Promise<boolean> {
    return new Promise((resolver) => {
      let finalizado = false;
      const parrafo = (texto: string) =>
        h('p', { style: { margin: '0 0 var(--wc-esp-2)' } }, texto);
      dialog.warning({
        title: ta.denegadoTitulo,
        content: () =>
          h('div', [
            parrafo(ta.denegadoTexto(p.nombre, p.pid)),
            elevable ? parrafo(ta.denegadoAdmin) : null,
            parrafo(ta.denegadoAlternativas),
            elevable ? h(NotaPermiso) : null,
          ]),
        positiveText: elevable ? ta.finalizarAdmin : textos.acciones.cerrar,
        ...(elevable ? { negativeText: textos.acciones.cancelar } : {}),
        onPositiveClick: elevable
          ? async () => {
              try {
                const r = await api().herramientas.finalizarProcesoElevado(p.pid, confirmacion, {
                  creado: p.creado,
                  confirmado: true,
                });
                finalizado = true;
                message.success(ta.finalizadoAdmin(r.nombre));
              } catch (e) {
                avisarError(e);
              }
            }
          : undefined,
        onAfterLeave: () => resolver(finalizado),
      });
    });
  }

  /** Finaliza el proceso; devuelve true si quedó finalizado (con o sin elevar). */
  async function finalizarProceso(
    p: ProcesoAFinalizar,
    o: OpcionesFinalizarProceso,
  ): Promise<boolean> {
    const confirmacion = o.confirmacion ?? p.nombre;
    try {
      const r = await api().herramientas.finalizarProceso(p.pid, confirmacion, {
        creado: p.creado,
      });
      message.success(o.exito(r.nombre));
      return true;
    } catch (e) {
      const d = accesoDenegado(e);
      if (!d) {
        avisarError(e);
        return false;
      }
      o.alDenegar?.();
      return explicarDenegado(p, confirmacion, d.elevable);
    }
  }

  return { finalizarProceso };
}
