import { useDialog, useMessage, useNotification } from 'naive-ui';
import type { ResultadoCA } from '../../shared/api';
import { api } from '../api';
import { textos } from '../i18n';
import { useAccion } from './useAccion';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

/**
 * Instalar y quitar la autoridad local, con sus avisos: lo mismo en Ajustes y en Certificados. El
 * sistema pide confirmar al instalar; quitarla se confirma antes aquí. `releer` corre tras cada una.
 */
export function useAutoridad(releer: () => Promise<unknown>): {
  instalar: () => Promise<void>;
  quitar: () => void;
  ocupada: () => boolean;
} {
  const th = textos.ajustes.https;
  const dialog = useDialog();
  const message = useMessage();
  const notification = useNotification();
  const { ejecutar, ocupado } = useAccion();

  async function hacer(accion: () => Promise<ResultadoCA>, exito: string): Promise<void> {
    const r = await ejecutar('ca', async () => {
      const res = await accion();
      await releer();
      return res;
    });
    if (!r) return;
    if (r.ok) message.success(exito);
    else if (r.motivo === 'cancelado') message.info(th.cancelado);
    else
      notification.error({
        title: th.fallo,
        content: r.mensaje,
        duration: 10000,
        keepAliveOnHover: true,
      });
  }

  return {
    instalar: () => hacer(() => api().https.instalarCA(), th.instaladaOk),
    quitar: () => {
      dialog.warning({
        title: th.quitarTitulo,
        content: th.quitarTexto,
        positiveText: th.quitar,
        positiveButtonProps: {
          type: 'error',
          class: 'wc-boton-destructivo',
        } as PropsBotonDestructivo,
        autoFocus: false,
        negativeText: textos.acciones.cancelar,
        onPositiveClick: () => hacer(() => api().https.quitarCA(), th.quitadaOk),
      });
    },
    ocupada: () => ocupado('ca'),
  };
}
