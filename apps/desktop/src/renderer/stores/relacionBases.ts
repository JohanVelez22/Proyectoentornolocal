import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { RelacionBaseProyecto } from '../../shared/api';
import { api } from '../api';

/** Nombres iguales según el motor: PostgreSQL distingue mayúsculas; MySQL/MariaDB en Windows no. */
export function mismaBase(servicio: string, a: string, b: string): boolean {
  return servicio === 'postgresql' ? a === b : a.toLowerCase() === b.toLowerCase();
}

/**
 * Qué base usa cada proyecto (P10): la lee el núcleo del .env o wp-config.php de cada proyecto,
 * sin la clave. La comparten la sección «Base de datos» del proyecto y la etiqueta «Proyecto» de
 * Bases de datos; se vuelve a pedir al abrir cada pantalla y tras crear o encender algo.
 */
export const useRelacionBases = defineStore('relacionBases', () => {
  const lista = ref<RelacionBaseProyecto[] | null>(null);
  const cargando = ref(false);
  let enVuelo: Promise<void> | null = null;

  const porSitio = computed(() => new Map((lista.value ?? []).map((r) => [r.sitioId, r])));

  function cargar(): Promise<void> {
    enVuelo ??= (async () => {
      cargando.value = true;
      try {
        lista.value = await api().adminer.relacion();
      } catch {
        // Sin relación: cada pantalla sigue funcionando, solo sin la etiqueta.
        lista.value ??= [];
      } finally {
        cargando.value = false;
        enVuelo = null;
      }
    })();
    return enVuelo;
  }

  /**
   * Ids de los proyectos que usan la base `nombre` de `objetivo`: un id de instancia
   * (`mysql@8.4`) o el motor a secas, que es su instancia predeterminada (como en `bd.objetivo`).
   */
  function proyectosDe(objetivo: string, servicio: string, nombre: string): string[] {
    const esInstancia = (r: RelacionBaseProyecto): boolean =>
      !!r.instancia &&
      (r.instancia.id === objetivo ||
        (!objetivo.includes('@') &&
          r.instancia.servicio === objetivo &&
          r.instancia.predeterminada));
    return (lista.value ?? [])
      .filter((r) => r.base && esInstancia(r) && mismaBase(servicio, r.base.nombre, nombre))
      .map((r) => r.sitioId);
  }

  return { lista, cargando, porSitio, cargar, proyectosDe };
});
