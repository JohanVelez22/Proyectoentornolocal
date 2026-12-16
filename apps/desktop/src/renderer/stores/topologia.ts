import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { ServicioProyecto } from '../../shared/api';
import { api } from '../api';

/**
 * Servicios que usa cada proyecto según su `.env` (vista «Diagrama»). Se pide al núcleo, que solo
 * lee y devuelve ids (nunca valores del `.env`); una carga a la vez.
 */
export const useTopologia = defineStore('topologia', () => {
  const usados = ref<Record<string, ServicioProyecto[]>>({});
  const cargado = ref(false);
  let enCurso: Promise<void> | null = null;

  function cargar(): Promise<void> {
    enCurso ??= api()
      .topologia.servicios()
      .then((r) => {
        usados.value = r;
        cargado.value = true;
      })
      .catch(() => {
        cargado.value = true;
      })
      .finally(() => {
        enCurso = null;
      });
    return enCurso;
  }

  return { usados, cargado, cargar };
});
