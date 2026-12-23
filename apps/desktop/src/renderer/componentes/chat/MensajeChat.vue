<script setup lang="ts">
import {
  Checkmark,
  CopyOutline,
  DownloadOutline,
  FolderOpenOutline,
  Refresh,
} from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { computed, onBeforeUnmount, ref } from 'vue';
import { api } from '../../api';
import { textos } from '../../i18n';
import { FORMATOS_RESPUESTA_CHAT, type FormatoRespuestaChat } from '../../../shared/chatArchivos';
import {
  archivosDeRespuesta,
  separarRazonamiento,
  tituloDeRespuesta,
} from '../../utilidades/chatMarkdown';
import { mensajeDeError } from '../../utilidades/errores';
import type { PropuestaZenPas } from '../../utilidades/propuestas';
import MenuDesplegable from '../MenuDesplegable.vue';
import TarjetaAccionZenPas from '../TarjetaAccionZenPas.vue';
import MarkdownChat from './MarkdownChat';
import BotonLeer from '../BotonLeer.vue';
import ChipsDocumento from './ChipsDocumento.vue';
import { tablasACsv, type DocumentoMensaje } from '@pel/core';
import BotonAbrirCarpeta from '../BotonAbrirCarpeta.vue';

/**
 * Un mensaje del Chat: lo de la persona va como texto y lo del modelo como Markdown dibujado sin
 * HTML. Debajo, copiar y (en la última respuesta) reintentar, y la nota de qué modelo respondió.
 */
const props = defineProps<{
  rol: 'usuario' | 'asistente';
  texto: string;
  modelo?: string | undefined;
  proveedor?: string | undefined;
  incompleta?: boolean | undefined;
  cortada?: boolean | undefined;
  imagenes?: number | undefined;
  /** P3b: documentos que llevaba el mensaje (nombre, tipo, tamaño y cuánto se usó). */
  documentos?: readonly DocumentoMensaje[] | undefined;
  /** Se está escribiendo ahora (flujo): sin acciones. */
  generando?: boolean | undefined;
  /** Es la última respuesta: se puede pedir otra. */
  reintentable?: boolean | undefined;
  /** Respondió el respaldo de un combo. */
  respaldo?: boolean | undefined;
  /** G4: id para «Leer en voz alta» (solo las respuestas del modelo). */
  idLectura?: string | undefined;
  /** La respuesta pudo salir de documentos: «Leer» nunca usa la voz de un proveedor. */
  sinNubeLectura?: boolean | undefined;
  /** Lo que el modelo propone hacer (recordatorio, nota…): solo lo mueven los botones. */
  propuestas?: readonly PropuestaZenPas[] | undefined;
  /** Lo que pidió la persona justo antes (da nombre al archivo si el modelo no lo puso). */
  pregunta?: string | undefined;
}>();
const emit = defineEmits<{ reintentar: []; hacer: [number]; descartar: [number] }>();

const t = textos.chat;
const partes = computed(() =>
  props.rol === 'asistente'
    ? separarRazonamiento(props.texto)
    : { razonamiento: '', respuesta: props.texto },
);

const copiado = ref(false);
let temporizador: ReturnType<typeof setTimeout> | null = null;
async function copiar(): Promise<void> {
  try {
    await api().sistema.copiar(partes.value.respuesta);
  } catch {
    return;
  }
  copiado.value = true;
  if (temporizador) clearTimeout(temporizador);
  temporizador = setTimeout(() => (copiado.value = false), 1600);
}

// ---- Archivos que trae la respuesta y la respuesta como documento ----
const t19 = textos.r19.chat;
const archivos = computed(() =>
  props.rol === 'asistente' && !props.generando
    ? archivosDeRespuesta(partes.value.respuesta, props.pregunta)
    : [],
);
const formatos = computed(() =>
  FORMATOS_RESPUESTA_CHAT.filter(
    (f) => f !== 'xlsx' || tablasACsv(partes.value.respuesta) !== null,
  ).map((f) => ({ key: f, label: t19.formatos[f] })),
);
const guardando = ref<'todos' | 'respuesta' | null>(null);
/** Lo que se acaba de guardar (se borra solo) y lo que falló. */
const guardado = ref('');
/** Archivo (o carpeta) que acaba de guardarse, para «Abrir carpeta» junto al aviso. */
const rutaGuardada = ref('');
const fallo = ref('');
let quitarGuardado: ReturnType<typeof setTimeout> | null = null;
async function guardar(
  cual: 'todos' | 'respuesta',
  hacer: () => Promise<{ texto: string; ruta: string } | null>,
): Promise<void> {
  if (guardando.value) return;
  guardando.value = cual;
  guardado.value = '';
  rutaGuardada.value = '';
  fallo.value = '';
  try {
    const hecho = await hacer();
    guardado.value = hecho?.texto ?? '';
    rutaGuardada.value = hecho?.ruta ?? '';
    if (quitarGuardado) clearTimeout(quitarGuardado);
    quitarGuardado = setTimeout(() => (guardado.value = ''), 6000);
  } catch (e) {
    fallo.value = mensajeDeError(e);
  } finally {
    guardando.value = null;
  }
}
const guardarTodos = (): Promise<void> =>
  guardar('todos', async () => {
    const r = await api().chat.guardarArchivos(archivos.value);
    return r
      ? { texto: `${t19.guardados(r.guardados.length)} · ${r.carpeta}`, ruta: r.carpeta }
      : null;
  });
