import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { EstadoAgenda, EstadoReloj, EventoExterno } from '../../shared/api';
import { api } from '../api';
import {
  cronometroNuevo,
  iniciar as iniciarCrono,
  marcarVuelta,
  pausar as pausarCrono,
  type EstadoCronometro,
} from '../utilidades/reloj';

/**
 * Estado de la Agenda y del Reloj (P10). El proceso principal es la fuente de la verdad: la
 * ventana carga el estado y lo vuelve a cargar cuando llega `agenda:cambio` o `reloj:cambio`
 * (varias llamadas seguidas se juntan en una). El cronómetro vive aquí, no en el panel, para que
 * siga contando al cambiar de pestaña o cerrar el cajón de Herramientas.
 */
export const useAgenda = defineStore('agenda', () => {
  const estado = ref<EstadoAgenda | null>(null);
  const google = ref<EventoExterno[]>([]);
  let bajas: (() => void)[] = [];
  let pendiente = false;
  let cargando: Promise<void> | null = null;

  async function cargar(): Promise<void> {
    if (cargando) {
      pendiente = true;
      return cargando;
    }
    cargando = (async () => {
      try {
        do {
          pendiente = false;
          const [e, g] = await Promise.all([api().agenda.estado(), api().agenda.googleEventos()]);
          estado.value = e;
          google.value = g;
        } while (pendiente);
      } finally {
        cargando = null;
      }
    })();
    return cargando;
  }

  /** Carga el estado y se suscribe a los cambios (una sola vez). */
  async function iniciar(): Promise<void> {
    if (bajas.length === 0)
      bajas = [api().on('agenda:cambio', () => void cargar().catch(() => undefined))];
    if (!estado.value) await cargar();
  }

  function detener(): void {
    for (const b of bajas) b();
    bajas = [];
  }

  return { estado, google, cargar, iniciar, detener };
});

export const useReloj = defineStore('reloj', () => {
  const estado = ref<EstadoReloj | null>(null);
  const cronometro = ref<EstadoCronometro>(cronometroNuevo());
  let bajas: (() => void)[] = [];
  let pendiente = false;
  let cargando: Promise<void> | null = null;

  async function cargar(): Promise<void> {
    if (cargando) {
      pendiente = true;
      return cargando;
    }
    cargando = (async () => {
      try {
        do {
          pendiente = false;
          estado.value = await api().reloj.estado();
        } while (pendiente);
      } finally {
        cargando = null;
      }
    })();
    return cargando;
  }

  async function iniciar(): Promise<void> {
    if (bajas.length === 0)
      bajas = [api().on('reloj:cambio', () => void cargar().catch(() => undefined))];
    if (!estado.value) await cargar();
  }

  function detener(): void {
    for (const b of bajas) b();
    bajas = [];
  }

  // Cronómetro: reloj monótono (`performance.now`), sin saltos si cambia la hora del sistema.
  const ahoraCrono = (): number => performance.now();
  const arrancarCronometro = (): void =>
    void (cronometro.value = iniciarCrono(cronometro.value, ahoraCrono()));
  const pausarCronometro = (): void =>
    void (cronometro.value = pausarCrono(cronometro.value, ahoraCrono()));
  const vueltaCronometro = (): void =>
    void (cronometro.value = marcarVuelta(cronometro.value, ahoraCrono()));
  const reiniciarCronometro = (): void => void (cronometro.value = cronometroNuevo());

  return {
    estado,
    cronometro,
    cargar,
    iniciar,
    detener,
    ahoraCrono,
    arrancarCronometro,
    pausarCronometro,
    vueltaCronometro,
    reiniciarCronometro,
  };
});
