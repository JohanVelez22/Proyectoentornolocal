import { computed, ref } from 'vue';
import { api } from '../api';
import { textos } from '../i18n';
import { useAccion } from './useAccion';

/**
 * Rama de PHP por defecto (el mismo ajuste que Ajustes › Herramientas): las ramas instaladas, la
 * elegida y la que de verdad usan la terminal y los atajos (la elegida o la más reciente).
 */
export function usePhpPorDefecto() {
  const { ejecutar, ocupado } = useAccion();
  const ramas = ref<string[]>([]);
  const elegida = ref('');
  const efectiva = computed(
    () =>
      elegida.value ||
      [...ramas.value].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0] ||
      null,
  );

  /** Lee el ajuste y las ramas instaladas; cualquier fallo deja los valores como estaban. */
  async function cargar(): Promise<void> {
    const [c, r] = await Promise.allSettled([
      api().config.leer(),
      api().instalador.instalados('php'),
    ]);
    if (c.status === 'fulfilled') elegida.value = c.value.herramientas.phpPorDefecto ?? '';
    if (r.status === 'fulfilled') ramas.value = r.value;
  }

  async function cambiar(valor: string): Promise<void> {
    const antes = elegida.value;
    elegida.value = valor;
    const ok = await ejecutar(
      'php',
      async () => {
        await api().composer.cambiarPhpPorDefecto(valor === '' ? null : valor);
        return true;
      },
      { exito: textos.topologia.phpGuardado },
    );
    if (!ok) elegida.value = antes;
  }

  return { ramas, elegida, efectiva, cargar, cambiar, ocupado: () => ocupado('php') };
}
