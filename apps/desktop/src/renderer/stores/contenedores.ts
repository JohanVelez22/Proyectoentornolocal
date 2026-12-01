import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type {
  AccionCompose,
  AccionContenedor,
  Contenedor,
  EstadoCompose,
  EstadoMotor,
  Imagen,
  LineasContenedor,
  MotorContenedores,
  ProyectoCompose,
  UsoContenedor,
  Volumen,
} from '../../shared/api';
import { api } from '../api';

/** Refresco de la lista mientras la pantalla está a la vista. */
export const INTERVALO_CONTENEDORES_MS = 5000;
/** Líneas que se guardan del registro abierto (las más viejas se descartan). */
export const MAX_LINEAS_REGISTRO = 2000;

/** Lo mínimo del `document` que hace falta (las pruebas pasan uno falso). */
export interface DocumentoVisible {
  visibilityState: string;
  addEventListener(tipo: 'visibilitychange', fn: () => void): void;
  removeEventListener(tipo: 'visibilitychange', fn: () => void): void;
}

export interface RegistroAbierto {
  motor: MotorContenedores;
  /** Id del contenedor, o id del proyecto de WolfCore si es de compose. */
  id: string;
  nombre: string;
  compose: boolean;
  lineas: string[];
  fin: boolean;
  /** Pausado: las líneas nuevas esperan aparte (hasta el mismo tope) y no mueven la vista. */
  pausado: boolean;
  pendientes: string[];
}

/** El uso de CPU y memoria se pide cada tantos refrescos de la lista (una muestra cuesta unos segundos). */
export const REFRESCOS_POR_USO = 3;

/**
 * Pantalla Contenedores: motores detectados, lista del motor elegido (refresco cada 5 s solo con
 * la pantalla visible) y el registro abierto. Los fallos del refresco automático no muestran
 * errores: el estado del motor ya lo explica en la pantalla.
 */
