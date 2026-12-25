import { defineStore } from 'pinia';
import { computed, ref, toRaw, watch } from 'vue';
import type { ConsultaZenPas, DocumentoMensaje } from '@pel/core';
import type {
  Conversacion,
  EstadoChat,
  EventoChat,
  HallazgoSecreto,
  PeticionChat,
  ResumenConversacion,
} from '../../shared/api';
import { api } from '../api';
import { idioma, textos } from '../i18n';
import { mensajeDeError } from '../utilidades/errores';
import {
  CLAVE_ALMACEN_CHAT,
  cargarSeleccion,
  guardarSeleccion,
  seleccionVigente,
  usoDelModelo,
  type SeleccionModeloIa,
} from '../utilidades/selectorModelo';
import { clasificarPreguntaChat, MAX_IMAGENES_CHAT, preguntaReservada } from '@pel/core';
import { proponer, type PropuestaZenPas } from '../utilidades/propuestas';
import type { RespuestaHablar } from '../utilidades/conversacionVoz';
import {
  prepararImagen,
  type ImagenAdjunta,
  type MotivoImagen,
} from '../utilidades/imagenesAdjuntas';
import {
  extraerDocumento,
  MAX_DOCUMENTOS_CHAT,
  nuevoAdjunto,
  presupuestoDocumentos,
  recortesDe,
  revisarAntesDeLeer,
  type DocumentoAdjunto,
} from '../utilidades/documentosAdjuntos';

export type { ImagenAdjunta, DocumentoAdjunto };

/** Clave de «recordar la confirmación» de una conversación que aún no tiene id. */
const CONVERSACION_NUEVA = '__nueva';

const almacenLocal = (): Storage | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

/** Lo que se está respondiendo ahora mismo. */
export interface RespuestaViva {
  conversacionId: string | null;
  texto: string;
  /** Quién responde ahora (cambia si un combo pasa al respaldo). */
  via: { nombre: string; modelo: string; local: boolean } | null;
  respaldo: boolean;
}

interface EnvioPendiente {
  texto: string;
  imagenes: ImagenAdjunta[];
  /** P3b: documentos ya leídos que lleva el mensaje. */
  documentos: DocumentoAdjunto[];
  secretos?: 'quitar' | 'enviar';
  nubeOk: boolean;
  /** P3b: la persona confirmó que el contenido de los documentos sale hacia la nube. */
  docsNubeOk: boolean;
  regenerar: boolean;
  /** Q11: la pregunta llegó por voz (modo «Hablar»): no toca lo que haya escrito en la caja. */
  voz?: boolean;
}

/**
 * Q11: una pregunta que el Chat no responde (uso de la app o información interna de WolfCore Dev).
 * Solo en memoria: no sale hacia ningún modelo ni se guarda en el historial.
 */
export interface AvisoNormasChat {
  id: string;
  pregunta: string;
  /** Conversación en que se hizo (null = una nueva). */
  conversacionId: string | null;
  /** Cuántos mensajes tenía entonces la conversación (para verlo en su sitio). */
  despuesDe: number;
  /** Por qué contesta la ventana: normas, algo reservado, una acción, lo ya apuntado o crear una imagen. */
  motivo: 'normas' | 'reservado' | 'accion' | 'consulta' | 'imagen';
  propuesta?: PropuestaZenPas;
  consulta?: ConsultaZenPas;
  /** Descripción para «Crear imágenes» cuando `motivo === 'imagen'`. */
  prompt?: string;
}

/**
 * Chat libre (G3c): estado de la pestaña. Todo lo importante (guardia de secretos, aviso de la nube,
 * visión de las imágenes, historial) lo decide y lo guarda el núcleo; aquí solo se muestra y se
 * piden las decisiones a la persona. La clave del proveedor nunca pasa por la ventana.
 */
const CLAVE_PENSAR = 'wolfcore.chat.pensar';

