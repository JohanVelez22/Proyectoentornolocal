import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { ConexionTelegram, EstadoTelegram } from '@pel/core';
import { api } from '../api';

/** Cómo se muestra Telegram junto a la campana: sin configurar, o su conexión. */
export type IndicadorTelegram = 'sin_configurar' | ConexionTelegram;

/**
 * Estado de Telegram (G3t) para la ventana: lo que el proceso principal publica, sin el token
 * (solo si existe y sus cuatro últimos caracteres). Se mantiene al día con el evento
 * `telegram:estado`.
 */
export const useTelegram = defineStore('telegram', () => {
  const estado = ref<EstadoTelegram | null>(null);
  let baja: (() => void) | null = null;

  const indicador = computed<IndicadorTelegram>(() => {
    const e = estado.value;
    if (!e || !e.token.configurada) return 'sin_configurar';
    return e.conexion;
  });
  /** P9b: hasta cuándo están bloqueadas las acciones remotas (ISO), o null. */
  const bloqueadoHasta = computed(() => estado.value?.seguridad?.bloqueadoHasta ?? null);

  async function cargar(): Promise<void> {
    estado.value = await api().telegram.estado();
  }

  /** Se suscribe a los cambios (una sola vez) y lee el estado actual. */
  function iniciar(): void {
    if (baja) return;
    baja = api().on('telegram:estado', (e) => {
      estado.value = e;
    });
    void cargar().catch(() => undefined);
  }

  function detener(): void {
    baja?.();
    baja = null;
  }

  return { estado, indicador, bloqueadoHasta, cargar, iniciar, detener };
});
