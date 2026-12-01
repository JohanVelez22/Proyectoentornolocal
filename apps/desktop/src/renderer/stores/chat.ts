import { defineStore } from 'pinia';
import { computed, ref, toRaw } from 'vue';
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
import { TIPOS_IMAGEN_CHAT, MAX_BYTES_IMAGEN, MAX_IMAGENES_CHAT } from '@pel/core';

const almacenLocal = (): Storage | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

/** Una imagen adjunta a punto de enviarse (solo en memoria: nunca se guarda). */
export interface ImagenAdjunta {
  tipo: (typeof TIPOS_IMAGEN_CHAT)[number];
  base64: string;
  nombre: string;
  /** Dirección `data:` para la miniatura. */
  vista: string;
}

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
  secretos?: 'quitar' | 'enviar';
  nubeOk: boolean;
  regenerar: boolean;
}

/**
 * Chat libre (G3c): estado de la pestaña. Todo lo importante (guardia de secretos, aviso de la nube,
 * visión de las imágenes, historial) lo decide y lo guarda el núcleo; aquí solo se muestra y se
 * piden las decisiones a la persona. La clave del proveedor nunca pasa por la ventana.
 */
export const useChat = defineStore('chat', () => {
  const estado = ref<EstadoChat | null>(null);
  const seleccion = ref<SeleccionModeloIa>(
    cargarSeleccion(almacenLocal(), CLAVE_ALMACEN_CHAT, true),
  );
  const lista = ref<ResumenConversacion[]>([]);
  /** La conversación abierta (null = una nueva, aún sin guardar). */
  const actual = ref<Conversacion | null>(null);
  /** Lo que la persona va escribiendo (también donde Zen-Pas deja una pregunta). */
  const borrador = ref('');
  const imagenes = ref<ImagenAdjunta[]>([]);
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
  /** Las imágenes del último envío de cada conversación, para reintentar con ellas (nunca con las de otra). */
  const imagenesPorConversacion = new Map<string, ImagenAdjunta[]>();
  let baja: (() => void) | null = null;

  const uso = computed(() => usoDelModelo(seleccion.value, estado.value));
  const enCurso = computed(() => peticion.value !== null);

  /** Lo elegido en el selector, tal como lo ve el estado del Chat (null si ya no existe). */
  const elegido = computed<{ sale: boolean; vision: boolean; aceptado: boolean } | null>(() => {
    const e = estado.value;
    const s = seleccion.value;
    if (!e) return null;
    if (s.tipo === 'proveedor') {
      const p = e.proveedores.find((x) => x.id === s.id);
      return p ? { sale: p.sale, vision: p.vision, aceptado: p.nubeAceptada } : null;
    }
    if (s.tipo === 'combo') {
      const c = e.combos.find((x) => x.id === s.id);
      return c ? { sale: c.sale, vision: c.vision, aceptado: c.nubeAceptada } : null;
    }
    if (s.tipo === 'local') {
      const l = e.locales.find((x) => x.motor === s.motor && x.modelo === s.modelo);
      return l ? { sale: false, vision: l.vision, aceptado: false } : null;
    }
    const auto = e.locales.find((l) => l.modelo === e.local.modelo);
    return { sale: false, vision: auto?.vision === true, aceptado: false };
  });
  const saleDelEquipo = computed(() => elegido.value?.sale === true);
  const nubeAceptada = computed(() => elegido.value?.aceptado === true);
  const admiteImagenes = computed(() => elegido.value?.vision === true);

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

  async function cargarLista(): Promise<void> {
    try {
      lista.value = await api().chat.conversaciones();
    } catch {
      lista.value = [];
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
      // El núcleo ya tiene el mensaje: la caja de escribir queda libre.
      borrador.value = '';
      imagenes.value = [];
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
    actual.value = null;
    error.value = null;
    imagenes.value = [];
  }

  // ---- Enviar ----

  /** Pasa por la guardia y por el aviso de la nube y, si todo está decidido, envía. */
  async function enviar(): Promise<void> {
    if (enCurso.value || cargando.value) return;
    const texto = borrador.value;
    if (texto.trim() === '' && imagenes.value.length === 0) return;
    await seguir({ texto, imagenes: [...imagenes.value], nubeOk: false, regenerar: false });
  }

  async function seguir(p: EnvioPendiente): Promise<void> {
    error.value = null;
    if (!p.regenerar && p.secretos === undefined) {
      const hallazgos = await api()
        .chat.revisar(p.texto)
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
    await ejecutar(p);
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
    regenerando.value = p.regenerar;
    const pet: PeticionChat = {
      id,
      conversacionId: actual.value?.id ?? null,
      texto: p.texto,
      imagenes: p.imagenes.map((i) => ({ tipo: i.tipo, base64: i.base64 })),
      // Copia plana: `seleccion.value` es un Proxy reactivo de Vue y el puente hacia el proceso
      // principal no lo puede clonar («An object could not be cloned»): nada llegaba al núcleo.
      seleccion: { ...toRaw(seleccion.value) },
      idioma: idioma.value,
      ...(p.secretos ? { secretos: p.secretos } : {}),
      ...(p.regenerar ? { regenerar: true as const } : {}),
    };
    let convId = actual.value?.id ?? null;
    try {
      const r = await api().chat.enviar(pet);
      convId = r.conversacion.id;
      actual.value = r.conversacion;
      recordarImagenes(convId, p);
      if (!p.regenerar) {
        borrador.value = '';
        imagenes.value = [];
      }
    } catch (e) {
      const codigo = (e as { codigo?: string } | null)?.codigo;
      error.value = mensajeDeError(e);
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
      peticion.value = null;
      viva.value = null;
      preguntaEnVuelo.value = null;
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
      nubeOk: false,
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

  /** Adjunta una imagen elegida o pegada; devuelve el motivo si no se puede (clave de `textos.chat`). */
  async function adjuntar(
    archivo: File,
  ): Promise<'sinVision' | 'tipo' | 'tamano' | 'maximo' | null> {
    if (!admiteImagenes.value) return 'sinVision';
    if (!(TIPOS_IMAGEN_CHAT as readonly string[]).includes(archivo.type)) return 'tipo';
    if (archivo.size > MAX_BYTES_IMAGEN) return 'tamano';
    if (imagenes.value.length >= MAX_IMAGENES_CHAT) return 'maximo';
    const vista = await new Promise<string>((resolver, rechazar) => {
      const lector = new FileReader();
      lector.onload = () => resolver(String(lector.result));
      lector.onerror = () => rechazar(new Error('lectura'));
      lector.readAsDataURL(archivo);
    }).catch(() => '');
    const m = /^data:([^;]+);base64,(.+)$/.exec(vista);
    if (!m) return 'tipo';
    imagenes.value = [
      ...imagenes.value,
      {
        tipo: m[1] as ImagenAdjunta['tipo'],
        base64: m[2]!,
        nombre: archivo.name.slice(0, 80),
        vista,
      },
    ];
    return null;
  }

  function quitarImagen(i: number): void {
    imagenes.value = imagenes.value.filter((_, j) => j !== i);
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

  /** Abre «Guardar como» y escribe la conversación en un .md; true si se guardó. */
  async function exportar(id: string): Promise<boolean> {
    const t = textos.chat;
    try {
      const r = await api().chat.exportar(id, {
        usuario: t.usted,
        asistente: t.modelo,
        exportadoEl: t.exportadoEl,
        con: t.con,
      });
      return r.guardado;
    } catch (e) {
      error.value = mensajeDeError(e);
      return false;
    }
  }

  /** Zen-Pas pasa aquí una pregunta ajena al programa: queda escrita, sin enviarla. */
  function prepararPregunta(texto: string): void {
    nueva();
    borrador.value = texto;
  }

  return {
    estado,
    seleccion,
    lista,
    actual,
    borrador,
    imagenes,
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
    renombrar,
    borrar,
    borrarTodo,
    exportar,
    prepararPregunta,
  };
});
