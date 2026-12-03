import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type {
  ComboIa,
  ConfigProveedorIa,
  EstadoClaveIa,
  ModeloIa,
  ModeloOllama,
  ProgresoIa,
  ProveedorIaPublico,
  SaludProveedorIa,
  TiemposDescargaIa,
} from '../../shared/api';
import type { SugerenciaModeloPublica } from '@pel/core';
import { api } from '../api';
import { mensajeDeError, traducirError } from '../utilidades/errores';

const esCancelacion = (e: unknown): boolean =>
  (e as { codigo?: unknown } | null)?.codigo === 'cancelado';

export type FaseIa = 'preparando' | 'descargando' | 'verificando' | 'guardando' | 'listo';

/** Traduce el `status` en inglés que manda Ollama a una fase que la interfaz sabe nombrar. */
export function faseDe(estado: string): FaseIa {
  const e = estado.toLowerCase();
  if (e === 'success') return 'listo';
  if (e.startsWith('pulling manifest')) return 'preparando';
  if (e.startsWith('verifying')) return 'verificando';
  if (e.startsWith('writing') || e.startsWith('removing')) return 'guardando';
  return 'descargando';
}

/** ¿Cabe el modelo en el disco? Solo se dice «no cabe» cuando se sabe con certeza. */
export function veredictoEspacio(i: {
  tamanoBytes: number | null;
  libreBytes: number | null;
}): 'sin-espacio' | 'ok' | 'desconocido' {
  if (i.tamanoBytes === null || i.libreBytes === null) return 'desconocido';
  return i.tamanoBytes > i.libreBytes ? 'sin-espacio' : 'ok';
}

/** 0–100, o null mientras Ollama no informa el total. */
export function porcentaje(p: { completado: number; total: number }): number | null {
  if (!(p.total > 0)) return null;
  return Math.min(100, Math.round((p.completado / p.total) * 100));
}

export type EstadoDescarga = 'descargando' | 'cancelando' | 'listo' | 'cancelado' | 'error';

export interface DescargaIa {
  /** Nombre tal como lo escribió el usuario. */
  modelo: string;
  estado: EstadoDescarga;
  fase: FaseIa;
  completado: number;
  total: number;
  /** De todo el modelo (todas las capas juntas): lo que se enseña al usuario. */
  general?: { completado: number; total: number; bytesPorSegundo: number };
  /** Segundos que faltan a la velocidad actual (null si no se puede estimar). */
  segundosRestantes?: number | null;
  /** Cuánto tardó cada fase; llega con el evento final. */
  tiemposMs?: TiemposDescargaIa;
  error?: string;
}

/** Resultado de "Probar conexión" de un proveedor en la nube. */
export type EstadoPruebaIa =
  | { estado: 'probando' }
  | { estado: 'ok'; latenciaMs: number; modelos: ModeloIa[]; modelosGratis: string[] }
  | { estado: 'error'; error: string; codigo?: string; latenciaMs?: number };

/** Resultado de "Probar un mensaje" (16 tokens como mucho). */
export type EstadoMensajeIa =
  | { estado: 'enviando' }
  | {
      estado: 'ok';
      texto: string;
      latenciaMs: number;
      tokens?: { entrada: number; salida: number };
    }
  | { estado: 'error'; error: string; codigo?: string };

const codigoDe = (e: unknown): string | undefined => {
  const c = (e as { codigo?: unknown } | null)?.codigo;
  return typeof c === 'string' ? c : undefined;
};

const EN_CURSO: readonly EstadoDescarga[] = ['descargando', 'cancelando'];
const clave = (nombre: string): string => nombre.trim().toLowerCase();

