import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import type { EstadoLobo, FuenteLobo, ResumenConversacion, RutaLobo } from '../../shared/api';
import {
  MAX_IMAGENES_CHAT,
  PRESUPUESTO_DOCUMENTOS_LOBO,
  type AccionZenPas,
  type ConsultaZenPas,
  type ConversacionHallada,
  type DocumentoMensaje,
} from '@pel/core';
import { api } from '../api';
import { confirmar, descartar, proponer, type PropuestaZenPas } from '../utilidades/propuestas';
import { mensajeDeError } from '../utilidades/errores';
import {
  prepararImagen,
  type ImagenAdjunta,
  type MotivoImagen,
} from '../utilidades/imagenesAdjuntas';
import {
  extraerDocumento,
  MAX_DOCUMENTOS_CHAT,
  nuevoAdjunto,
  recortesDe,
  revisarAntesDeLeer,
  type DocumentoAdjunto,
} from '../utilidades/documentosAdjuntos';
import { textos } from '../i18n';
import {
  cargarSeleccion,
  guardarSeleccion,
  seleccionVigente,
  usoDelModelo,
  type SeleccionModeloIa,
} from '../utilidades/selectorModelo';

const propuestasDe = (l?: readonly AccionZenPas[]): { propuestas?: PropuestaZenPas[] } =>
  l && l.length > 0 ? { propuestas: proponer(l) } : {};

export type { PropuestaZenPas };

const almacenLocal = (): Storage | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

const CLAVE_OCULTO = 'zenpas.oculto';
/** Si la persona ocultó el asistente (se recuerda entre sesiones). */
function leerOculto(): boolean {
  return almacenLocal()?.getItem(CLAVE_OCULTO) === '1';
}
function guardarOculto(v: boolean): void {
  try {
    if (v) almacenLocal()?.setItem(CLAVE_OCULTO, '1');
    else almacenLocal()?.removeItem(CLAVE_OCULTO);
  } catch {
    // Sin almacén la preferencia vale solo para esta sesión.
  }
}

export const MAX_MENSAJES_LOBO = 30;
/** Historial que acompaña a cada pregunta (≈6 turnos); el núcleo lo vuelve a acotar. */
export const MAX_TURNOS_HISTORIAL_LOBO = 12;
export const MAX_CARACTERES_HISTORIAL_LOBO = 4000;

export interface MensajeLobo {
  id: number;
  rol: 'usuario' | 'lobo' | 'error';
  texto: string;
  rutas?: RutaLobo[];
  fuentes?: FuenteLobo[];
  via?: { nombre: string; local: boolean; modelo: string | null };
  /** La pregunta no era de WolfCore Dev (ya no se produce; se conserva por compatibilidad). */
  rechazada?: boolean;
  /** La respuesta aún está llegando (el texto crece con cada trozo del flujo). */
  enCurso?: boolean;
  /** Respuesta sin modelo (saludo, gracias, ayuda, «no hay modelo»): el texto lo pone la interfaz. */
  fija?:
    | 'saludo'
    | 'gracias'
    | 'despedida'
    | 'ayuda'
    | 'sinModelo'
    | 'accion'
    | 'reservado'
    | 'consulta';
  /** «¿Qué recordatorios tengo?»: lo que hay que enseñar, leído aquí de la Agenda y el Reloj. */
  consulta?: ConsultaZenPas;
  /** Lo que propone hacer (recordatorio, nota…). */
  propuestas?: PropuestaZenPas[];
  enmascarado?: boolean;
  /** Contestó el modelo del equipo porque el proveedor elegido no pudo (nombre y motivo). */
  respaldo?: { proveedor: string; motivo: string };
  /** G4: miniaturas de las imágenes que llevaba la pregunta (solo en memoria; nunca se guardan). */
  miniaturas?: string[];
  /** P3b: documentos que llevaba la pregunta (nombre, tipo, tamaño y cuánto se usó). */
  documentos?: DocumentoMensaje[];
}

/**
 * Los turnos anteriores que acompañan a una pregunta: preguntas y respuestas del modelo (sin las
 * fijas de la interfaz, los errores ni las respuestas a medias), lo más reciente que quepa.
 */
