import { computed, ref, watch, type Ref } from 'vue';

/**
 * Tooltip de un botón: sale con el ratón encima o al llegar con el teclado (Tab), y se va al
 * salir, al pulsarlo o si el botón se deshabilita. Antes, el clic dejaba el foco en el botón y el
 * tooltip seguía a la vista hasta pulsar en otra parte; y un botón que se deshabilitaba (Atrás sin
 * historial) no recibía `mouseleave` y lo dejaba fijo.
 */
export function useAyudaBoton(deshabilitado?: Ref<boolean | undefined>) {
  const encima = ref(false);
  const foco = ref(false);
  const visible = computed(() => encima.value || foco.value);
  /** El foco que llega justo tras pulsar con el ratón no es del teclado. */
  let porPuntero = false;
  const cerrar = (): void => {
    encima.value = false;
    foco.value = false;
  };
  if (deshabilitado) watch(deshabilitado, (d) => d && cerrar());
  return {
    encima,
    foco,
    visible,
    cerrar,
    eventos: {
      mouseenter: (): void => void (encima.value = true),
      mouseleave: (): void => void (encima.value = false),
      // Solo el foco del teclado: el de un clic con el ratón no deja el tooltip abierto.
      focus: (): void => {
        foco.value = !porPuntero;
        porPuntero = false;
      },
      blur: (): void => void (foco.value = false),
      pointerdown: (): void => {
        porPuntero = true;
        cerrar();
      },
    },
  };
}
