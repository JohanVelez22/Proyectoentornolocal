import { onBeforeUnmount, ref } from 'vue';

/**
 * Segundos que lleva una instalación en curso: el progreso visible de los botones que instalan
 * (winget y npm no dan un porcentaje fiable). Se para solo al desmontar el componente.
 */
export function useCronometro() {
  const segundos = ref(0);
  let id: ReturnType<typeof setInterval> | null = null;

  function parar(): void {
    if (id !== null) clearInterval(id);
    id = null;
  }

  function empezar(): void {
    parar();
    segundos.value = 0;
    id = setInterval(() => {
      segundos.value++;
    }, 1000);
  }

  onBeforeUnmount(parar);
  return { segundos, empezar, parar };
}
