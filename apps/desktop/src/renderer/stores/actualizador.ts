import type { EstadoActualizador } from '@pel/core';
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api } from '../api';
import { traducirError, type ErrorIpc } from '../utilidades/errores';

/**
 * Actualizador de la app (F3). El núcleo decide todo: aquí solo se muestra el estado y se
 * mandan las decisiones del usuario. «Más tarde» no guarda nada (solo evita que el mismo aviso
 * se abra otra vez en esta sesión); «Omitir esta versión» sí queda guardado.
 */
export const useActualizador = defineStore('actualizador', () => {
  const estado = ref<EstadoActualizador | null>(null);
  const dialogo = ref(false);
  const ocupado = ref<'comprobar' | 'descargar' | 'instalar' | null>(null);
  const falla = ref<ErrorIpc | null>(null);
  /** Versión pospuesta con «Más tarde» en esta sesión. */
  let pospuesta: string | null = null;
  let baja: (() => void) | null = null;

  function aplicar(e: EstadoActualizador): void {
    estado.value = e;
    if (e.fase === 'disponible' && e.nueva !== null && e.nueva !== pospuesta) dialogo.value = true;
  }

  async function iniciar(): Promise<void> {
    if (baja) return;
    baja = api().on('actualizador:estado', aplicar);
    try {
      aplicar(await api().actualizador.estado());
    } catch {
      // sin actualizador (desarrollo): la pantalla muestra solo los ajustes
    }
  }

  function detener(): void {
    baja?.();
    baja = null;
  }

  async function ejecutar<T>(que: 'comprobar' | 'descargar' | 'instalar', fn: () => Promise<T>) {
    ocupado.value = que;
    falla.value = null;
    try {
      return await fn();
    } catch (e) {
      falla.value = e as ErrorIpc;
      return undefined;
    } finally {
      ocupado.value = null;
    }
  }

  /** «Buscar ahora»: vuelve a avisar aunque antes se hubiera pospuesto. */
  async function comprobarAhora(): Promise<void> {
    pospuesta = null;
    const e = await ejecutar('comprobar', () => api().actualizador.comprobar());
    if (e) aplicar(e);
  }

  /** «Actualizar ahora»: descarga y verifica; NO instala. */
  async function actualizarAhora(): Promise<void> {
    const e = await ejecutar('descargar', () => api().actualizador.descargar());
    if (e) aplicar(e);
  }

  /** «Instalar y reiniciar»: el segundo clic, con la confirmación explícita. */
  async function instalar(): Promise<void> {
    await ejecutar('instalar', () => api().actualizador.instalar(true));
  }

  /** Sin clave de publicación: solo la página de versiones de GitHub (dirección fija en el main). */
  async function abrirPagina(): Promise<void> {
    await ejecutar('comprobar', () => api().actualizador.abrirPagina());
  }

  /** «Reportar un problema o pedir una función»: abre las incidencias del repositorio público. */
  async function reportarProblema(): Promise<void> {
    await ejecutar('comprobar', () => api().actualizador.reportarProblema());
  }

  function masTarde(): void {
    pospuesta = estado.value?.nueva ?? null;
    dialogo.value = false;
  }

  async function omitir(): Promise<void> {
    const v = estado.value?.nueva;
    if (!v) return;
    const e = await ejecutar('comprobar', () => api().actualizador.omitir(v));
    if (e) aplicar(e);
    dialogo.value = false;
  }

  async function olvidarOmitida(): Promise<void> {
    const e = await ejecutar('comprobar', () => api().actualizador.olvidarOmitida());
    if (e) aplicar(e);
  }

  async function configurar(buscarAlAbrir: boolean): Promise<void> {
    const e = await ejecutar('comprobar', () => api().actualizador.configurar({ buscarAlAbrir }));
    if (e) aplicar(e);
  }

  /** Texto del último error (de una acción o del propio estado), ya traducido. */
  const errorTexto = computed<string | null>(() => {
    if (falla.value) return traducirError(falla.value);
    const codigo = estado.value?.error;
    return codigo ? traducirError({ codigo }) : null;
  });

  return {
    estado,
    dialogo,
    ocupado,
    errorTexto,
    iniciar,
    detener,
    comprobarAhora,
    abrirPagina,
    reportarProblema,
    actualizarAhora,
    instalar,
    masTarde,
    omitir,
    olvidarOmitida,
    configurar,
  };
});