export const useIa = defineStore('ia', () => {
  const modelos = ref<ModeloOllama[] | null>(null);
  const cargandoModelos = ref(false);
  const errorModelos = ref<string | null>(null);
  const espacio = ref<number | null>(null);
  /** Modelos sugeridos con capacidades, tamaño aproximado y memoria recomendada. */
  const sugerencias = ref<SugerenciaModeloPublica[]>([]);
  const sugeridos = computed(() => sugerencias.value.map((s) => s.nombre));
  /** Descargas por nombre de modelo en minúsculas (las terminadas quedan hasta descartarlas). */
  const descargas = ref<Record<string, DescargaIa>>({});
  let baja: (() => void) | null = null;

  // ---- IA en la nube: la clave nunca se guarda aquí (va directo al proceso principal) ----
  const proveedores = ref<ProveedorIaPublico[] | null>(null);
  const errorProveedores = ref<string | null>(null);
  const pruebas = ref<Record<string, EstadoPruebaIa>>({});
  const mensajes = ref<Record<string, EstadoMensajeIa>>({});
  /** Turno de la última prueba y del último mensaje por proveedor (lo viejo no pisa lo nuevo). */
  const turnos = new Map<string, number>();
  const turno = (k: string): number => {
    const n = (turnos.get(k) ?? 0) + 1;
    turnos.set(k, n);
    return n;
  };
  const vigente = (k: string, n: number): boolean => turnos.get(k) === n;

  const activas = computed(() =>
    Object.values(descargas.value).filter((d) => EN_CURSO.includes(d.estado)),
  );

  function enCurso(nombre: string): boolean {
    const d = descargas.value[clave(nombre)];
    return !!d && EN_CURSO.includes(d.estado);
  }

  function poner(nombre: string, cambios: Partial<DescargaIa>): void {
    const k = clave(nombre);
    const previa = descargas.value[k];
    const base: DescargaIa = previa ?? {
      modelo: nombre.trim(),
      estado: 'descargando',
      fase: 'preparando',
      completado: 0,
      total: 0,
    };
    descargas.value = { ...descargas.value, [k]: { ...base, ...cambios } };
  }

  /** Avance de `ia:progreso`. Un evento tardío no revive una descarga ya terminada o cancelada. */
  function aplicarProgreso(p: ProgresoIa): void {
    const previa = descargas.value[clave(p.modelo)];
    // Los tiempos por fase viajan en el último evento, que puede llegar justo después de `listo`.
    if (previa?.estado === 'listo' && p.tiemposMs) {
      poner(p.modelo, { tiemposMs: p.tiemposMs });
      return;
    }
    if (previa && !EN_CURSO.includes(previa.estado)) return;
    poner(p.modelo, {
      fase: faseDe(p.estado),
      // Ollama manda una capa a la vez; con total 0 se conserva lo último conocido.
      ...(p.total > 0 ? { completado: p.completado, total: p.total } : {}),
      ...(p.general
        ? {
            general: {
              completado: p.general.completado,
              total: p.general.total,
              bytesPorSegundo: p.general.bytesPorSegundo,
            },
            segundosRestantes: p.general.segundosRestantes,
          }
        : {}),
      ...(p.tiemposMs ? { tiemposMs: p.tiemposMs } : {}),
    });
  }

  /**
   * Hay un Ollama que responde en su puerto sin ser el servicio de WolfCore Dev (instalado aparte,
   * F49 en el cierre). Lo decide `sondearOllama`; las vistas lo usan solo cuando el servicio propio
   * no está encendido, para no decir «Ollama no está instalado» mientras el Chat ya lo usa.
   */
  const ollamaExterno = ref(false);
  /** Pregunta a Ollama por sus modelos: si responde, cuenta como externo y deja la lista cargada. */
  async function sondearOllama(): Promise<boolean> {
    try {
      modelos.value = await api().ia.modelos();
      errorModelos.value = null;
      ollamaExterno.value = true;
    } catch {
      ollamaExterno.value = false;
    }
    return ollamaExterno.value;
  }

  async function cargarModelos(): Promise<void> {
    cargandoModelos.value = true;
    try {
      modelos.value = await api().ia.modelos();
      errorModelos.value = null;
    } catch (e) {
      modelos.value = null;
      errorModelos.value = mensajeDeError(e);
    } finally {
      cargandoModelos.value = false;
    }
  }

  /** Tamaño del modelo y espacio libre antes de descargar; sin datos si el núcleo no puede. */
  async function infoDescarga(
    nombre: string,
  ): Promise<{ tamanoBytes: number | null; libreBytes: number | null }> {
    try {
      return await api().ia.infoDescarga(nombre);
    } catch {
      return { tamanoBytes: null, libreBytes: null };
    }
  }

  async function cargarEspacio(): Promise<void> {
    try {
      espacio.value = await api().ia.espacioUsado();
    } catch {
      espacio.value = null;
    }
  }

  async function cargarSugeridos(): Promise<void> {
    if (sugerencias.value.length) return;
    try {
      sugerencias.value = await api().ia.sugeridos();
    } catch {
      sugerencias.value = [];
    }
  }

  /** Cómo cancelar las descargas que no son de Ollama (LM Studio), por modelo. */
  const motoresDescarga: Record<string, () => Promise<boolean>> = {};

  /**
   * Descarga un modelo (por omisión con Ollama; con `motor`, con otro programa, p. ej. `lms get`
   * de LM Studio, con la misma barra y la misma cancelación). Nunca lanza: el resultado queda en
   * `descargas` (listo, cancelado o error).
   * Una segunda llamada con el mismo modelo en curso no hace nada.
   */
  async function descargar(
    nombre: string,
    motor?: {
      ejecutar: () => Promise<void>;
      cancelar: () => Promise<boolean>;
      alTerminar?: () => Promise<void>;
    },
  ): Promise<void> {
    const n = nombre.trim();
    if (!n || enCurso(n)) return;
    descargas.value = {
      ...descargas.value,
      [clave(n)]: { modelo: n, estado: 'descargando', fase: 'preparando', completado: 0, total: 0 },
    };
    try {
      if (motor) {
        motoresDescarga[clave(n)] = motor.cancelar;
        await motor.ejecutar();
      } else {
        await api().ia.descargar(n);
      }
      poner(n, { estado: 'listo', fase: 'listo' });
      if (motor) await motor.alTerminar?.();
      else await Promise.all([cargarModelos(), cargarEspacio()]);
    } catch (e) {
      const cancelando = descargas.value[clave(n)]?.estado === 'cancelando';
      if (cancelando || esCancelacion(e)) {
        const { error: _sinError, ...resto } = descargas.value[clave(n)] ?? {
          modelo: n,
          fase: 'preparando' as const,
          completado: 0,
          total: 0,
        };
        void _sinError;
        descargas.value = { ...descargas.value, [clave(n)]: { ...resto, estado: 'cancelado' } };
      } else {
        poner(n, { estado: 'error', error: mensajeDeError(e) });
      }
      // Lo descargado a medias también ocupa disco.
      void cargarEspacio();
    }
  }

  /** Pide cancelar; la descarga termina como "cancelada" cuando el núcleo la corta. */
  async function cancelar(nombre: string): Promise<void> {
    const d = descargas.value[clave(nombre)];
    if (!d || d.estado !== 'descargando') return;
    poner(nombre, { estado: 'cancelando' });
    try {
      const cancelarMotor = motoresDescarga[clave(nombre)];
      const habia = cancelarMotor ? await cancelarMotor() : await api().ia.cancelar(d.modelo);
      // El núcleo ya no la tenía (terminó justo antes): se resuelve por su propia promesa.
      if (!habia && descargas.value[clave(nombre)]?.estado === 'cancelando') {
        poner(nombre, { estado: 'descargando' });
      }
    } catch (e) {
      if (descargas.value[clave(nombre)]?.estado === 'cancelando') {
        poner(nombre, { estado: 'descargando' });
      }
      throw e;
    }
  }

  /** Quita el aviso de una descarga terminada (lista, cancelada o con error). */
  function descartar(nombre: string): void {
    const k = clave(nombre);
    const d = descargas.value[k];
    if (!d || EN_CURSO.includes(d.estado)) return;
    const copia = { ...descargas.value };
    delete copia[k];
    descargas.value = copia;
  }

  async function borrar(nombre: string): Promise<void> {
    await api().ia.borrar(nombre);
    await Promise.all([cargarModelos(), cargarEspacio()]);
  }

  function probar(nombre: string, texto: string): Promise<string> {
    return api().ia.probar(nombre, texto);
  }

  async function cargarProveedores(): Promise<void> {
    try {
      proveedores.value = await api().ia.proveedores();
      errorProveedores.value = null;
    } catch (e) {
      errorProveedores.value = mensajeDeError(e);
    }
  }

  function olvidarResultados(id: string): void {
    turno(`p:${id}`);
    turno(`m:${id}`);
    const { [id]: _p, ...restoP } = pruebas.value;
    const { [id]: _m, ...restoM } = mensajes.value;
    void _p;
    void _m;
    pruebas.value = restoP;
    mensajes.value = restoM;
  }

  /** Lanza el error del IPC (p. ej. `ia.url_cambia_con_clave`: la vista pide confirmación). */
  async function guardarProveedor(c: ConfigProveedorIa, confirmarCambioUrl?: true): Promise<void> {
    const previo = proveedores.value?.find((p) => p.id === c.id);
    proveedores.value = await api().ia.guardarProveedor(c, confirmarCambioUrl);
    if (previo && (previo.urlBase !== c.urlBase || previo.tipo !== c.tipo)) {
      olvidarResultados(c.id);
    }
  }

  async function borrarProveedor(id: string, limpiarRespaldos: boolean): Promise<void> {
    await api().ia.borrarProveedor(id, limpiarRespaldos ? { limpiarRespaldos: true } : undefined);
    olvidarResultados(id);
    await cargarProveedores();
  }

  function ponerClave(id: string, clave: EstadoClaveIa): void {
    if (!proveedores.value) return;
    proveedores.value = proveedores.value.map((p) => (p.id === id ? { ...p, clave } : p));
  }

  /** La clave pasa directo al IPC; aquí solo queda `{configurada, final}`. */
  async function guardarClave(id: string, clave: string): Promise<EstadoClaveIa> {
    const estado = await api().ia.guardarClave(id, clave);
    ponerClave(id, estado);
    olvidarResultados(id);
    return estado;
  }

  /** Usa como clave del proveedor la que WolfCore Dev generó para su OmniRoute (no pasa por aquí). */
  async function usarClaveOmniRoute(id: string): Promise<EstadoClaveIa> {
    const estado = await api().ia.usarClaveOmniRoute(id);
    ponerClave(id, estado);
    olvidarResultados(id);
    return estado;
  }

  /** Devuelve cuántos sitios quedaron sin copias del .env con la clave. */
  async function borrarClave(id: string, limpiarRespaldos: boolean): Promise<number> {
    const r = await api().ia.borrarClave(
      id,
      limpiarRespaldos ? { limpiarRespaldos: true } : undefined,
    );
    ponerClave(id, { configurada: false, final: null });
    olvidarResultados(id);
    return r.sitiosLimpios;
  }

  /** Lista los modelos del proveedor (gratis). Nunca lanza: el resultado queda en `pruebas`. */
  async function probarConexion(id: string): Promise<void> {
    const n = turno(`p:${id}`);
    pruebas.value = { ...pruebas.value, [id]: { estado: 'probando' } };
    let r: EstadoPruebaIa;
    try {
      const x = await api().ia.probarConexion(id);
      r = x.ok
        ? {
            estado: 'ok',
            latenciaMs: x.latenciaMs,
            modelos: x.modelos,
            modelosGratis: x.modelosGratis ?? [],
          }
        : {
            estado: 'error',
            latenciaMs: x.latenciaMs,
            error: traducirError({
              codigo: x.error?.codigo ?? 'ia.respuesta_rara',
              ...(x.error?.datos ? { datos: x.error.datos } : {}),
            }),
            codigo: x.error?.codigo ?? 'ia.respuesta_rara',
          };
    } catch (e) {
      const codigo = codigoDe(e);
      r = { estado: 'error', error: mensajeDeError(e), ...(codigo ? { codigo } : {}) };
    }
    if (vigente(`p:${id}`, n)) pruebas.value = { ...pruebas.value, [id]: r };
  }

  /**
   * Mensaje de prueba (gasta tokens). Solo se llama tras el diálogo de costo: manda la
   * confirmación explícita que exige el proceso principal. Nunca lanza.
   */
  // ---- Combos: solo ids, nombre y modelo; las claves nunca pasan por aquí ----
  const combos = ref<ComboIa[] | null>(null);
  const errorCombos = ref<string | null>(null);

  async function cargarCombos(): Promise<void> {
    try {
      combos.value = await api().ia.combos();
      errorCombos.value = null;
    } catch (e) {
      errorCombos.value = mensajeDeError(e);
    }
  }

  // ---- Salud de los proveedores (G2j): lo medido en esta sesión, sin enviar datos reales ----
  const salud = ref<Record<string, SaludProveedorIa>>({});

  async function cargarSalud(): Promise<void> {
    try {
      const lista = await api().ia.salud();
      salud.value = Object.fromEntries(lista.map((x) => [x.proveedorId, x]));
    } catch {
      // Es una orientación: sin lectura, los indicadores quedan como «Sin medir».
    }
  }

  /** Mide un proveedor con la lista de modelos (no envía nada del usuario) y recarga la salud. */
  async function medir(id: string): Promise<void> {
    await probarConexion(id);
    await cargarSalud();
  }

  async function guardarCombo(
    c: Omit<ComboIa, 'id' | 'estrategia' | 'plazoSeg' | 'topeSeg'> & {
      id?: string;
      estrategia?: ComboIa['estrategia'];
      plazoSeg?: number;
      topeSeg?: number;
    },
  ): Promise<void> {
    combos.value = await api().ia.guardarCombo({
      ...(c.id ? { id: c.id } : {}),
      nombre: c.nombre,
      proveedorId: c.proveedorId,
      modelo: c.modelo,
      agente: c.agente,
      respaldos: c.respaldos,
      ...(c.estrategia !== undefined ? { estrategia: c.estrategia } : {}),
      ...(c.plazoSeg !== undefined ? { plazoSeg: c.plazoSeg } : {}),
      ...(c.topeSeg !== undefined ? { topeSeg: c.topeSeg } : {}),
    });
  }

  async function borrarCombo(id: string): Promise<void> {
    await api().ia.borrarCombo(id);
    combos.value = (combos.value ?? []).filter((x) => x.id !== id);
  }

  async function probarMensaje(id: string, modelo: string): Promise<void> {
    const n = turno(`m:${id}`);
    mensajes.value = { ...mensajes.value, [id]: { estado: 'enviando' } };
    let r: EstadoMensajeIa;
    try {
      const x = await api().ia.probarMensaje(id, modelo, true);
      r = {
        estado: 'ok',
        texto: x.texto,
        latenciaMs: x.latenciaMs,
        ...(x.tokens ? { tokens: x.tokens } : {}),
      };
    } catch (e) {
      const codigo = codigoDe(e);
      r = { estado: 'error', error: mensajeDeError(e), ...(codigo ? { codigo } : {}) };
    }
    if (vigente(`m:${id}`, n)) mensajes.value = { ...mensajes.value, [id]: r };
  }

  /** Ids de los modelos que listó la última prueba correcta. */
  function modelosDe(id: string): string[] {
    const p = pruebas.value[id];
    return p?.estado === 'ok' ? p.modelos.map((m) => m.id) : [];
  }

  /** Ids de los modelos gratuitos de la última prueba correcta. */
  function modelosGratisDe(id: string): string[] {
    const p = pruebas.value[id];
    return p?.estado === 'ok' ? p.modelosGratis : [];
  }

  /** Se suscribe una sola vez: el progreso sigue llegando aunque se cambie de pantalla. */
  function iniciar(): void {
    if (baja) return;
    baja = api().on('ia:progreso', aplicarProgreso);
  }

  function detener(): void {
    baja?.();
    baja = null;
  }

  return {
    modelos,
    ollamaExterno,
    sondearOllama,
    cargandoModelos,
    errorModelos,
    espacio,
    infoDescarga,
    sugeridos,
    sugerencias,
    descargas,
    activas,
    enCurso,
    aplicarProgreso,
    cargarModelos,
    cargarEspacio,
    cargarSugeridos,
    descargar,
    cancelar,
    descartar,
    borrar,
    probar,
    iniciar,
    detener,
    proveedores,
    errorProveedores,
    pruebas,
    mensajes,
    cargarProveedores,
    guardarProveedor,
    borrarProveedor,
    guardarClave,
    usarClaveOmniRoute,
    borrarClave,
    probarConexion,
    probarMensaje,
    combos,
    errorCombos,
    cargarCombos,
    salud,
    cargarSalud,
    medir,
    guardarCombo,
    borrarCombo,
    modelosDe,
    modelosGratisDe,
  };
});
