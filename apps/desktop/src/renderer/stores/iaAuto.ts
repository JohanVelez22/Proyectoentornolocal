import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api, type ErrorIpc } from '../api';
import { textos } from '../i18n';
import { mensajeDeError } from '../utilidades/errores';
import {
  guardarIncrustaciones,
  nombreInstalado,
  versionConHuella,
  type PlanIaAuto,
} from '../utilidades/primerArranqueIa';
import { useChat } from './chat';
import { useIa } from './ia';
import { useLobo } from './lobo';
import { usePreferencias } from './preferencias';
import { useServicios } from './servicios';

export type FaseIaAuto =
  'inactivo' | 'instalar' | 'iniciar' | 'descargar' | 'asignar' | 'listo' | 'cancelado' | 'error';

/** Veces que se pregunta a Ollama recién encendido antes de darlo por caído, y la pausa entre ellas. */
const INTENTOS_RESPUESTA = 20;
const PAUSA_RESPUESTA_MS = 500;

function almacenLocal(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Preparación automática de la IA local al terminar los primeros pasos (P6): instala Ollama (solo
 * una versión con huella), lo inicia, descarga el plan y lo asigna a Zen-Pas, al Chat y a las
 * incrustaciones, sin más preguntas. Vive en un almacén para que cerrar el asistente no la corte:
 * el avance de las descargas sigue viéndose en IA › Local. Se puede cancelar en cualquier fase.
 */
export const useIaAuto = defineStore('iaAuto', () => {
  const t = textos.prepararIa;
  const fase = ref<FaseIaAuto>('inactivo');
  const plan = ref<PlanIaAuto | null>(null);
  const error = ref<string | null>(null);
  /** Modelo que se está descargando ahora. */
  const modelo = ref<string | null>(null);
  let version: string | null = null;
  let cancelada = false;

  const enMarcha = computed(() =>
    ['instalar', 'iniciar', 'descargar', 'asignar'].includes(fase.value),
  );

  function fallar(mensaje: string): void {
    error.value = mensaje;
    fase.value = 'error';
  }

  async function responde(pausa: number): Promise<boolean> {
    for (let i = 0; i < INTENTOS_RESPUESTA && !cancelada; i++) {
      try {
        await api().ia.modelos();
        return true;
      } catch {
        await new Promise((r) => setTimeout(r, pausa));
      }
    }
    return false;
  }

  async function correr(p: PlanIaAuto, pausa: number): Promise<void> {
    const servicios = useServicios();
    const ia = useIa();
    await servicios.cargarInstalados('ollama').catch(() => []);
    await servicios.recargarEstados().catch(() => undefined);
    const instalado = (): boolean => (servicios.instalados['ollama']?.length ?? 0) > 0;
    const encendido = (): boolean => servicios.porId['ollama']?.estado === 'encendido';

    if (!instalado()) {
      // Un Ollama ajeno que ya responde: sus modelos los lleva ese programa, no se le descarga nada.
      if (await ia.sondearOllama()) return fallar(t.elegir.externo);
      fase.value = 'instalar';
      const r = await api().instalador.listarVersiones('ollama');
      const v = versionConHuella(r.versiones);
      if (!v) return fallar(t.instalar.sinHuella);
      version = v.version;
      // Solo servicio y versión: el proceso principal resuelve la URL y exige la huella.
      await api().instalador.instalar({ servicio: 'ollama', version: v.version });
      version = null;
      await servicios.cargarInstalados('ollama').catch(() => []);
    }
    if (cancelada) return;

    if (!encendido()) {
      fase.value = 'iniciar';
      await api().servicios.iniciar('ollama');
      await servicios.recargarEstados().catch(() => undefined);
    }
    if (!(await responde(pausa))) {
      if (!cancelada) fallar(t.iniciar.fallo);
      return;
    }

    fase.value = 'descargar';
    await ia.cargarModelos();
    for (const m of p.pendientes) {
      if (cancelada) return;
      if (
        nombreInstalado(
          m.nombre,
          (ia.modelos ?? []).map((x) => x.nombre),
        )
      )
        continue;
      modelo.value = m.nombre;
      ia.descartar(m.nombre);
      // El `pull` de Ollama que ya usa IA › Local: el avance llega al almacén de IA.
      await ia.descargar(m.nombre);
      const d = ia.descargas[m.nombre.trim().toLowerCase()];
      if (d?.estado === 'error') return fallar(d.error ?? t.descargar.fallo);
      if (d?.estado !== 'listo') {
        cancelada = true;
        return;
      }
    }
    modelo.value = null;
    if (cancelada) return;

    fase.value = 'asignar';
    const lobo = useLobo();
    const chat = useChat();
    await Promise.all([lobo.cargarEstado(), chat.cargarEstado()]);
    const nombres = (ia.modelos ?? []).map((x) => x.nombre);
    const elegido = nombreInstalado(p.chat.nombre, nombres) ?? p.chat.nombre;
    lobo.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: elegido });
    chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: elegido });
    if (p.incrustaciones) {
      guardarIncrustaciones(
        almacenLocal(),
        nombreInstalado(p.incrustaciones.nombre, nombres) ?? p.incrustaciones.nombre,
      );
    }
    fase.value = 'listo';
  }

  /** Empieza (o reintenta) la preparación. No hace nada si ya está en marcha. */
  async function empezar(p: PlanIaAuto, pausa = PAUSA_RESPUESTA_MS): Promise<void> {
    if (enMarcha.value) return;
    plan.value = p;
    error.value = null;
    modelo.value = null;
    version = null;
    cancelada = false;
    fase.value = 'instalar';
    // Ya se le ofreció la IA local: la guía no vuelve a abrirse sola.
    const preferencias = usePreferencias();
    if (!preferencias.asistenteIaVisto) {
      void preferencias.marcarAsistenteIaVisto().catch(() => undefined);
    }
    try {
      await correr(p, pausa);
    } catch (e) {
      const codigo = (e as ErrorIpc | null)?.codigo;
      if (codigo === 'conversor.cancelado') cancelada = true;
      else if (!cancelada) fallar(mensajeDeError(e));
    } finally {
      modelo.value = null;
      version = null;
      // `correr` cambia la fase por el camino: aquí se lee la de ahora, no la del principio.
      if (cancelada && (fase.value as FaseIaAuto) !== 'error') fase.value = 'cancelado';
    }
  }

  /** Corta lo que esté en curso: la instalación de Ollama o la descarga del modelo. */
  async function cancelar(): Promise<void> {
    if (!enMarcha.value) return;
    cancelada = true;
    if (fase.value === 'instalar' && version) {
      await api()
        .instalador.cancelar({ servicio: 'ollama', version })
        .catch(() => false);
    } else if (fase.value === 'descargar' && modelo.value) {
      await useIa()
        .cancelar(modelo.value)
        .catch(() => undefined);
    }
  }

  async function reintentar(): Promise<void> {
    if (plan.value) await empezar(plan.value);
  }

  /** Al abrir de nuevo el asistente: se olvida una corrida ya terminada. */
  function reiniciar(): void {
    if (enMarcha.value) return;
    fase.value = 'inactivo';
    plan.value = null;
    error.value = null;
  }

  return { fase, plan, error, modelo, enMarcha, empezar, cancelar, reintentar, reiniciar };
});
