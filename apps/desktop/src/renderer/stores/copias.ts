import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { EstadoCopias } from '../../shared/api';
import { api } from '../api';

/**
 * Copias de seguridad (G3d) para la ventana: el estado que publica el núcleo (sin claves ni
 * contraseña: solo si están guardadas). Se mantiene al día con el evento `copias:estado`; lo
 * usan Ajustes, la línea de Inicio, el menú de los proyectos y el diálogo Respaldar.
 */
export const useCopias = defineStore('copias', () => {
  const estado = ref<EstadoCopias | null>(null);
  let baja: (() => void) | null = null;

  const configuradas = computed(() => !!estado.value?.config.destino);

  async function cargar(): Promise<EstadoCopias> {
    const e = await api().copias.estado();
    estado.value = e;
    return e;
  }

  /** Se suscribe a los cambios (una sola vez) y lee el estado actual. */
  function iniciar(): void {
    if (baja) return;
    baja = api().on('copias:estado', (e) => {
      estado.value = e;
    });
    void cargar().catch(() => undefined);
  }

  function fijar(e: EstadoCopias): void {
    estado.value = e;
  }

  return { estado, configuradas, cargar, iniciar, fijar };
});