const guardarRespuesta = (f: string): Promise<void> =>
  guardar('respuesta', async () => {
    const { respuesta } = partes.value;
    const r = await api().chat.guardarRespuesta(
      respuesta,
      f as FormatoRespuestaChat,
      tituloDeRespuesta(respuesta),
    );
    return r.guardado ? { texto: t19.guardado, ruta: r.ruta } : null;
  });
onBeforeUnmount(() => {
  if (quitarGuardado) clearTimeout(quitarGuardado);
  if (temporizador) clearTimeout(temporizador);
});
</script>

<template>
  <article
    class="mensaje"
    :class="[rol === 'usuario' ? 'del-usuario' : 'del-modelo', { generando }]"
    :data-testid="`mensaje-${rol}`"
  >
    <header class="mensaje-cabeza">
      <strong>{{ rol === 'usuario' ? t.usted : t.modelo }}</strong>
      <span v-if="rol === 'asistente' && modelo" class="mensaje-quien" data-testid="mensaje-quien">
        {{ modelo }}{{ proveedor ? ` · ${proveedor}` : '' }}
      </span>
    </header>

    <details v-if="partes.razonamiento" class="razonamiento" data-testid="razonamiento">
      <summary>{{ t.razonamiento }}</summary>
      <p>{{ partes.razonamiento }}</p>
    </details>

    <ChipsDocumento
      v-if="documentos?.length"
      class="documentos-mensaje"
      :documentos="documentos"
      compacto
      prefijo="mensaje-documentos"
    />
    <MarkdownChat
      v-if="rol === 'asistente' && partes.respuesta"
      :texto="partes.respuesta"
      :pregunta="pregunta"
    />
    <p v-else-if="rol === 'usuario' && texto" class="texto-usuario">{{ texto }}</p>
    <p v-else-if="generando && !partes.razonamiento" class="pensando" role="status">
      {{ t.pensando }}
    </p>

    <p v-if="imagenes" class="nota" data-testid="mensaje-imagenes">
      {{ t.imagenesEnviadas.replace('{n}', String(imagenes)) }}
    </p>
    <p v-if="respaldo" class="nota">{{ t.respondioRespaldo }}</p>
    <p v-if="incompleta" class="nota aviso" data-testid="mensaje-incompleta">
      {{ t.incompleta }}
    </p>
    <p v-if="cortada" class="nota aviso" data-testid="mensaje-cortada">{{ t.cortada }}</p>

    <TarjetaAccionZenPas
      v-for="(p, i) in propuestas ?? []"
      :key="i"
      :propuesta="p"
      @hacer="emit('hacer', i)"
      @descartar="emit('descartar', i)"
    />

    <footer v-if="!generando && texto" class="mensaje-acciones">
      <button type="button" class="accion-mensaje" data-testid="mensaje-copiar" @click="copiar">
        <NIcon :component="copiado ? Checkmark : CopyOutline" />
        <span>{{ copiado ? t.copiado : t.copiar }}</span>
      </button>
      <BotonLeer
        v-if="rol === 'asistente' && idLectura && partes.respuesta"
        :id="idLectura"
        :texto="partes.respuesta"
        :sin-nube="sinNubeLectura === true"
        con-texto
      />
      <template v-if="rol === 'asistente' && partes.respuesta">
        <button
          v-if="archivos.length > 1"
          type="button"
          class="accion-mensaje guardar"
          data-testid="mensaje-guardar-todos"
          :title="t19.guardarTodosAyuda"
          :disabled="guardando !== null"
          @click="guardarTodos"
        >
          <NIcon :component="FolderOpenOutline" />
          <span>{{ t19.guardarTodos(archivos.length) }}</span>
        </button>
        <MenuDesplegable trigger="click" :options="formatos" @select="guardarRespuesta">
          <button
            type="button"
            class="accion-mensaje guardar"
            data-testid="mensaje-guardar-como"
            :disabled="guardando !== null"
          >
            <NIcon :component="DownloadOutline" />
            <span>{{ t19.guardarRespuesta }}</span>
          </button>
        </MenuDesplegable>
      </template>
      <button
        v-if="reintentable"
        type="button"
        class="accion-mensaje"
        data-testid="mensaje-reintentar"
        @click="emit('reintentar')"
      >
        <NIcon :component="Refresh" />
        <span>{{ t.reintentar }}</span>
      </button>
    </footer>
    <p v-if="guardado" class="nota hecho" role="status">
      {{ guardado }}<BotonAbrirCarpeta v-if="rutaGuardada" :ruta="rutaGuardada" />
    </p>
    <p v-if="fallo" class="nota aviso" role="alert">{{ fallo }}</p>
  </article>