export function historialDe(
  mensajes: readonly MensajeLobo[],
): { rol: 'usuario' | 'asistente'; texto: string }[] {
  const turnos: { rol: 'usuario' | 'asistente'; texto: string }[] = [];
  let usados = 0;
  for (let i = mensajes.length - 1; i >= 0; i--) {
    const m = mensajes[i]!;
    const valido =
      m.texto.trim() !== '' &&
      (m.rol === 'usuario' || (m.rol === 'lobo' && !m.fija && !m.rechazada && !m.enCurso));
    if (!valido) continue;
    if (turnos.length >= MAX_TURNOS_HISTORIAL_LOBO) break;
    if (usados + m.texto.length > MAX_CARACTERES_HISTORIAL_LOBO) break;
    turnos.unshift({ rol: m.rol === 'usuario' ? 'usuario' : 'asistente', texto: m.texto });
    usados += m.texto.length;
  }
  return turnos;
}

/**
 * Lobo (F10, Zen-Pas): estado de la conversación. Cada pregunta lleva los últimos turnos
 * (`historialDe`) y la respuesta llega en flujo por `lobo:flujo`. La clave del proveedor nunca pasa
 * por la ventana.
 *
 * P4b: cada pregunta con su respuesta del modelo se guarda en el historial local (`zenpas.*`): sin
 * secretos (los quita el almacén), sin imágenes ni documentos, y nada si «Guardar el historial»
 * está apagado en Ajustes. Las respuestas fijas de la interfaz y los errores no se guardan.
 */
