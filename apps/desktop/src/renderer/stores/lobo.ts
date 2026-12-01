import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { EstadoLobo, FuenteLobo, RutaLobo } from '../../shared/api';
import { MAX_IMAGENES_CHAT } from '@pel/core';
import { api } from '../api';
import { mensajeDeError } from '../utilidades/errores';
import {
  prepararImagen,
  type ImagenAdjunta,
  type MotivoImagen,
} from '../utilidades/imagenesAdjuntas';
import {
  cargarSeleccion,
  guardarSeleccion,
  seleccionVigente,
  usoDelModelo,
  type SeleccionModeloIa,
} from '../utilidades/selectorModelo';

const almacenLocal = (): Storage | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

export const MAX_MENSAJES_LOBO = 30;

export interface MensajeLobo {
  id: number;
  rol: 'usuario' | 'lobo' | 'error';
  texto: string;
  rutas?: RutaLobo[];
  fuentes?: FuenteLobo[];
  via?: { nombre: string; local: boolean; modelo: string | null };
  /** La pregunta no era de WolfCore Dev: el texto lo pone la interfaz, no el modelo. */
  rechazada?: boolean;
  /** Respuesta sin modelo (saludo, gracias, ayuda, «no hay modelo»): el texto lo pone la interfaz. */
  fija?: 'saludo' | 'gracias' | 'despedida' | 'ayuda' | 'sinModelo';
  enmascarado?: boolean;
  /** G4: miniaturas de las imágenes que llevaba la pregunta (solo en memoria; nunca se guardan). */
  miniaturas?: string[];
}

/**
 * Lobo (F10): estado de la conversación. Cada pregunta va sola al núcleo (sin historial); aquí solo
 * se muestra lo ocurrido. La clave del proveedor nunca pasa por la ventana.
 */