export const useChat = defineStore('chat', () => {
  const estado = ref<EstadoChat | null>(null);
  const seleccion = ref<SeleccionModeloIa>(
    cargarSeleccion(almacenLocal(), CLAVE_ALMACEN_CHAT, true),
  );
  /** «Pensar más»: el modelo razona antes de contestar. Se recuerda. */
  const pensar = ref(almacenLocal()?.getItem(CLAVE_PENSAR) === '1');
  const lista = ref<ResumenConversacion[]>([]);
  /** La conversación abierta (null = una nueva, aún sin guardar). */
  const actual = ref<Conversacion | null>(null);
  /** Lo que la persona va escribiendo (también donde Zen-Pas deja una pregunta). */
  const borrador = ref('');
  const imagenes = ref<ImagenAdjunta[]>([]);
  /** P3b: documentos adjuntos (leyéndose o ya leídos en el proceso aislado). */
  const documentos = ref<DocumentoAdjunto[]>([]);
  /** P3b: confirmación pendiente de los documentos hacia la nube. */
  const documentosNube = ref<{ nombres: string[]; proveedor: string } | null>(null);
  /** Conversaciones en que la persona pidió recordar esa confirmación (solo en memoria). */
  const documentosNubeRecordados = new Set<string>();
  /** Los documentos del mensaje que se está enviando (para verlos en su burbuja). */
  const documentosEnVuelo = ref<DocumentoMensaje[]>([]);
  let colaDocumentos: Promise<unknown> = Promise.resolve();
  const peticion = ref<string | null>(null);
  const viva = ref<RespuestaViva | null>(null);
  /** La pregunta que se acaba de mandar, hasta que el núcleo la confirme. */
  const preguntaEnVuelo = ref<string | null>(null);
  /** Se está pidiendo otra respuesta: la anterior ya no cuenta. */
  const regenerando = ref(false);
  const error = ref<string | null>(null);
  const cargando = ref(false);
  /** Hallazgos de la guardia que esperan la decisión de la persona. */
  const secretos = ref<HallazgoSecreto[] | null>(null);
  /** Proveedores cuyo aviso de la nube hay que aceptar antes de enviar. */
  const avisoNube = ref<{ id: string; nombre: string }[] | null>(null);
  let pendiente: EnvioPendiente | null = null;
  /** Q11: preguntas fuera de las normas del Chat (aviso fijo + «Abrir Zen-Pas»). */
  const avisosNormas = ref<AvisoNormasChat[]>([]);
  /** Lo que el modelo propone hacer, por mensaje. Solo en memoria: no se guarda en el historial. */
  const propuestas = ref<Record<string, PropuestaZenPas[]>>({});
  /** Se está mirando si la frase pide algo a las herramientas (para no enviarla dos veces). */
  let entendiendo = false;
  /** La petición en curso llegó por voz: al empezar no se vacía la caja de escribir. */
  let envioPorVoz = false;
  /** Las imágenes del último envío de cada conversación, para reintentar con ellas (nunca con las de otra). */
  const imagenesPorConversacion = new Map<string, ImagenAdjunta[]>();
  let baja: (() => void) | null = null;

  const uso = computed(() => usoDelModelo(seleccion.value, estado.value));
  const enCurso = computed(() => peticion.value !== null);

  /** Lo elegido en el selector, tal como lo ve el estado del Chat (null si ya no existe). */
  const elegido = computed<{
    sale: boolean;
    vision: boolean;
    aceptado: boolean;
    /** Todos los que pueden responder están en la nube (los documentos tienen más sitio). */
    soloNube: boolean;
  } | null>(() => {
    const e = estado.value;
    const s = seleccion.value;
    if (!e) return null;
    if (s.tipo === 'proveedor') {
      const p = e.proveedores.find((x) => x.id === s.id);
      return p
        ? { sale: p.sale, vision: p.vision, aceptado: p.nubeAceptada, soloNube: p.sale }
        : null;
    }
    if (s.tipo === 'combo') {
      const c = e.combos.find((x) => x.id === s.id);
      return c
        ? {
            sale: c.sale,
            vision: c.vision,
            aceptado: c.nubeAceptada,
            soloNube:
              c.proveedorIds.length > 0 &&
              c.proveedorIds.every((id) => e.proveedores.find((x) => x.id === id)?.sale === true),
          }
        : null;
    }
    if (s.tipo === 'local') {
      const l = e.locales.find((x) => x.motor === s.motor && x.modelo === s.modelo);
      return l ? { sale: false, vision: l.vision, aceptado: false, soloNube: false } : null;
    }
    const auto = e.locales.find((l) => l.modelo === e.local.modelo);
    return { sale: false, vision: auto?.vision === true, aceptado: false, soloNube: false };
  });
  const saleDelEquipo = computed(() => elegido.value?.sale === true);
  const nubeAceptada = computed(() => elegido.value?.aceptado === true);
  const admiteImagenes = computed(() => elegido.value?.vision === true);
  /** P3b: cuánto se usará de cada documento con el modelo elegido (null = entero). */
  const recortesDocumentos = computed(() =>
    recortesDe(documentos.value, presupuestoDocumentos(elegido.value?.soloNube === true)),
  );
  /** Hay algún documento leyéndose: aún no se puede enviar. */
  const leyendoDocumentos = computed(() => documentos.value.some((d) => d.doc === null));
  /** La conversación abierta tiene mensajes con documentos (su contenido puede volver a enviarse). */
  const conversacionConDocumentos = computed(
    () => actual.value?.mensajes.some((m) => (m.documentos?.length ?? 0) > 0) === true,
  );

  async function cargarEstado(): Promise<void> {
    try {
      estado.value = await api().chat.estado();
    } catch {
      estado.value = {
        local: { disponible: false, modelo: null },
        locales: [],
        ollama: 'desconocido',
        lmstudio: 'desconocido',
        proveedores: [],
        combos: [],
      };
    }
    // Lo recordado que ya no existe (un modelo borrado, un proveedor o un combo quitado) vuelve a «Automático».
    seleccion.value = seleccionVigente(seleccion.value, estado.value);
  }

  /** P4b: busca en los títulos y en el texto guardado de las conversaciones. */
  function buscar(consulta: string): ReturnType<ReturnType<typeof api>['chat']['buscar']> {
    return api().chat.buscar(consulta);
  }

  async function cargarLista(): Promise<void> {
    try {
      lista.value = await api().chat.conversaciones();
    } catch {
      lista.value = [];
    }
  }

  function alternarPensar(): void {
    pensar.value = !pensar.value;
    try {
      almacenLocal()?.setItem(CLAVE_PENSAR, pensar.value ? '1' : '0');
    } catch {
      /* sin almacén: vale solo para esta sesión */
    }
  }

  function elegirSeleccion(s: SeleccionModeloIa): void {
    seleccion.value = s;
    guardarSeleccion(almacenLocal(), s, CLAVE_ALMACEN_CHAT);
    // Una imagen solo vale para un modelo con visión: al cambiar a uno sin ella se quitan.
    if (!admiteImagenes.value) imagenes.value = [];
  }

  /** Se suscribe una sola vez a los trozos de las respuestas. */
  function iniciar(): void {
    if (baja) return;
    baja = api().on('chat:flujo', alEvento);
  }
  function detenerEscucha(): void {
    baja?.();
    baja = null;
  }

  function alEvento(e: EventoChat): void {
    if (e.peticion !== peticion.value) return;
    if (e.tipo === 'inicio') {
      viva.value = { conversacionId: e.conversacionId, texto: '', via: null, respaldo: false };
      // El núcleo ya tiene el mensaje: la caja de escribir queda libre (lo dicho por voz no la toca).
      if (!envioPorVoz) {
        borrador.value = '';
        imagenes.value = [];
        soltarDocumentos();
      }
    } else if (e.tipo === 'via') {
      const v = viva.value ?? { conversacionId: null, texto: '', via: null, respaldo: false };
      viva.value = {
        ...v,
        respaldo: v.via !== null,
        via: { nombre: e.proveedor.nombre, modelo: e.modelo, local: e.proveedor.local },
      };
    } else if (viva.value) {
      // El núcleo manda todo lo recibido hasta ahora, ya sin secretos.
      viva.value = { ...viva.value, texto: e.texto };
    }
  }

  async function abrir(id: string): Promise<void> {
    if (actual.value?.id === id) return;
    error.value = null;
    try {
      actual.value = await api().chat.obtener(id);
    } catch (e) {
      error.value = mensajeDeError(e);
      await cargarLista();
    }
  }

  function nueva(): void {
    avisosNormas.value = avisosNormas.value.filter((a) => a.conversacionId !== null);
    actual.value = null;
    error.value = null;
    imagenes.value = [];
    soltarDocumentos();
    documentosNubeRecordados.delete(CONVERSACION_NUEVA);
  }

  // ---- Enviar ----

  /**
   * Q11: si la pregunta es sobre WolfCore Dev (su uso o lo interno), no se envía: queda un aviso
   * fijo en la conversación con «Abrir Zen-Pas». Devuelve true si se paró aquí.
   */
  function fueraDeNormas(texto: string): boolean {
    if (!clasificarPreguntaChat(texto).bloqueada) return false;
    registrarAvisoNormas(texto);
    return true;
  }
  /**
   * 17-dic: lo que se contesta aquí, sin modelo. Por orden: cómo está hecho el programa (reservado),
   * lo que pide a las herramientas («recuérdame…», «¿qué alarmas tengo?») y lo ajeno a sus normas.
   */
  async function contestaLaVentana(texto: string, adjuntos = false): Promise<boolean> {
    if (preguntaReservada(texto)) {
      registrarAvisoNormas(texto, { motivo: 'reservado' });
      return true;
    }
    if (!adjuntos && texto.trim() !== '') {
      const e = await (async () => api().lobo.entender(texto))().catch(() => null);
      if (e?.accion) {
        registrarAvisoNormas(texto, { motivo: 'accion', propuesta: proponer([e.accion])[0]! });
        return true;
      }
      if (e?.consulta) {
        registrarAvisoNormas(texto, { motivo: 'consulta', consulta: e.consulta });
        return true;
      }
      if (e?.imagen) {
        registrarAvisoNormas(texto, { motivo: 'imagen', prompt: e.imagen });
        return true;
      }
    }
    return fueraDeNormas(texto);
  }
  /** «No era eso»: la frase se quita de los avisos y va al modelo. */
  async function avisoAlModelo(id: string): Promise<void> {
    const a = avisosNormas.value.find((x) => x.id === id);
    if (!a || enCurso.value || cargando.value) return;
    avisosNormas.value = avisosNormas.value.filter((x) => x.id !== id);
    await seguir({
      texto: a.pregunta,
      imagenes: [],
      documentos: [],
      nubeOk: false,
      docsNubeOk: false,
      regenerar: false,
      voz: true,
    });
  }
  function registrarAvisoNormas(
    texto: string,
    que: Pick<AvisoNormasChat, 'motivo' | 'propuesta' | 'consulta' | 'prompt'> = {
      motivo: 'normas',
    },
  ): void {
    avisosNormas.value = [
      ...avisosNormas.value,
      {
        id: crypto.randomUUID(),
        pregunta: texto.trim().slice(0, 2000),
        conversacionId: actual.value?.id ?? null,
        despuesDe: actual.value?.mensajes.length ?? 0,
        ...que,
      },
    ].slice(-20);
  }

  /** Pasa por la regla del Chat, la guardia y el aviso de la nube y, si todo está decidido, envía. */
  async function enviar(): Promise<void> {
    if (enCurso.value || cargando.value || leyendoDocumentos.value) return;
    const texto = borrador.value;
    const docs = documentos.value.filter((d) => d.doc !== null);
    if (texto.trim() === '' && imagenes.value.length === 0 && docs.length === 0) return;
    error.value = null;
    if (entendiendo) return;
    entendiendo = true;
    try {
      if (await contestaLaVentana(texto, imagenes.value.length + docs.length > 0)) {
        if (borrador.value === texto) borrador.value = '';
        return;
      }
    } finally {
      entendiendo = false;
    }
    await seguir({
      texto,
      imagenes: [...imagenes.value],
      documentos: docs,
      nubeOk: false,
      docsNubeOk: false,
      regenerar: false,
    });
  }

  /** Clave de la conversación para recordar la confirmación de los documentos. */
  const claveConversacion = (): string => actual.value?.id ?? CONVERSACION_NUEVA;

  async function seguir(p: EnvioPendiente): Promise<void> {
    error.value = null;
    if (!p.regenerar && p.secretos === undefined) {
      const ids = p.documentos.map((d) => d.doc!.id);
      const hallazgos = await api()
        .chat.revisar(p.texto, ids.length > 0 ? ids : undefined)
        .catch(() => [] as HallazgoSecreto[]);
      if (hallazgos.length > 0) {
        pendiente = p;
        secretos.value = hallazgos;
        return;
      }
    }
    if (!p.nubeOk && saleDelEquipo.value && !nubeAceptada.value) {
      pendiente = p;
      avisoNube.value = proveedoresAAceptar();
      return;
    }
    // P3b: el contenido de un documento hacia la nube pide su propia confirmación (o que se haya
    // pedido recordarla en esta conversación). También al reenviar los de mensajes anteriores.
    const nombres = nombresDocumentosAEnviar(p);
    if (
      saleDelEquipo.value &&
      nombres.length > 0 &&
      !p.docsNubeOk &&
      !documentosNubeRecordados.has(claveConversacion())
    ) {
      pendiente = p;
      documentosNube.value = {
        nombres,
        proveedor: proveedoresAAceptar()
          .map((x) => x.nombre)
          .join(', '),
      };
      return;
    }
    // Hasta aquí solo se llega con la confirmación (o recordada) si salen hacia la nube.
    await ejecutar({ ...p, docsNubeOk: saleDelEquipo.value && nombres.length > 0 });
  }

  /** Los documentos cuyo contenido puede salir con este envío: los nuevos o los de la conversación. */
  function nombresDocumentosAEnviar(p: EnvioPendiente): string[] {
    if (p.documentos.length > 0) return p.documentos.map((d) => d.nombre);
    if (!conversacionConDocumentos.value) return [];
    const nombres = (actual.value?.mensajes ?? []).flatMap(
      (m) => m.documentos?.map((d) => d.nombre) ?? [],
    );
    return [...new Set(nombres)];
  }

  /** La persona confirmó (o no) que el contenido de los documentos sale hacia la nube. */
  async function resolverDocumentosNube(acepta: boolean, recordar: boolean): Promise<void> {
    const p = pendiente;
    documentosNube.value = null;
    pendiente = null;
    if (!p || !acepta) return;
    if (recordar) documentosNubeRecordados.add(claveConversacion());
    await seguir({ ...p, docsNubeOk: true });
  }

  /** Los proveedores de la nube de la elección actual, con su nombre para el aviso. */
  function proveedoresAAceptar(): { id: string; nombre: string }[] {
    const e = estado.value;
    const s = seleccion.value;
    if (!e) return [];
    if (s.tipo === 'proveedor') {
      const p = e.proveedores.find((x) => x.id === s.id);
      return p && p.sale ? [{ id: p.id, nombre: p.nombre }] : [];
    }
    if (s.tipo === 'combo') {
      const c = e.combos.find((x) => x.id === s.id);
      // Por id: los nombres de la cadena pueden repetirse entre proveedores.
      return c
        ? c.proveedorIds.flatMap((id) => {
            const p = e.proveedores.find((x) => x.id === id && x.sale);
            return p ? [{ id: p.id, nombre: p.nombre }] : [];
          })
        : [];
    }
    return [];
  }

  /** La persona decidió qué hacer con lo que parece un secreto (null = cancelar el envío). */
  async function resolverSecretos(decision: 'quitar' | 'enviar' | null): Promise<void> {
    const p = pendiente;
    secretos.value = null;
    if (!p || decision === null) {
      pendiente = null;
      return;
    }
    pendiente = null;
    await seguir({ ...p, secretos: decision });
  }

  /** La persona aceptó (o no) el aviso de que el texto sale del equipo. */
  async function resolverNube(acepta: boolean): Promise<void> {
    const p = pendiente;
    const ids = (avisoNube.value ?? []).map((x) => x.id);
    avisoNube.value = null;
    pendiente = null;
    if (!p || !acepta || ids.length === 0) return;
    try {
      await api().chat.aceptarNube(ids, true);
    } catch (e) {
      error.value = mensajeDeError(e);
      return;
    }
    await cargarEstado();
    await seguir({ ...p, nubeOk: true });
  }

  async function revocarNube(): Promise<void> {
    const s = seleccion.value;
    const ids =
      s.tipo === 'proveedor'
        ? [s.id]
        : s.tipo === 'combo'
          ? (estado.value?.combos.find((c) => c.id === s.id)?.proveedorIds ?? []).filter((id) =>
              estado.value?.proveedores.some((x) => x.id === id && x.sale),
            )
          : [];
    for (const id of ids)
      await api()
        .chat.revocarNube(id)
        .catch(() => undefined);
    await cargarEstado();
  }

  async function ejecutar(p: EnvioPendiente): Promise<void> {
    const id = crypto.randomUUID();
    peticion.value = id;
    viva.value = {
      conversacionId: actual.value?.id ?? null,
      texto: '',
      via: null,
      respaldo: false,
    };
    preguntaEnVuelo.value = p.regenerar ? null : p.texto;
    const recortes = recortesDe(
      p.documentos,
      presupuestoDocumentos(elegido.value?.soloNube === true),
    );
    documentosEnVuelo.value = p.regenerar
      ? []
      : p.documentos.map((d, i) => ({
          nombre: d.nombre,
          tipo: d.tipo,
          bytes: d.bytes,
          ...(recortes[i] ? { recorte: recortes[i] } : {}),
        }));
    regenerando.value = p.regenerar;
    envioPorVoz = p.voz === true;
    const pet: PeticionChat = {
      id,
      conversacionId: actual.value?.id ?? null,
      texto: p.texto,
      imagenes: p.imagenes.map((i) => ({ tipo: i.tipo, base64: i.base64 })),
      ...(p.documentos.length > 0 ? { documentos: p.documentos.map((d) => d.doc!.id) } : {}),
      ...(p.docsNubeOk ? { documentosNubeOk: true as const } : {}),
      // Copia plana: `seleccion.value` es un Proxy reactivo de Vue y el puente hacia el proceso
      // principal no lo puede clonar («An object could not be cloned»): nada llegaba al núcleo.
      seleccion: { ...toRaw(seleccion.value) },
      idioma: idioma.value,
      ...(p.secretos ? { secretos: p.secretos } : {}),
      ...(p.regenerar ? { regenerar: true as const } : {}),
      ...(pensar.value ? { pensar: true as const } : {}),
    };
    let convId = actual.value?.id ?? null;
    try {
      const r = await api().chat.enviar(pet);
      convId = r.conversacion.id;
      actual.value = r.conversacion;
      const ultimo = r.conversacion.mensajes[r.conversacion.mensajes.length - 1];
      if (r.acciones && ultimo) propuestas.value[ultimo.id] = proponer(r.acciones);
      // Lo recordado para la conversación nueva pasa a la que se acaba de crear.
      if (documentosNubeRecordados.delete(CONVERSACION_NUEVA)) documentosNubeRecordados.add(convId);
      recordarImagenes(convId, p);
      // Los avisos de la regla hechos en la conversación nueva pasan a la recién creada.
      if (avisosNormas.value.some((a) => a.conversacionId === null)) {
        avisosNormas.value = avisosNormas.value.map((a) =>
          a.conversacionId === null ? { ...a, conversacionId: convId, despuesDe: 0 } : a,
        );
      }
      if (!p.regenerar && !p.voz) {
        borrador.value = '';
        imagenes.value = [];
        // Los documentos enviados salen de la lista (el núcleo ya guardó su texto para la conversación).
        const enviados = new Set(p.documentos.map((d) => d.clave));
        documentos.value = documentos.value.filter((d) => !enviados.has(d.clave));
        for (const d of p.documentos) {
          void api()
            .chat.olvidarDocumento(d.doc!.id)
            .catch(() => undefined);
        }
      }
    } catch (e) {
      const codigo = (e as { codigo?: string } | null)?.codigo;
      // La regla del Chat también la aplica el núcleo: se muestra como su aviso, no como un error.
      if (codigo === 'chat.fuera_de_normas' || codigo === 'chat.reservado') {
        registrarAvisoNormas(p.texto, {
          motivo: codigo === 'chat.reservado' ? 'reservado' : 'normas',
        });
        if (!p.voz) borrador.value = '';
      } else {
        error.value = mensajeDeError(e);
      }
      // Lo que sí llegó a guardarse (la pregunta, lo recibido a medias) se muestra tal cual.
      const guardada = viva.value?.conversacionId ?? convId;
      if (guardada) {
        actual.value = await api()
          .chat.obtener(guardada)
          .catch(() => actual.value);
      }
      if (guardada) recordarImagenes(guardada, p);
      if (codigo === 'chat.nube_sin_aceptar') await cargarEstado();
    } finally {
      envioPorVoz = false;
      peticion.value = null;
      viva.value = null;
      preguntaEnVuelo.value = null;
      documentosEnVuelo.value = [];
      regenerando.value = false;
      await cargarLista();
    }
  }

  /** Guarda las imágenes de un envío nuevo bajo su conversación (pocas a la vez: pesan). */
  function recordarImagenes(id: string, p: EnvioPendiente): void {
    if (p.regenerar) return;
    imagenesPorConversacion.delete(id);
    if (p.imagenes.length > 0) imagenesPorConversacion.set(id, p.imagenes);
    while (imagenesPorConversacion.size > 5) {
      const mas = imagenesPorConversacion.keys().next().value;
      if (mas === undefined) break;
      imagenesPorConversacion.delete(mas);
    }
  }

  /** Otra respuesta a la última pregunta (con las mismas imágenes, si las tenía). */
  async function reintentar(): Promise<void> {
    if (enCurso.value || !actual.value) return;
    await seguir({
      texto: '',
      imagenes: imagenesPorConversacion.get(actual.value.id) ?? [],
      documentos: [],
      nubeOk: false,
      docsNubeOk: false,
      regenerar: true,
    });
  }

  async function detener(): Promise<void> {
    const id = peticion.value;
    if (id === null) return;
    await api()
      .chat.cancelar(id)
      .catch(() => undefined);
  }

  // ---- Imágenes ----

  /**
   * Adjunta una imagen elegida, pegada o arrastrada (tipo por su firma, reducida si hace falta);
   * devuelve el motivo si no se puede.
   */
  async function adjuntar(archivo: File): Promise<MotivoImagen | null> {
    if (!admiteImagenes.value) return 'sinVision';
    if (imagenes.value.length >= MAX_IMAGENES_CHAT) return 'maximo';
    const r = await prepararImagen(archivo);
    if (typeof r === 'string') return r;
    // Mientras se preparaba pudo llenarse o cambiar de modelo.
    if (!admiteImagenes.value) return 'sinVision';
    if (imagenes.value.length >= MAX_IMAGENES_CHAT) return 'maximo';
    imagenes.value = [...imagenes.value, r];
    return null;
  }

  function quitarImagen(i: number): void {
    imagenes.value = imagenes.value.filter((_, j) => j !== i);
  }

  // ---- Documentos (P3b) ----

  /**
   * Adjunta un documento elegido, pegado o arrastrado: tipo y tamaño se miran ANTES de leerlo y el
   * texto lo extrae el proceso principal en un proceso aislado. Devuelve el aviso si no se pudo.
   */
  async function adjuntarDocumento(archivo: File): Promise<string | null> {
    if (documentos.value.length >= MAX_DOCUMENTOS_CHAT) {
      return textos.adjuntos.maximo.replace('{n}', String(MAX_DOCUMENTOS_CHAT));
    }
    const aviso = revisarAntesDeLeer(archivo);
    if (aviso) return aviso;
    const nuevo = nuevoAdjunto(archivo);
    documentos.value = [...documentos.value, nuevo];
    // De uno en uno: el proceso de trabajo atiende un documento (o una conversión) a la vez.
    const turno = colaDocumentos.then(() => extraerDocumento(archivo));
    colaDocumentos = turno.catch(() => undefined);
    const r = await turno;
    const sigue = documentos.value.some((d) => d.clave === nuevo.clave);
    if (!r.ok) {
      documentos.value = documentos.value.filter((d) => d.clave !== nuevo.clave);
      return sigue ? r.motivo : null;
    }
    if (!sigue) {
      // Se quitó mientras se leía: el núcleo lo olvida también.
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

  /** Vacía la lista de adjuntos y pide al núcleo que olvide su texto (lo enviado ya lo guardó él). */
  function soltarDocumentos(): void {
    for (const d of documentos.value) {
      if (d.doc) {
        void api()
          .chat.olvidarDocumento(d.doc.id)
          .catch(() => undefined);
      }
    }
    documentos.value = [];
  }

  // ---- Conversaciones ----

  async function renombrar(id: string, titulo: string): Promise<void> {
    try {
      const c = await api().chat.renombrar(id, titulo);
      if (actual.value?.id === id) actual.value = c;
    } catch (e) {
      error.value = mensajeDeError(e);
    }
    await cargarLista();
  }

  async function borrar(id: string): Promise<void> {
    try {
      await api().chat.borrar(id, true);
      if (actual.value?.id === id) nueva();
    } catch (e) {
      error.value = mensajeDeError(e);
    }
    await cargarLista();
  }

  async function borrarTodo(): Promise<void> {
    try {
      await api().chat.borrarTodo(true);
      nueva();
    } catch (e) {
      error.value = mensajeDeError(e);
    }
    await cargarLista();
  }

  /** Abre «Guardar como» y escribe la conversación en un .md; la ruta del archivo, o null. */
  async function exportar(id: string): Promise<string | null> {
    const t = textos.chat;
    try {
      const r = await api().chat.exportar(id, {
        usuario: t.usted,
        asistente: t.modelo,
        exportadoEl: t.exportadoEl,
        con: t.con,
      });
      return r.guardado ? r.ruta : null;
    } catch (e) {
      error.value = mensajeDeError(e);
      return null;
    }
  }

  /** Lo que se lee en voz alta del último aviso. */
  function dichoDelAviso(): string {
    switch (avisosNormas.value[avisosNormas.value.length - 1]?.motivo) {
      case 'reservado':
        return textos.r19.bot.reservado;
      case 'accion':
        return textos.r17.zenpas.listo;
      case 'consulta':
        return textos.r19.bot.esto;
      default:
        return textos.q11.chat.fueraDeNormas;
    }
  }

  /**
   * Q11, modo «Hablar»: envía lo dicho por voz (sin tocar lo escrito ni los adjuntos de la caja),
   * con la misma regla, guardia de secretos y avisos que lo escrito. `alTexto` recibe la respuesta
   * según llega. Si falta una decisión en pantalla (un aviso), queda pendiente y vuelve `pausa`.
   */
  async function responderVoz(
    texto: string,
    alTexto: (acumulado: string) => void,
  ): Promise<RespuestaHablar> {
    if (enCurso.value || cargando.value) return { tipo: 'pausa' };
    error.value = null;
    if (await contestaLaVentana(texto)) return { tipo: 'aviso', texto: dichoDelAviso() };
    const antes = avisosNormas.value.length;
    const parar = watch(
      () => viva.value?.texto,
      (v) => {
        if (v) alTexto(v);
      },
    );
    try {
      await seguir({
        texto,
        imagenes: [],
        documentos: [],
        nubeOk: false,
        docsNubeOk: false,
        regenerar: false,
        voz: true,
      });
    } finally {
      parar();
    }
    if (avisosNormas.value.length > antes) {
      return { tipo: 'aviso', texto: dichoDelAviso() };
    }
    if (secretos.value || avisoNube.value || documentosNube.value) return { tipo: 'pausa' };
    if (error.value) return { tipo: 'error', texto: error.value };
    const ultimo = actual.value?.mensajes[actual.value.mensajes.length - 1];
    if (ultimo?.rol !== 'asistente') return { tipo: 'error', texto: '' };
    return { tipo: 'ok', texto: ultimo.texto };
  }

  /** Zen-Pas pasa aquí una pregunta ajena al programa: queda escrita, sin enviarla. */
  function prepararPregunta(texto: string): void {
    nueva();
    borrador.value = texto;
  }

  return {
    estado,
    seleccion,
    pensar,
    alternarPensar,
    lista,
    actual,
    borrador,
    imagenes,
    documentos,
    documentosNube,
    documentosEnVuelo,
    recortesDocumentos,
    leyendoDocumentos,
    conversacionConDocumentos,
    peticion,
    viva,
    preguntaEnVuelo,
    regenerando,
    error,
    cargando,
    secretos,
    avisoNube,
    uso,
    enCurso,
    saleDelEquipo,
    nubeAceptada,
    admiteImagenes,
    cargarEstado,
    cargarLista,
    buscar,
    elegirSeleccion,
    iniciar,
    detenerEscucha,
    abrir,
    nueva,
    enviar,
    resolverSecretos,
    resolverNube,
    revocarNube,
    reintentar,
    detener,
    adjuntar,
    quitarImagen,
    adjuntarDocumento,
    quitarDocumento,
    resolverDocumentosNube,
    renombrar,
    borrar,
    borrarTodo,
    exportar,
    prepararPregunta,
    avisosNormas,
    responderVoz,
    avisoAlModelo,
    propuestas,
  };
});
