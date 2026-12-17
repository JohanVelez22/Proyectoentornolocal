import { nextTick, onMounted, ref, watch, type Ref } from 'vue';

/** Lo que tarda la ventana en asentarse al abrir: hasta entonces el tema entra sin fundido. */
const ASENTADO_MS = 1500;

/**
 * Cambio de tema con un fundido suave (17 dic). El navegador guarda una imagen de la ventana con el
 * tema anterior y la funde con la nueva: todo cambia a la vez, letras y fondos, sin que cada pieza
 * anime su color por su cuenta (eso dejaba letras que llegaban tarde).
 *
 * Devuelve el tema y el acento que se PINTAN, que siguen a los elegidos. Sin fundido: al abrir, con
 * la ventana oculta, si el motor no lo admite o si solo cambió el acento (se mueve en vivo).
 */
export function useTemaSuave<T extends string>(
  temaElegido: Ref<T>,
  acentoElegido: Ref<string | null>,
): { tema: Ref<T>; acento: Ref<string | null> } {
  const tema = ref(temaElegido.value) as Ref<T>;
  const acento = ref(acentoElegido.value);
  let asentado = false;
  onMounted(() => setTimeout(() => (asentado = true), ASENTADO_MS));

  function aplicar(): void {
    tema.value = temaElegido.value;
    acento.value = acentoElegido.value;
  }

  watch(
    [temaElegido, acentoElegido],
    () => {
      const cambiaTema = tema.value !== temaElegido.value;
      if (
        !cambiaTema ||
        !asentado ||
        document.hidden ||
        typeof document.startViewTransition !== 'function'
      ) {
        aplicar();
        return;
      }
      const t = document.startViewTransition(async () => {
        aplicar();
        await nextTick();
      });
      // Otro cambio antes de terminar corta este fundido: el tema ya quedó aplicado.
      t.ready.catch(() => undefined);
      t.finished.catch(() => undefined);
    },
    { flush: 'pre' },
  );

  return { tema, acento };
}
