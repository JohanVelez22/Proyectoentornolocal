import { ref } from 'vue';
import { api } from '../api';
import { idioma, textos } from '../i18n';
import { useChat } from '../stores/chat';
import { mensajeDeError } from '../utilidades/errores';

/**
 * «Traducir y explicar», compartido por el editor, los registros, los errores de la depuración y los
 * terminales. Traduce el texto seleccionado al idioma de la app con el modelo ya elegido para el Chat
 * y, si es un error, explica qué significa y cómo arreglarlo. El núcleo siempre envía sin secretos; un
 * modelo en la nube exige antes su aviso, igual que el Chat (si no, se dice y no se envía nada).
 */
export function useTraducir() {
  const chat = useChat();
  const resultado = ref<string | null>(null);
  const cargando = ref(false);
  const error = ref<string | null>(null);
  let id: string | null = null;

  async function traducir(texto: string): Promise<void> {
    const t = (texto ?? '').trim();
    if (t === '' || cargando.value) return;
    const tr = textos.p8.traducir;
    resultado.value = null;
    error.value = null;
    if (chat.saleDelEquipo && !chat.nubeAceptada) {
      error.value = tr.nubeNoAceptada;
      return;
    }
    cargando.value = true;
    id = crypto.randomUUID();
    // El modelo es dato plano (tipo/id); se clona para no mandar un proxy reactivo por el IPC.
    const motor = JSON.parse(JSON.stringify(chat.seleccion));
    try {
      const r = await api().agente.traducir({ id, motor, idioma: idioma.value, texto: t });
      const salida = r.texto.trim();
      if (salida === '') error.value = tr.vacio;
      else resultado.value = salida;
    } catch (e) {
      error.value = mensajeDeError(e);
    } finally {
      cargando.value = false;
      id = null;
    }
  }

  function cancelar(): void {
    if (id)
      void api()
        .agente.detener(id)
        .catch(() => undefined);
    cargando.value = false;
  }

  function limpiar(): void {
    resultado.value = null;
    error.value = null;
  }

  return { resultado, cargando, error, traducir, cancelar, limpiar };
}
