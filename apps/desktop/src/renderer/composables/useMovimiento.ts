import { computed, onBeforeUnmount, ref, type ComputedRef } from 'vue';
import { usePreferencias } from '../stores/preferencias';

/**
 * ¿Se pueden animar los trazos del diagrama? Sí si el sistema no pide reducir el movimiento o si la
 * persona lo forzó en Ajustes («Mostrar animaciones aunque Windows las tenga apagadas»). Escucha el
 * cambio de la preferencia del sistema mientras el componente está montado.
 */
export function useMovimiento(): ComputedRef<boolean> {
  const preferencias = usePreferencias();
  const consulta =
    typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reducido = ref(consulta?.matches === true);
  const alCambiar = (e: MediaQueryListEvent): void => {
    reducido.value = e.matches;
  };
  consulta?.addEventListener?.('change', alCambiar);
  onBeforeUnmount(() => consulta?.removeEventListener?.('change', alCambiar));
  return computed(() => !reducido.value || preferencias.animacionesForzadas);
}
