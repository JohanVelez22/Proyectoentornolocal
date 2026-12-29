import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type {
  EstadoConfianza,
  Hallazgo,
  ResultadoFirefox,
  ResultadoReparacion,
} from '../../shared/api';
import { api } from '../api';

export type GravedadDoctor = Hallazgo['gravedad'];

/** Estado de la reparación de un hallazgo en esta pantalla. */
export type EstadoReparacion =
  | { estado: 'aplicando' }
  | { estado: 'hecha'; codigo?: string; aviso?: string }
  | { estado: 'fallida'; codigo?: string };

const ORDEN: readonly GravedadDoctor[] = ['error', 'aviso', 'info'];

const codigoDe = (e: unknown): string | undefined => {
  const c = (e as { codigo?: unknown } | null)?.codigo;
  return typeof c === 'string' ? c : undefined;
};

/**
 * Hallazgos del Doctor, sus reparaciones y la confianza de la CA (Node, Python, Firefox).
 * Ninguna reparación corre sin `confirmacion: true`, que solo pasa el diálogo de la pantalla.
 */
export const useDoctor = defineStore('doctor', () => {
  const hallazgos = ref<Hallazgo[]>([]);
  const revisando = ref(false);
  const cargado = ref(false);
  /** Se sabe de una revisión terminada: solo entonces «sin hallazgos» significa «todo en orden». */
  const revisado = ref(false);
  const reparaciones = ref<Record<string, EstadoReparacion>>({});
  const confianza = ref<EstadoConfianza | null>(null);
  const enCurso = new Map<string, Promise<void>>();
  /** Hallazgos con su detalle desplegado: sobrevive a salir de la pantalla y volver. */
  const abiertos = ref<Record<string, boolean>>({});
  function alternarAbierto(id: string): void {
    abiertos.value = { ...abiertos.value, [id]: !abiertos.value[id] };
  }

  const porGravedad = computed(() =>
    ORDEN.map((gravedad) => ({
      gravedad,
      hallazgos: hallazgos.value.filter((h) => h.gravedad === gravedad),
    })).filter((g) => g.hallazgos.length > 0),
  );

  /** Último resultado conocido (también el de la revisión en segundo plano al iniciar). */
  async function cargar(): Promise<void> {
    hallazgos.value = await api().doctor.ultimo();
    cargado.value = true;
    revisado.value =
      hallazgos.value.length > 0 ||
      (await api()
        .doctor.revisado()
        .catch(() => false));
  }

  /** Hallazgos que se están volviendo a comprobar uno por uno (su botón, no el de los demás). */
  const comprobando = ref<Record<string, boolean>>({});
  const hayComprobacion = (): boolean => Object.keys(comprobando.value).length > 0;

  /** Cuándo terminó la última revisión hecha desde esta ventana. */
  let revisadoEn = 0;
  /**
   * Con problemas en la lista, vuelve a mirar si siguen ahí (al regresar a la pantalla o a la
   * ventana): quien apagó un servicio o liberó un puerto por fuera no debe seguir viendo el aviso.
   */
  function hayQueVolverAMirar(margenMs: number): boolean {
    return (
      hallazgos.value.length > 0 &&
      !revisando.value &&
      !enSilencio &&
      !hayComprobacion() &&
      enCurso.size === 0 &&
      Date.now() - revisadoEn > margenMs
    );
  }

  /** Repaso en silencio en marcha: no se encima otro ni se ve en pantalla. */
  let enSilencio = false;
  async function revisar(callado = false): Promise<void> {
    if (callado) enSilencio = true;
    else revisando.value = true;
    try {
      // Sin ids revisa todas las áreas: el resultado ya es el estado completo.
      const todos = await api().doctor.revisar();
      // Si mientras tanto se pidió algo a mano, manda eso y no este repaso.
      if (callado && (revisando.value || enCurso.size > 0 || hayComprobacion())) return;
      hallazgos.value = todos;
      cargado.value = true;
      revisado.value = true;
      reparaciones.value = {};
    } finally {
      revisadoEn = Date.now();
      if (callado) enSilencio = false;
      else revisando.value = false;
    }
  }

  /** Vuelve a mirar solo el área de ese hallazgo. Devuelve si el problema sigue ahí. */
  async function comprobar(h: Hallazgo): Promise<boolean> {
    comprobando.value = { ...comprobando.value, [h.id]: true };
    try {
      const nuevos = await api().doctor.revisar([h.revision]);
      const primero = hallazgos.value.findIndex((x) => x.revision === h.revision);
      const otros = hallazgos.value.filter((x) => x.revision !== h.revision);
      // En el mismo sitio de la lista: las demás tarjetas ni se mueven ni se vuelven a comprobar.
      otros.splice(primero < 0 ? otros.length : primero, 0, ...nuevos);
      hallazgos.value = otros;
      const { [h.id]: _vieja, ...resto } = reparaciones.value;
      void _vieja;
      reparaciones.value = resto;
      return nuevos.some((x) => x.id === h.id);
    } finally {
      const { [h.id]: _fin, ...resto } = comprobando.value;
      void _fin;
      comprobando.value = resto;
    }
  }

  /**
   * Aplica la reparación ya confirmada en el diálogo. Un segundo pedido del mismo hallazgo
   * mientras corre el primero no vuelve a llamar.
   */
  function reparar(
    hallazgoId: string,
    confirmacion: true,
    reparacionId?: 'cambiar-puerto',
    seleccion?: string[],
  ): Promise<void> {
    const previa = enCurso.get(hallazgoId);
    if (previa) return previa;
    reparaciones.value = { ...reparaciones.value, [hallazgoId]: { estado: 'aplicando' } };
    const p = (async () => {
      let fin: EstadoReparacion;
      try {
        const r: ResultadoReparacion =
          seleccion === undefined
            ? await api().doctor.reparar(hallazgoId, confirmacion, reparacionId)
            : await api().doctor.reparar(hallazgoId, confirmacion, reparacionId, seleccion);
        fin = r.ok
          ? {
              estado: 'hecha',
              ...(r.codigo ? { codigo: r.codigo } : {}),
              ...(r.aviso ? { aviso: r.aviso } : {}),
            }
          : { estado: 'fallida', ...(r.codigo ? { codigo: r.codigo } : {}) };
      } catch (e) {
        const codigo = codigoDe(e);
        fin = { estado: 'fallida', ...(codigo ? { codigo } : {}) };
      }
      reparaciones.value = { ...reparaciones.value, [hallazgoId]: fin };
      if (fin.estado === 'hecha') {
        await cargar().catch(() => undefined);
        void cargarConfianza().catch(() => undefined);
      }
    })().finally(() => enCurso.delete(hallazgoId));
    enCurso.set(hallazgoId, p);
    return p;
  }

  async function cargarConfianza(): Promise<void> {
    confianza.value = await api().confianza.estado();
  }

  /** NODE_EXTRA_CA_CERTS del usuario (confirmado en el diálogo). */
  async function cambiarNode(activar: boolean, confirmacion: true): Promise<void> {
    confianza.value = await api().confianza.nodeGlobal(activar, confirmacion);
  }

  /**
   * user.js de los perfiles de Firefox (confirmado en el diálogo); resultado por perfil. Los
   * perfiles fuera de la carpeta de Firefox solo con `confirmacionFuera` (casilla aparte).
   */
  async function cambiarFirefox(
    activar: boolean,
    confirmacion: true,
    confirmacionFuera?: true,
  ): Promise<ResultadoFirefox[]> {
    const r = await api().confianza.firefox(activar, confirmacion, confirmacionFuera);
    await cargarConfianza().catch(() => undefined);
    return r;
  }

  return {
    hallazgos,
    revisando,
    cargado,
    revisado,
    reparaciones,
    confianza,
    porGravedad,
    cargar,
    revisar,
    comprobando,
    comprobar,
    hayQueVolverAMirar,
    reparar,
    cargarConfianza,
    cambiarNode,
    cambiarFirefox,
    abiertos,
    alternarAbierto,
  };
});
