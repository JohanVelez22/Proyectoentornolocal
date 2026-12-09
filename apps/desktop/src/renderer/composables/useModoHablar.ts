import { reactive, readonly } from 'vue';

/**
 * Q11: ¿hay una conversación por voz en marcha (y dónde)? Una sola a la vez en toda la ventana.
 * Lo consultan Zen-Pas y el Chat para no leer además en voz alta la respuesta con «Leer
 * respuestas automáticamente» (ya la va diciendo el modo «Hablar»).
 */
const estado = reactive({ activo: false, origen: null as 'zenpas' | 'chat' | null });

/** Quien empieza una conversación para la que estuviera en marcha en el otro sitio. */
let pararOtra: (() => void) | null = null;

export function useModoHablar() {
  return {
    estado: readonly(estado),
    /** Marca el modo como activo aquí; si había otro en marcha (en el otro panel), lo para. */
    activar(origen: 'zenpas' | 'chat', parar: () => void): void {
      if (pararOtra && pararOtra !== parar) pararOtra();
      pararOtra = parar;
      estado.activo = true;
      estado.origen = origen;
    },
    desactivar(parar: () => void): void {
      if (pararOtra !== parar) return;
      pararOtra = null;
      estado.activo = false;
      estado.origen = null;
    },
  };
}