export const useContenedores = defineStore('contenedores', () => {
  const motores = ref<EstadoMotor[] | null>(null);
  const motor = ref<MotorContenedores | null>(null);
  const lista = ref<Contenedor[]>([]);
  const registro = ref<RegistroAbierto | null>(null);
  const imagenes = ref<Imagen[]>([]);
  const volumenes = ref<Volumen[]>([]);
  /** CPU y memoria por id de contenedor completo. */
  const uso = ref<Record<string, UsoContenedor>>({});
  const proyectosCompose = ref<ProyectoCompose[]>([]);
  const estadosCompose = ref<Record<string, EstadoCompose>>({});
  let refrescos = 0;
  let temporizador: ReturnType<typeof setInterval> | null = null;
  let documento: DocumentoVisible | null = null;
  let alVisibilidad: (() => void) | null = null;
  let baja: (() => void) | null = null;
  let pedido = 0;
  let enCurso = false;

  const instalados = computed(() => motores.value?.filter((m) => m.ruta !== null) ?? []);
  const estadoMotor = computed(() => motores.value?.find((m) => m.motor === motor.value) ?? null);

  /** Detecta los motores y elige uno: el actual si sigue instalado, si no el que responda. */
  async function detectar(): Promise<void> {
    const m = await api().contenedores.motores();
    motores.value = m;
    const conRuta = m.filter((x) => x.ruta !== null);
    if (!conRuta.some((x) => x.motor === motor.value)) {
      motor.value = (conRuta.find((x) => x.responde) ?? conRuta[0])?.motor ?? null;
    }
    if (!estadoMotor.value?.responde) {
      lista.value = [];
      imagenes.value = [];
      volumenes.value = [];
      uso.value = {};
      estadosCompose.value = {};
    }
  }

  /** Pide la lista del motor elegido; una respuesta vieja no pisa a una nueva. */
  async function refrescar(): Promise<void> {
    const m = motor.value;
    if (!m || !estadoMotor.value?.responde) {
      lista.value = [];
      return;
    }
    const n = ++pedido;
    try {
      const l = await api().contenedores.lista(m);
      if (n === pedido && m === motor.value) lista.value = l;
    } catch (e) {
      // El motor se apagó: se vuelve a detectar (el estado lo explica en pantalla).
      await detectar().catch(() => undefined);
      throw e;
    }
  }

  async function elegirMotor(m: MotorContenedores): Promise<void> {
    if (motor.value === m) return;
    await cerrarRegistro().catch(() => undefined);
    motor.value = m;
    lista.value = [];
    imagenes.value = [];
    volumenes.value = [];
    uso.value = {};
    estadosCompose.value = {};
    await refrescar();
  }

  /** Una respuesta de otro motor (o vieja) no pisa lo que se ve. */
  async function paraMotor<T>(pedir: (m: MotorContenedores) => Promise<T>): Promise<T | null> {
    const m = motor.value;
    if (!m || !estadoMotor.value?.responde) return null;
    const r = await pedir(m);
    return m === motor.value ? r : null;
  }

  async function cargarImagenes(): Promise<void> {
    const r = await paraMotor((m) => api().contenedores.imagenes(m));
    if (r) imagenes.value = r;
  }

  async function cargarVolumenes(): Promise<void> {
    const r = await paraMotor((m) => api().contenedores.volumenes(m));
    if (r) volumenes.value = r;
  }

  /** Nunca lanza: sin cifras la pantalla muestra «—». */
  async function cargarUso(): Promise<void> {
    try {
      const r = await paraMotor((m) => api().contenedores.uso(m));
      if (r) uso.value = Object.fromEntries(r.map((u) => [u.id, u]));
    } catch {
      // el uso es un extra: sin él la lista sigue igual
    }
  }

  /** Borrar y quitar llevan la confirmación del diálogo (true). */
  async function eliminar(c: Contenedor, confirmacion: true): Promise<void> {
    const m = motor.value;
    if (!m) return;
    if (registro.value?.id === c.id && !registro.value.compose) await cerrarRegistro();
    await api().contenedores.eliminar(m, c.id, confirmacion);
    await refrescar().catch(() => undefined);
  }

  async function quitarImagen(i: Imagen, confirmacion: true): Promise<void> {
    const m = motor.value;
    if (!m) return;
    await api().contenedores.quitarImagen(m, i.referencia ?? i.id, confirmacion);
    await cargarImagenes().catch(() => undefined);
  }

  async function cargarCompose(): Promise<void> {
    proyectosCompose.value = await api().contenedores.composeProyectos();
    if (!estadoMotor.value?.responde) return;
    await Promise.all(
      proyectosCompose.value.map((p) => cargarEstadoCompose(p.id).catch(() => undefined)),
    );
  }

  async function cargarEstadoCompose(proyecto: string): Promise<void> {
    const r = await paraMotor((m) => api().contenedores.composeEstado(m, proyecto));
    if (r) estadosCompose.value = { ...estadosCompose.value, [proyecto]: r };
  }

  async function accionCompose(
    proyecto: string,
    accion: AccionCompose,
    confirmacion: true,
    huella: string,
  ): Promise<void> {
    const m = motor.value;
    if (!m) return;
    try {
      await api().contenedores.composeAccion(m, proyecto, accion, confirmacion, huella);
    } finally {
      await refrescar().catch(() => undefined);
      await cargarEstadoCompose(proyecto).catch(() => undefined);
    }
  }

  /** Detener y reiniciar llevan la confirmación del diálogo; iniciar no la necesita. */
  async function accion(c: Contenedor, a: AccionContenedor, confirmacion?: true): Promise<void> {
    const m = motor.value;
    if (!m) return;
    await api().contenedores.accion(m, c.id, a, confirmacion);
    await refrescar().catch(() => undefined);
  }

  async function cerrarRegistro(): Promise<void> {
    const r = registro.value;
    registro.value = null;
    if (!r) return;
    if (r.compose) await api().contenedores.composeDejar(r.motor, r.id);
    else await api().contenedores.dejar(r.motor, r.id);
  }

  async function abrirRegistro(c: Contenedor): Promise<void> {
    const m = motor.value;
    if (!m) return;
    if (registro.value?.motor === m && registro.value.id === c.id && !registro.value.compose) {
      return;
    }
    await cerrarRegistro().catch(() => undefined);
    registro.value = nuevoRegistro(m, c.id, c.nombre || c.id, false);
    try {
      await api().contenedores.seguir(m, c.id);
    } catch (e) {
      if (registro.value?.id === c.id) registro.value = null;
      throw e;
    }
  }

  /** Registros de todos los servicios de un proyecto de compose. */
  async function abrirRegistroCompose(p: ProyectoCompose): Promise<void> {
    const m = motor.value;
    if (!m) return;
    if (registro.value?.motor === m && registro.value.id === p.id && registro.value.compose) return;
    await cerrarRegistro().catch(() => undefined);
    registro.value = nuevoRegistro(m, p.id, p.nombre, true);
    try {
      await api().contenedores.composeSeguir(m, p.id);
    } catch (e) {
      if (registro.value?.id === p.id) registro.value = null;
      throw e;
    }
  }

  function nuevoRegistro(
    m: MotorContenedores,
    id: string,
    nombre: string,
    compose: boolean,
  ): RegistroAbierto {
    return {
      motor: m,
      id,
      nombre,
      compose,
      lineas: [],
      fin: false,
      pausado: false,
      pendientes: [],
    };
  }

  /** Congela la vista del registro; el motor sigue y las líneas esperan aparte. */
  function pausarRegistro(): void {
    if (registro.value) registro.value.pausado = true;
  }

  function reanudarRegistro(): void {
    const r = registro.value;
    if (!r) return;
    r.pausado = false;
    anadir(r, r.pendientes);
    r.pendientes = [];
  }

  function vaciarRegistro(): void {
    const r = registro.value;
    if (!r) return;
    r.lineas = [];
    r.pendientes = [];
  }

  function anadir(r: RegistroAbierto, nuevas: string[]): void {
    if (nuevas.length === 0) return;
    const todas = r.lineas.concat(nuevas);
    r.lineas = todas.length > MAX_LINEAS_REGISTRO ? todas.slice(-MAX_LINEAS_REGISTRO) : todas;
  }

  function recibir(d: LineasContenedor): void {
    const r = registro.value;
    if (!r || r.motor !== d.motor || r.id !== d.id || r.compose !== (d.compose === true)) return;
    if (d.lineas.length) {
      if (r.pausado) {
        const todas = r.pendientes.concat(d.lineas);
        r.pendientes =
          todas.length > MAX_LINEAS_REGISTRO ? todas.slice(-MAX_LINEAS_REGISTRO) : todas;
      } else {
        anadir(r, d.lineas);
      }
    }
    if (d.fin) r.fin = true;
  }

  /** Un refresco automático: nunca lanza (sin avisos repetidos cada 5 s). */
  async function tick(): Promise<void> {
    if (enCurso || documento?.visibilityState !== 'visible') return;
    enCurso = true;
    try {
      if (estadoMotor.value?.responde) {
        await refrescar();
        refrescos++;
        if (refrescos % REFRESCOS_POR_USO === 0) void cargarUso();
      } else await detectar();
    } catch {
      // el estado del motor ya lo explica
    } finally {
      enCurso = false;
    }
  }

  /** Al entrar en la pantalla: detecta, escucha los registros y refresca cada 5 s si se ve. */
  async function entrar(doc: DocumentoVisible = document): Promise<void> {
    if (temporizador) return;
    documento = doc;
    baja = api().on('contenedor:lineas', recibir);
    temporizador = setInterval(() => void tick(), INTERVALO_CONTENEDORES_MS);
    alVisibilidad = () => void tick();
    doc.addEventListener('visibilitychange', alVisibilidad);
    await detectar();
    await refrescar().catch(() => undefined);
    void cargarUso();
  }

  /** Al salir: deja de refrescar y suelta el registro abierto. */
  async function salir(): Promise<void> {
    if (temporizador) clearInterval(temporizador);
    temporizador = null;
    if (documento && alVisibilidad)
      documento.removeEventListener('visibilitychange', alVisibilidad);
    documento = null;
    alVisibilidad = null;
    baja?.();
    baja = null;
    await cerrarRegistro().catch(() => undefined);
    refrescos = 0;
  }

  return {
    motores,
    motor,
    lista,
    registro,
    imagenes,
    volumenes,
    uso,
    proyectosCompose,
    estadosCompose,
    instalados,
    estadoMotor,
    detectar,
    refrescar,
    elegirMotor,
    accion,
    abrirRegistro,
    abrirRegistroCompose,
    pausarRegistro,
    reanudarRegistro,
    vaciarRegistro,
    cargarImagenes,
    cargarVolumenes,
    cargarUso,
    eliminar,
    quitarImagen,
    cargarCompose,
    cargarEstadoCompose,
    accionCompose,
    cerrarRegistro,
    recibir,
    entrar,
    salir,
  };
});