export const useLobo = defineStore('lobo', () => {
  const abierto = ref(false);
  /**
   * La persona ocultó el asistente flotante (desde Ajustes o desde el propio panel). Mientras está
   * oculto no se ve el botón ni el panel; «pedir ayuda a Zen-Pas» o el interruptor de Ajustes lo
   * hacen reaparecer. Ocultar NO es minimizar: no se encoge ni se pliega, desaparece del todo.
   */
  const oculto = ref(leerOculto());
  watch(oculto, (v) => guardarOculto(v));
  /** Oculta el asistente por completo y cierra el panel si estaba abierto. */
  function ocultar(): void {
    abierto.value = false;
    oculto.value = true;
  }
  /** Vuelve a mostrar el asistente (y lo abre). Lo usan «pedir ayuda» y Ajustes. */
  function mostrar(abrir = true): void {
    oculto.value = false;
    if (abrir) abierto.value = true;
  }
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

  /** P4b: conversaciones guardadas de Zen-Pas (la más reciente arriba) y cuál está abierta. */
  const historial = ref<ResumenConversacion[]>([]);
  const conversacionId = ref<string | null>(null);
  /** La conversación en pantalla: cambia de objeto al empezar otra, así un turno tardío no se cuela. */
  let sesion: { id: string | null } = { id: null };
  let colaGuardado: Promise<unknown> = Promise.resolve();

  const zenpas = (): ReturnType<typeof api>['zenpas'] | null => {
    const z = api().zenpas as ReturnType<typeof api>['zenpas'] | undefined;
    return z && typeof z.guardarTurno === 'function' ? z : null;
  };

  async function cargarHistorial(): Promise<void> {
    const z = zenpas();
    if (!z) return;
    try {
      historial.value = await z.conversaciones();
    } catch {
      // Sin historial la conversación sigue funcionando.
    }
  }

  /** Guarda un turno (pregunta y respuesta) en la conversación de `s`; uno detrás de otro. */
  function guardarTurno(s: { id: string | null }, pregunta: string, respuesta: string): void {
    const z = zenpas();
    if (!z || pregunta.trim() === '' || respuesta.trim() === '') return;
    colaGuardado = colaGuardado
      .then(async () => {
        const r = await z.guardarTurno(s.id, pregunta, respuesta);
        s.id = r.id;
        if (s === sesion) conversacionId.value = r.id;
        await cargarHistorial();
      })
      .catch(() => undefined);
  }

  function buscarHistorial(consulta: string): Promise<ConversacionHallada[]> {
    return zenpas()?.buscar(consulta) ?? Promise.resolve([]);
  }

  /** Retoma una conversación guardada: sus mensajes vuelven a la pantalla y siguen con contexto. */
  async function abrirConversacion(id: string): Promise<void> {
    const z = zenpas();
    if (!z) return;
    const c = await z.obtener(id);
    limpiar();
    sesion = { id: c.id };
    conversacionId.value = c.id;
    mensajes.value = c.mensajes.slice(-MAX_MENSAJES_LOBO).map((m) => ({
      id: siguiente++,
      rol: m.rol === 'usuario' ? ('usuario' as const) : ('lobo' as const),
      texto: m.texto,
    }));
  }

  async function renombrarConversacion(id: string, titulo: string): Promise<void> {
    await zenpas()?.renombrar(id, titulo);
    await cargarHistorial();
  }

  /** Borra una conversación guardada (la ventana ya pidió la confirmación). */
  async function borrarConversacion(id: string): Promise<void> {
    await zenpas()?.borrar(id, true);
    if (sesion.id === id) limpiar();
    await cargarHistorial();
  }

  let siguiente = 1;
  let enCurso: string | null = null;
  /** Mensaje de Zen-Pas que va creciendo con el flujo de la pregunta en curso. */
  let idVivo: number | null = null;
  let canceladas = new Set<string>();
  let bajaFlujo: (() => void) | null = null;

  /** Se suscribe una vez a los trozos de las respuestas (lo recibido hasta ahora, ya filtrado). */
  function escucharFlujo(): void {
    if (bajaFlujo) return;
    const a = api();
    if (typeof a.on !== 'function') return;
    bajaFlujo = a.on('lobo:flujo', (e) => {
      if (e.peticion !== enCurso || idVivo === null) return;
      const id = idVivo;
      mensajes.value = mensajes.value.map((m) => (m.id === id ? { ...m, texto: e.texto } : m));
    });
  }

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
  /** P3b: documentos adjuntos (leyéndose o ya leídos en el proceso aislado). */
  const documentos = ref<DocumentoAdjunto[]>([]);
  const leyendoDocumentos = computed(() => documentos.value.some((d) => d.doc === null));
  /** Cuánto se usará de cada documento (Zen-Pas tiene un presupuesto propio, más corto). */
  const recortesDocumentos = computed(() =>
    recortesDe(documentos.value, PRESUPUESTO_DOCUMENTOS_LOBO),
  );
  /** Confirmación pendiente de los documentos hacia la nube (con la pregunta que espera). */
  const documentosNube = ref<{ nombres: string[]; proveedor: string } | null>(null);
  /** La persona pidió recordar esa confirmación en esta conversación (hasta limpiarla). */
  const documentosNubeRecordado = ref(false);
  let preguntaPendiente: { texto: string; idioma: string; porDefecto: string } | null = null;
  let colaDocumentos: Promise<unknown> = Promise.resolve();

  const puedeEnviar = computed(
    () =>
      !cargando.value &&
      (!saleDelEquipo.value || aceptoNube.value) &&
      !imagenesSinVision.value &&
      !leyendoDocumentos.value,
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

  /**
   * Con un modelo local de Ollama elegido (o el automático), lo carga en memoria al abrir el panel:
   * la primera respuesta no espera a la carga. Sin texto; si falla, la pregunta lo cargará igual.
   */
  function calentar(): void {
    const s = seleccion.value;
    if (s.tipo === 'proveedor') return;
    // Precargamos Ollama y LM Studio; otros motores locales no saben precargar.
    if (s.tipo === 'local' && s.motor !== 'ollama' && s.motor !== 'lmstudio') return;
    if (s.tipo === 'auto' && !estado.value?.local.disponible) return;
    const lobo = api().lobo;
    if (typeof lobo.calentar !== 'function') return;
    void lobo
      .calentar(s.tipo === 'local' ? { motor: s.motor, modelo: s.modelo } : undefined)
      .catch(() => undefined);
  }

  function elegirSeleccion(s: SeleccionModeloIa): void {
    const cambia = JSON.stringify(s) !== JSON.stringify(seleccion.value);
    // Cambiar de modelo o de proveedor pide aceptar otra vez el aviso de la nube (y el de los documentos).
    if (cambia) {
      aceptoNube.value = false;
      documentosNubeRecordado.value = false;
    }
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

  /** P3b: adjunta un documento (tipo y tamaño antes de leerlo; el texto, en el proceso aislado). */
  async function adjuntarDocumento(archivo: File): Promise<string | null> {
    if (documentos.value.length >= MAX_DOCUMENTOS_CHAT) {
      return textos.adjuntos.maximo.replace('{n}', String(MAX_DOCUMENTOS_CHAT));
    }
    const aviso = revisarAntesDeLeer(archivo);
    if (aviso) return aviso;
    const nuevo = nuevoAdjunto(archivo);
    documentos.value = [...documentos.value, nuevo];
    const turno = colaDocumentos.then(() => extraerDocumento(archivo));
    colaDocumentos = turno.catch(() => undefined);
    const r = await turno;
    const sigue = documentos.value.some((d) => d.clave === nuevo.clave);
    if (!r.ok) {
      documentos.value = documentos.value.filter((d) => d.clave !== nuevo.clave);
      return sigue ? r.motivo : null;
    }
    if (!sigue) {
      void api()
        .chat.olvidarDocumento(r.doc.id)
        .catch(() => undefined);
      return null;
    }
    documentos.value = documentos.value.map((d) =>
      d.clave === nuevo.clave ? { ...d, doc: r.doc, nombre: r.doc.nombre } : d,
    );
    return null;
  }

  function quitarDocumento(i: number): void {
    const d = documentos.value[i];
    if (!d) return;
    if (d.doc) {
      void api()
        .chat.olvidarDocumento(d.doc.id)
        .catch(() => undefined);
    }
    documentos.value = documentos.value.filter((_, j) => j !== i);
  }

  /** La persona confirmó (o no) que el contenido de los documentos sale hacia la nube. */
  async function resolverDocumentosNube(acepta: boolean, recordar: boolean): Promise<void> {
    const p = preguntaPendiente;
    documentosNube.value = null;
    preguntaPendiente = null;
    if (!p || !acepta) return;
    if (recordar) documentosNubeRecordado.value = true;
    await preguntar(p.texto, p.idioma, p.porDefecto, true);
  }

  function agregar(m: Omit<MensajeLobo, 'id'>): void {
    mensajes.value = [...mensajes.value, { ...m, id: siguiente++ }].slice(-MAX_MENSAJES_LOBO);
  }

  /**
   * Envía la pregunta con las imágenes adjuntas. Sin texto pero con imágenes se usa `porDefecto`
   * («¿Qué muestra esta imagen?» en el idioma de la interfaz).
   */
  async function preguntar(
    texto: string,
    idioma: string,
    porDefecto = '',
    documentosConfirmados = false,
  ): Promise<boolean> {
    const adjuntas = imagenes.value;
    const docs = documentos.value.filter((d) => d.doc !== null);
    const pregunta =
      texto.trim() || (adjuntas.length > 0 || docs.length > 0 ? porDefecto.trim() : '');
    if (!pregunta || !puedeEnviar.value) return false;
    // P3b: hacia la nube, el contenido de los documentos pide su propia confirmación.
    const confirmar = saleDelEquipo.value && docs.length > 0;
    if (confirmar && !documentosConfirmados && !documentosNubeRecordado.value) {
      preguntaPendiente = { texto, idioma, porDefecto };
      documentosNube.value = {
        nombres: docs.map((d) => d.nombre),
        proveedor: proveedorElegido.value?.nombre ?? '',
      };
      return false;
    }
    const recortes = recortesDe(docs, PRESUPUESTO_DOCUMENTOS_LOBO);
    const historial = historialDe(mensajes.value);
    const deSesion = sesion;
    const id = crypto.randomUUID();
    escucharFlujo();
    enCurso = id;
    cargando.value = true;
    imagenes.value = [];
    documentos.value = [];
    agregar({
      rol: 'usuario',
      texto: pregunta,
      ...(adjuntas.length > 0 ? { miniaturas: adjuntas.map((i) => i.vista) } : {}),
      ...(docs.length > 0
        ? {
            documentos: docs.map((d, i) => ({
              nombre: d.nombre,
              tipo: d.tipo,
              bytes: d.bytes,
              ...(recortes[i] ? { recorte: recortes[i] } : {}),
            })),
          }
        : {}),
    });
    // La respuesta aparece aquí y va creciendo con el flujo («Pensando…» mientras está vacía).
    agregar({ rol: 'lobo', texto: '', enCurso: true });
    const vivo = siguiente - 1;
    idVivo = vivo;
    /** Cambia el mensaje en curso por el definitivo (o lo quita), en el mismo sitio. */
    const cerrarVivo = (final: Omit<MensajeLobo, 'id'> | null): void => {
      if (idVivo === vivo) idVivo = null;
      mensajes.value = final
        ? mensajes.value.map((m) => (m.id === vivo ? { ...final, id: vivo } : m))
        : mensajes.value.filter((m) => m.id !== vivo);
    };
    try {
      const r = await api().lobo.preguntar({
        id,
        pregunta,
        ...(historial.length > 0 ? { historial } : {}),
        proveedorId: proveedorId.value,
        ...(seleccion.value.tipo === 'local'
          ? { modeloLocal: { motor: seleccion.value.motor, modelo: seleccion.value.modelo } }
          : {}),
        ...(saleDelEquipo.value && aceptoNube.value ? { confirmadoNube: true as const } : {}),
        idioma,
        ...(adjuntas.length > 0
          ? { imagenes: adjuntas.map((i) => ({ tipo: i.tipo, base64: i.base64 })) }
          : {}),
        ...(docs.length > 0 ? { documentos: docs.map((d) => d.doc!.id) } : {}),
        ...(confirmar ? { confirmadoDocumentos: true as const } : {}),
      });
      if (canceladas.has(id)) return true;
      if (r.estado === 'rechazada') {
        cerrarVivo({ rol: 'lobo', texto: '', rechazada: true });
      } else if (r.estado === 'fija' && r.fija) {
        cerrarVivo({
          rol: 'lobo',
          texto: '',
          fija: r.fija,
          ...propuestasDe(r.acciones),
          ...(r.consulta ? { consulta: r.consulta } : {}),
        });
      } else {
        cerrarVivo({
          rol: 'lobo',
          texto: r.texto,
          rutas: r.rutas,
          ...propuestasDe(r.acciones),
          fuentes: r.fuentes,
          via: { nombre: r.proveedor.nombre, local: r.proveedor.local, modelo: r.modelo },
          enmascarado: r.enmascarado,
          ...(r.respaldo
            ? {
                respaldo: {
                  proveedor: r.respaldo.proveedor,
                  motivo: mensajeDeError({ codigo: r.respaldo.codigo, mensaje: '' }),
                },
              }
            : {}),
        });
        guardarTurno(deSesion, pregunta, r.texto);
      }
    } catch (e) {
      if (!canceladas.has(id)) cerrarVivo({ rol: 'error', texto: mensajeDeError(e) });
    } finally {
      canceladas.delete(id);
      if (enCurso === id) {
        enCurso = null;
        cargando.value = false;
      }
      // El texto de los documentos ya se usó: el proceso principal lo olvida.
      for (const d of docs) {
        void api()
          .chat.olvidarDocumento(d.doc!.id)
          .catch(() => undefined);
      }
    }
    return true;
  }

  /** La persona pulsó el botón de una propuesta: se hace una sola vez, aunque pulse dos. */
  async function confirmarPropuesta(mensajeId: number, indice: number): Promise<void> {
    await confirmar(mensajes.value.find((m) => m.id === mensajeId)?.propuestas?.[indice]);
  }
  function descartarPropuesta(mensajeId: number, indice: number): void {
    descartar(mensajes.value.find((m) => m.id === mensajeId)?.propuestas?.[indice]);
  }

  async function cancelar(): Promise<void> {
    const id = enCurso;
    if (id === null) return;
    canceladas.add(id);
    enCurso = null;
    cargando.value = false;
    // Lo que ya había llegado se queda (sin cursor); si no llegó nada, el mensaje vacío se quita.
    const vivo = idVivo;
    idVivo = null;
    if (vivo !== null) {
      mensajes.value = mensajes.value
        .map((m) => (m.id === vivo ? { ...m, enCurso: false } : m))
        .filter((m) => m.id !== vivo || m.texto.trim() !== '');
    }
    try {
      await api().lobo.cancelar(id);
    } catch {
      /* ya terminó */
    }
  }

  /** «Nueva conversación»: corta lo que esté en curso y deja la pantalla vacía (lo guardado sigue en el historial). */
  function limpiar(): void {
    if (enCurso !== null) void cancelar();
    sesion = { id: null };
    conversacionId.value = null;
    idVivo = null;
    mensajes.value = [];
    imagenes.value = [];
    for (const d of documentos.value) {
      if (d.doc) {
        void api()
          .chat.olvidarDocumento(d.doc.id)
          .catch(() => undefined);
      }
    }
    documentos.value = [];
    documentosNubeRecordado.value = false;
    canceladas = new Set();
  }

  return {
    abierto,
    oculto,
    ocultar,
    mostrar,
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
    documentos,
    leyendoDocumentos,
    recortesDocumentos,
    documentosNube,
    adjuntarDocumento,
    quitarDocumento,
    resolverDocumentosNube,
    cargarEstado,
    calentar,
    elegirProveedor,
    elegirSeleccion,
    preguntar,
    confirmarPropuesta,
    descartarPropuesta,
    cancelar,
    limpiar,
    historial,
    conversacionId,
    cargarHistorial,
    buscarHistorial,
    abrirConversacion,
    renombrarConversacion,
    borrarConversacion,
  };
});