</template>

<style scoped>
.mensaje {
  box-sizing: border-box;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-width: min(100%, 860px);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-lg);
  font-size: var(--wc-texto-md);
  line-height: 1.55;
  word-break: break-word;
}
.del-usuario {
  align-self: flex-end;
  background: rgba(var(--acento-rgb), 0.16);
  border: 1px solid rgba(var(--acento-rgb), 0.35);
}
.del-modelo {
  align-self: flex-start;
  width: 100%;
  background: rgba(var(--wc-tinte-rgb), 0.08);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.22);
}
.mensaje-cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
}
.mensaje-quien {
  opacity: 0.75;
  font-family: var(--fuente-mono);
}
.texto-usuario {
  margin: 0;
  white-space: pre-wrap;
}
.pensando {
  margin: 0;
  opacity: 0.75;
  font-style: italic;
}
.nota {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.nota.aviso {
  color: var(--texto-aviso);
  opacity: 1;
}
.razonamiento {
  margin: var(--wc-esp-1) 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.1);
  font-size: var(--wc-texto-sm);
}
.razonamiento summary {
  cursor: pointer;
  opacity: 0.85;
}
.razonamiento p {
  margin: var(--wc-esp-2) 0 0;
  white-space: pre-wrap;
  opacity: 0.85;
}
.mensaje-acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-1);
}
.accion-mensaje {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  min-height: 28px;
  padding: 0 var(--wc-esp-2);
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-xs);
  cursor: pointer;
  opacity: 0.8;
}
.accion-mensaje:hover,
.accion-mensaje:focus-visible {
  opacity: 1;
  background: rgba(var(--wc-tinte-rgb), 0.2);
}

.accion-mensaje.guardar {
  color: var(--wc-hecho);
  opacity: 1;
}
.accion-mensaje:disabled {
  opacity: 0.5;
  cursor: progress;
}
.nota.hecho {
  color: var(--wc-hecho);
  opacity: 1;
  overflow-wrap: anywhere;
}

/* El Markdown lo dibuja MarkdownChat con nodos de Vue: se le da estilo desde aquí. */
.mensaje :deep(.md > :first-child) {
  margin-top: 0;
}
.mensaje :deep(.md > :last-child) {
  margin-bottom: 0;
}
.mensaje :deep(.md p) {
  margin: 0 0 var(--wc-esp-2);
}
.mensaje :deep(.md ul),
.mensaje :deep(.md ol) {
  margin: 0 0 var(--wc-esp-2);
  padding-left: var(--wc-esp-6);
}
.mensaje :deep(.md li > p) {
  margin: 0;
}
.mensaje :deep(.md h1),
.mensaje :deep(.md h2),
.mensaje :deep(.md h3),
.mensaje :deep(.md h4),
.mensaje :deep(.md h5),
.mensaje :deep(.md h6) {
  margin: var(--wc-esp-3) 0 var(--wc-esp-2);
  line-height: 1.3;
}
.mensaje :deep(.md h1) {
  font-size: var(--wc-texto-xl);
}
.mensaje :deep(.md h2) {
  font-size: var(--wc-texto-lg);
}
.mensaje :deep(.md h3),
.mensaje :deep(.md h4),
.mensaje :deep(.md h5),
.mensaje :deep(.md h6) {
  font-size: var(--wc-texto-md);
}
.mensaje :deep(.md .md-codigo) {
  padding: 0 var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.18);
  font-family: var(--fuente-mono);
  font-size: 0.92em;
}
.mensaje :deep(.md blockquote) {
  margin: 0 0 var(--wc-esp-2);
  padding: 0 var(--wc-esp-3);
  border-left: 3px solid rgba(var(--wc-tinte-rgb), 0.5);
  opacity: 0.9;
}
.mensaje :deep(.md hr) {
  border: 0;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
  margin: var(--wc-esp-3) 0;
}
.mensaje :deep(.md .md-tabla) {
  overflow-x: auto;
  margin: 0 0 var(--wc-esp-2);
}
.mensaje :deep(.md table) {
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
.mensaje :deep(.md th),
.mensaje :deep(.md td) {
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
  text-align: left;
}
.mensaje :deep(.md th) {
  background: rgba(var(--wc-tinte-rgb), 0.14);
}
.mensaje :deep(.md .md-enlace) {
  color: var(--texto-enlace);
  text-decoration: underline;
  word-break: break-all;
}
</style>
