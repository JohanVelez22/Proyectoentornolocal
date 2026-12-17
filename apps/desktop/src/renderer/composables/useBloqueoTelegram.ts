import { useNotification } from 'naive-ui';
import { watch } from 'vue';
import { textos } from '../i18n';
import { useTelegram } from '../stores/telegram';

/**
 * Cuando se bloquean las acciones remotas por PIN incorrectos (P9b), avisa con una notificación en
 * la app; el núcleo también lo avisa en el chat. Cada bloqueo nuevo, y el que siga vigente al abrir
 * la app, se avisa una vez. El estado de la conexión se ve en Control remoto, en el menú.
 */
export function useBloqueoTelegram(): void {
  const telegram = useTelegram();
  const notification = useNotification();
  const t = textos.telegramPantalla.indicador;
  watch(
    () => telegram.bloqueadoHasta,
    (hasta, antes) => {
      if (!hasta || hasta === antes) return;
      const hora = new Date(hasta).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      notification.error({
        title: t.notificacionTitulo,
        content: t.notificacion.replace('{hora}', hora),
        duration: 0,
      });
    },
  );
}