export const useLobo = defineStore('lobo', () => {
  const abierto = ref(false);
  /** Pregunta que otra pantalla deja escrita (p. ej. Ayuda sin resultados); Lobo la recoge al verla. */
  const borrador = ref('');
  const estado = ref<EstadoLobo | null>(null);
  const mensajes = ref<MensajeLobo[]>([]);
  const cargando = ref(false);
  /** Qué modelo responde: «Automático», un modelo local concreto o un proveedor configurado. */
  const seleccion = ref<SeleccionModeloIa>(cargarSeleccion(almacenLocal()));
  /** null = un modelo local (el automático o el elegido en `seleccion`). */
  const proveedorId = computed<string | null>(() =>
    seleccion.value.tipo === 'proveedor' ? seleccion.value.id : null,
  );
  const uso = computed(() => usoDelModelo(seleccion.value, estado.value));
  /** Aceptó que la pregunta sale del equipo (solo vale para el proveedor elegido ahora). */
  const aceptoNube = ref(false);

  let siguiente = 1;
  let enCurso: string | null = null;
  let canceladas = new Set<string>();

  const proveedorElegido = computed(
    () => estado.value?.proveedores.find((p) => p.id === proveedorId.value) ?? null,
  );
  const saleDelEquipo = computed(() => proveedorElegido.value?.sale === true);
  /** G4: ¿el modelo que responde acepta imágenes? (Ollama por su ficha; el resto por el nombre). */
  const admiteImagenes = computed(() => {
    const e = estado.value;
    const s = seleccion.value;
    if (!e) return false;
    if (s.tipo === 'proveedor') {
      return (e.proveedores ?? []).find((p) => p.id === s.id)?.vision === true;
    }
    if (s.tipo === 'local') {
      return (
        (e.locales ?? []).find((l) => l.motor === s.motor && l.modelo === s.modelo)?.vision === true
      );
    }
    const locales = e.locales ?? [];
    const auto = locales.find((l) => l.motor === 'ollama' && l.modelo === e.local?.modelo);
    return (auto ?? locales.find((l) => l.modelo === e.local?.modelo))?.vision === true;
  });
  /** Imágenes a punto de enviarse con la próxima pregunta (solo en memoria). */
  const imagenes = ref<ImagenAdjunta[]>([]);
  /** Hay imágenes y el modelo elegido no las acepta: se avisa y no se envía. */
  const imagenesSinVision = computed(() => imagenes.value.length > 0 && !admiteImagenes.value);
  const puedeEnviar = computed(
    () => !cargando.value && (!saleDelEquipo.value || aceptoNube.value) && !imagenesSinVision.value,
  );

  async function cargarEstado(): Promise<void> {
    try {
      estado.value = await api().lobo.estado();
    } catch {
      estado.value = {
        local: { disponible: false, modelo: null },
        locales: [],
        ollama: 'desconocido',
        lmstudio: 'desconocido',
        proveedores: [],
      };
    }
    // Lo recordado que ya no existe (un modelo borrado, un proveedor quitado) vuelve a «Automático».
    seleccion.value = seleccionVigente(seleccion.value, estado.value);
  }

  function elegirSeleccion(s: SeleccionModeloIa): void {
    const cambia = JSON.stringify(s) !== JSON.stringify(seleccion.value);
    // Cambiar de modelo o de proveedor pide aceptar otra vez el aviso de la nube.
    if (cambia) aceptoNube.value = false;
    seleccion.value = s;
    guardarSeleccion(almacenLocal(), s);
  }

  function elegirProveedor(id: string | null): void {
    elegirSeleccion(id === null ? { tipo: 'auto' } : { tipo: 'proveedor', id });
  }

  /** Adjunta una imagen (tipo por su firma, reducida si hace falta); devuelve el motivo si no se puede. */
  async function adjuntar(archivo: File): Promise<MotivoImagen | null> {
    if (!admiteImagenes.value) return 'sinVision';
    if (imagenes.value.length >= MAX_IMAGENES_CHAT) return 'maximo';
    const r = await prepararImagen(archivo);
    if (typeof r === 'string') return r;
    if (imagenes.value.length >= MAX_IMAGENES_CHAT) return 'maximo';
    imagenes.value = [...imagenes.value, r];
    return null;
  }

  function quitarImagen(i: number): void {
    imagenes.value = imagenes.value.filter((_, j) => j !== i);
  }

  function agregar(m: Omit<MensajeLobo, 'id'>): void {
    mensajes.value = [...mensajes.value, { ...m, id: siguiente++ }].slice(-MAX_MENSAJES_LOBO);
  }

  /**
   * Envía la pregunta con las imágenes adjuntas. Sin texto pero con imágenes se usa `porDefecto`
   * («¿Qué muestra esta imagen?» en el idioma de la interfaz).
   */
  async function preguntar(texto: string, idioma: string, porDefecto = ''): Promise<void> {
    const adjuntas = imagenes.value;
    const pregunta = texto.trim() || (adjuntas.length > 0 ? porDefecto.trim() : '');
    if (!pregunta || !puedeEnviar.value) return;
    const id = crypto.randomUUID();
    enCurso = id;
    cargando.value = true;
    imagenes.value = [];
    agregar({
      rol: 'usuario',
      texto: pregunta,
      ...(adjuntas.length > 0 ? { miniaturas: adjuntas.map((i) => i.vista) } : {}),
    });
    try {
      const r = await api().lobo.preguntar({
        id,
        pregunta,
        proveedorId: proveedorId.value,
        ...(seleccion.value.tipo === 'local'
          ? { modeloLocal: { motor: seleccion.value.motor, modelo: seleccion.value.modelo } }
          : {}),
        ...(saleDelEquipo.value && aceptoNube.value ? { confirmadoNube: true as const } : {}),
        idioma,
        ...(adjuntas.length > 0
          ? { imagenes: adjuntas.map((i) => ({ tipo: i.tipo, base64: i.base64 })) }
          : {}),
      });
      if (canceladas.has(id)) return;
      if (r.estado === 'rechazada') {
        agregar({ rol: 'lobo', texto: '', rechazada: true });
      } else if (r.estado === 'fija' && r.fija) {
        agregar({ rol: 'lobo', texto: '', fija: r.fija });
      } else {
        agregar({
          rol: 'lobo',
          texto: r.texto,
          rutas: r.rutas,
          fuentes: r.fuentes,
          via: { nombre: r.proveedor.nombre, local: r.proveedor.local, modelo: r.modelo },
          enmascarado: r.enmascarado,
        });
      }
    } catch (e) {
      if (!canceladas.has(id)) agregar({ rol: 'error', texto: mensajeDeError(e) });
    } finally {
      canceladas.delete(id);
      if (enCurso === id) {
        enCurso = null;
        cargando.value = false;
      }
    }
  }

  async function cancelar(): Promise<void> {
    const id = enCurso;
    if (id === null) return;
    canceladas.add(id);
    enCurso = null;
    cargando.value = false;
    try {
      await api().lobo.cancelar(id);
    } catch {
      /* ya terminó */
    }
  }

  function limpiar(): void {
    mensajes.value = [];
    imagenes.value = [];
    canceladas = new Set();
  }

  return {
    abierto,
    borrador,
    estado,
    mensajes,
    cargando,
    proveedorId,
    seleccion,
    uso,
    aceptoNube,
    proveedorElegido,
    saleDelEquipo,
    puedeEnviar,
    admiteImagenes,
    imagenes,
    imagenesSinVision,
    adjuntar,
    quitarImagen,
    cargarEstado,
    elegirProveedor,
    elegirSeleccion,
    preguntar,
    cancelar,
    limpiar,
  };
});
