import { computed, type ComputedRef } from 'vue';
import { buscarParecida, type AccionZenPas, type LoQueHay, type Parecida } from '@pel/core';
import { useAgenda, useReloj } from '../stores/agenda';

/**
 * Lo que la persona ya tiene en la Agenda y el Reloj, para que Zen-Pas mire antes de repetir. Todo
 * sale de los almacenes de la ventana: nada de esto llega a un modelo.
 */
export function useLoQueHay(): {
  hay: ComputedRef<LoQueHay>;
  parecida: (a: AccionZenPas) => Parecida | null;
} {
  const agenda = useAgenda();
  const reloj = useReloj();
  void agenda.iniciar().catch(() => undefined);
  void reloj.iniciar().catch(() => undefined);
  const hay = computed<LoQueHay>(() => ({
    recordatorios: agenda.estado?.recordatorios ?? [],
    eventos: agenda.estado?.eventos ?? [],
    notas: agenda.estado?.notas ?? [],
    alarmas: reloj.estado?.alarmas ?? [],
  }));
  return { hay, parecida: (a) => buscarParecida(a, hay.value, Date.now()) };
}
