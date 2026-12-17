import { ref, watch, type Ref } from 'vue';
import { solicitudes } from './solicitudes';

/**
 * Pestaña de una herramienta que otra parte de la app puede pedir (`solicitudes.pestanaHerramienta`):
 * vale al montarse y también si la herramienta ya estaba abierta.
 */
export function usePestanaPedida(inicial: string, validas: readonly string[]): Ref<string> {
  const pestana = ref(inicial);
  watch(
    () => solicitudes.pestanaHerramienta,
    (p) => {
      if (p === null || !validas.includes(p)) return;
      pestana.value = p;
      solicitudes.pestanaHerramienta = null;
    },
    { immediate: true },
  );
  return pestana;
}
