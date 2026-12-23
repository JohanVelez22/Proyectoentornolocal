import { NButton, useMessage, useNotification } from 'naive-ui';
import { h } from 'vue';
import { api } from '../api';
import { textos } from '../i18n';

/**
 * Aviso de «archivo guardado» como el de un navegador al terminar una descarga: dice dónde quedó y
 * ofrece «Abrir carpeta», que abre el explorador con el archivo seleccionado (nunca lo abre ni lo
 * ejecuta). Úselo en lugar de `message.success(…)` cuando la acción deja un archivo en disco.
 */
export function useAvisoGuardado(): {
  avisarGuardado: (ruta: string, titulo: string) => void;
} {
  const notification = useNotification();
  const message = useMessage();

  function avisarGuardado(ruta: string, titulo: string): void {
    const aviso = notification.success({
      title: titulo,
      duration: 8000,
      keepAliveOnHover: true,
      action: () =>
        h(
          NButton,
          {
            size: 'small',
            type: 'primary',
            ghost: true,
            'data-abrir-carpeta': '',
            onClick: () => {
              aviso.destroy();
              api()
                .sistema.mostrarEnCarpeta(ruta)
                .catch(() => message.error(textos.acciones.abrirCarpetaFallo));
            },
          },
          { default: () => textos.acciones.abrirCarpeta },
        ),
    });
  }

  return { avisarGuardado };
}
