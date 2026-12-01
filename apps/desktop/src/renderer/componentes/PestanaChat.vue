<script setup lang="ts">
import {
  ChatbubblesOutline,
  CloudOutline,
  DownloadOutline,
  ImageOutline,
  ArrowUp,
  Stop,
  ShieldCheckmarkOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NTooltip, useDialog, useMessage } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  MAX_BYTES_ARCHIVO_IMAGEN,
  MAX_IMAGENES_CHAT,
  MAX_PIXELES_IMAGEN,
  MAX_TEXTO_CHAT,
} from '@pel/core';
import { idioma, textos } from '../i18n';
import { destinoIa } from '../rutas';
import { useLectura } from '../composables/useLectura';
import { useChat } from '../stores/chat';
import { useDictado } from '../stores/dictado';
import { separarRazonamiento } from '../utilidades/chatMarkdown';
import { formatearTamano } from '../utilidades/bd';
import { pareceImagen } from '../utilidades/imagenesAdjuntas';
import MiniaturasImagen from './MiniaturasImagen.vue';
import BotonDictado from './BotonDictado.vue';
import DialogoNubeChat from './chat/DialogoNubeChat.vue';
import DialogoSecretosChat from './chat/DialogoSecretosChat.vue';
import ListaConversaciones from './chat/ListaConversaciones.vue';
import MensajeChat from './chat/MensajeChat.vue';
import SelectorModeloIa from './SelectorModeloIa.vue';

/**
 * Pestaña «Chat» del módulo IA (G3c): conversar de cualquier tema con el modelo que se elija. No ve
 * el programa ni los proyectos: solo lo que se escriba, se pegue o se adjunte aquí. La guardia de
 * secretos, el aviso de la nube y la visión los exige el núcleo; esta pantalla pide las decisiones.
 */
const t = textos.chat;
const chat = useChat();
const router = useRouter();
const message = useMessage();
const dialog = useDialog();

const sugerencias = [t.sug1, t.sug2, t.sug3, t.sug4];

/** Colores del tema actual (Naive los pone en el body): la lista nativa del selector los necesita. */
const colores = ref<Record<string, string>>({});
function leerColores(): void {
  const c = getComputedStyle(document.body);
  const [r = 255, g = 255, b = 255] = (c.backgroundColor.match(/\d+(\.\d+)?/g) ?? []).map(Number);
  const oscuro = r * 0.299 + g * 0.587 + b * 0.114 < 128;
  colores.value = {
    '--lobo-fondo': c.backgroundColor,
    '--lobo-texto': c.color,
    colorScheme: oscuro ? 'dark' : 'light',
  };
}
let observador: MutationObserver | null = null;
onBeforeUnmount(() => observador?.disconnect());

onMounted(async () => {
  leerColores();
  // Un cambio de tema se nota en el atributo de la página; Naive repinta el body un instante después.
  observador = new MutationObserver(() => setTimeout(leerColores, 80));
  observador.observe(document.documentElement, { attributes: true });
  chat.iniciar();
  await Promise.all([chat.cargarEstado(), chat.cargarLista()]);
  await nextTick();
  if (chat.borrador !== '') enfocar();
  bajarAlFinal(true);
});

// ---- Mensajes y desplazamiento ----

const zona = ref<HTMLElement | null>(null);
const entrada = ref<HTMLTextAreaElement | null>(null);
/** Si la persona subió a leer, no se la arrastra al final con cada trozo nuevo. */
let pegado = true;
function alDesplazar(): void {
  const z = zona.value;
  if (z) pegado = z.scrollHeight - z.scrollTop - z.clientHeight < 80;
}
function bajarAlFinal(forzar = false): void {
  void nextTick(() => {
    const z = zona.value;
    if (z && (forzar || pegado)) z.scrollTop = z.scrollHeight;
  });
}
function enfocar(): void {
  void nextTick(() => entrada.value?.focus());
}
/** La caja crece con lo escrito (hasta un tope) y vuelve a una línea al enviar. */
function ajustarAlto(): void {
  const el = entrada.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
}
watch(
  () => chat.borrador,
  () => void nextTick(ajustarAlto),
);

const mensajes = computed(() => {
  const todos = chat.actual?.mensajes ?? [];
  // Al pedir otra respuesta, la anterior ya no está: se oculta hasta que llegue la nueva.
  if (chat.regenerando && todos[todos.length - 1]?.rol === 'asistente') return todos.slice(0, -1);
  return todos;
});
const ultimoAsistente = computed(() => {
  const m = mensajes.value;
  return m.length > 0 && m[m.length - 1]!.rol === 'asistente' ? m[m.length - 1]!.id : null;
});
/** Lo que se está escribiendo se ve en su conversación (o en la nueva, que aún no tiene id guardado). */
const vivaVisible = computed(
  () =>
    chat.viva !== null &&
    (chat.actual === null ||
      chat.viva.conversacionId === null ||
      chat.viva.conversacionId === chat.actual.id),
);
watch(
  () => [mensajes.value.length, chat.viva?.texto, chat.preguntaEnVuelo],
  () => bajarAlFinal(),
);
watch(
  () => chat.actual?.id,
  () => bajarAlFinal(true),
);

// G4: con «Leer respuestas automáticamente», al terminar una respuesta se lee (sin el razonamiento).
const dictado = useDictado();
const lectura = useLectura();
watch(
  () => chat.enCurso,
  async (ahora, antes) => {
    if (ahora || !antes || !dictado.lecturaAuto) return;
    await nextTick();
    const m = mensajes.value[mensajes.value.length - 1];
    if (!m || m.rol !== 'asistente' || m.incompleta) return;
    lectura.leer(`chat-${m.id}`, separarRazonamiento(m.texto).respuesta, {
      idioma: idioma.value,
      voz: dictado.vozLectura,
      etiquetaCodigo: textos.multimedia.bloqueCodigo,
    });
  },
);

// ---- Enviar ----

const puedeEnviar = computed(
  () =>
    !chat.enCurso &&
    (chat.borrador.trim() !== '' || chat.imagenes.length > 0) &&
    chat.borrador.length <= MAX_TEXTO_CHAT,
);

function alTeclear(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  if (puedeEnviar.value) void chat.enviar();
}

/** G4: lo dictado se añade a lo escrito, sin enviarlo. */
function alDictar(dicho: string): void {
  chat.borrador = chat.borrador.trim() === '' ? dicho : `${chat.borrador.trimEnd()} ${dicho}`;
  enfocar();
}

function usarSugerencia(texto: string): void {
  chat.borrador = texto;
  enfocar();
}

// ---- Imágenes ----

const selectorArchivo = ref<HTMLInputElement | null>(null);
const textoSinVision = computed(() => t.sinVision);
async function adjuntarArchivos(lista: FileList | File[] | null | undefined): Promise<void> {
  if (!lista) return;
  for (const f of Array.from(lista)) {
    if (!pareceImagen(f)) continue;
    const motivo = await chat.adjuntar(f);
    if (motivo === 'sinVision') {
      message.warning(t.sinVision);
      return;
    }
    if (motivo) {
      message.warning(
        {
          tipo: t.imagenTipo,
          lectura: t.imagenTipo,
          tamano: t.imagenTamano.replace('{mb}', String(MAX_BYTES_ARCHIVO_IMAGEN / (1024 * 1024))),
          maximo: t.imagenMaximo.replace('{n}', String(MAX_IMAGENES_CHAT)),
          pixeles: textos.multimedia.imagenPixeles.replace(
            '{mp}',
            String(MAX_PIXELES_IMAGEN / 1_000_000),
          ),
        }[motivo],
      );
      if (motivo === 'maximo') return;
    }
  }
}
function alElegirArchivo(e: Event): void {
  const el = e.target as HTMLInputElement;
  void adjuntarArchivos(el.files);
  el.value = '';
}
function alPegar(e: ClipboardEvent): void {
  const archivos = Array.from(e.clipboardData?.files ?? []).filter(pareceImagen);
  if (archivos.length === 0) return;
  e.preventDefault();
  void adjuntarArchivos(archivos);
}
const arrastrando = ref(false);
function alSoltar(e: DragEvent): void {
  arrastrando.value = false;
  const archivos = Array.from(e.dataTransfer?.files ?? []).filter(pareceImagen);
  if (archivos.length === 0) return;
  e.preventDefault();
  void adjuntarArchivos(archivos);
}
function alArrastrar(e: DragEvent): void {
  if (Array.from(e.dataTransfer?.types ?? []).includes('Files')) {
    e.preventDefault();
    arrastrando.value = true;
  }
}

// ---- Conversaciones ----

function pedirBorrar(id: string): void {
  const titulo = chat.lista.find((c) => c.id === id)?.titulo || t.sinTitulo;
  dialog.warning({
    title: t.borrarTitulo,
    content: t.borrarTexto.replace('{titulo}', titulo),
    positiveText: t.borrar,
    negativeText: t.cancelar,
    onPositiveClick: () => chat.borrar(id),
  });
}
function pedirBorrarTodo(): void {
  dialog.warning({
    title: t.borrarTodoTitulo,
    content: t.borrarTodoTexto,
    positiveText: t.borrarTodo,
    negativeText: t.cancelar,
    onPositiveClick: () => chat.borrarTodo(),
  });
}
async function exportar(): Promise<void> {
  const id = chat.actual?.id;
  if (!id) return;
  if (await chat.exportar(id)) message.success(t.exportado);
}

const donde = computed(() => chat.uso.usando);
</script>

<template>
  <div class="chat" :style="colores" data-testid="pestana-chat">
    <aside class="lateral">
      <ListaConversaciones
        :conversaciones="chat.lista"
        :actual-id="chat.actual?.id ?? null"
        :deshabilitado="chat.enCurso"
        @abrir="(id) => chat.abrir(id)"
        @nueva="chat.nueva()"
        @renombrar="(id, titulo) => chat.renombrar(id, titulo)"
        @borrar="pedirBorrar"
        @borrar-todo="pedirBorrarTodo"
      />
    </aside>

    <section class="principal">
      <header class="barra">
        <div class="barra-modelo">
          <SelectorModeloIa
            :estado="chat.estado"
            :model-value="chat.seleccion"
            :deshabilitado="chat.enCurso"
            id-control="chat-selector-modelo"
            @update:model-value="chat.elegirSeleccion"
            @buscar="chat.cargarEstado()"
            @ir-a-local="router.push(destinoIa('local'))"
          />
        </div>
        <div class="barra-estado">
          <span
            v-if="donde"
            class="pastilla"
            :class="donde.local ? 'local' : 'nube'"
            data-testid="chat-donde"
          >
            <NIcon :component="donde.local ? ShieldCheckmarkOutline : CloudOutline" />
            {{ donde.local ? t.enEsteEquipo : t.saleDelEquipo }}
          </span>
          <button
            v-if="chat.saleDelEquipo && chat.nubeAceptada"
            type="button"
            class="enlace"
            data-testid="chat-revocar-nube"
            @click="chat.revocarNube()"
          >
            {{ t.nubeRevocar }}
          </button>
          <NButton
            size="small"
            quaternary
            :disabled="!chat.actual || chat.enCurso"
            data-testid="chat-exportar"
            @click="exportar"
          >
            <template #icon><NIcon :component="DownloadOutline" /></template>
            {{ t.exportar }}
          </NButton>
        </div>
      </header>

      <p class="sin-acceso" data-testid="chat-sin-acceso">
        <NIcon :component="ShieldCheckmarkOutline" />
        {{ t.sinAcceso }}
      </p>

      <div
        ref="zona"
        class="mensajes"
        role="log"
        aria-live="polite"
        data-testid="chat-mensajes"
        @scroll="alDesplazar"
      >
        <div v-if="mensajes.length === 0 && !chat.enCurso" class="vacio" data-testid="chat-vacio">
          <span class="vacio-icono" aria-hidden="true"
            ><NIcon :component="ChatbubblesOutline" :size="32"
          /></span>
          <h2>{{ t.vacioTitulo }}</h2>
          <p>{{ t.vacioTexto }}</p>
          <div class="sugerencias">
            <button
              v-for="(s, i) in sugerencias"
              :key="i"
              type="button"
              class="sugerencia"
              data-testid="chat-sugerencia"
              @click="usarSugerencia(s)"
            >
              {{ s }}
            </button>
          </div>
        </div>

        <template v-else>
          <MensajeChat
            v-for="m in mensajes"
            :key="m.id"
            :rol="m.rol"
            :texto="m.texto"
            :modelo="m.modelo"
            :proveedor="m.proveedor"
            :incompleta="m.incompleta"
            :cortada="m.cortada"
            :imagenes="m.imagenes"
            :reintentable="m.id === ultimoAsistente && !chat.enCurso"
            :id-lectura="`chat-${m.id}`"
            @reintentar="chat.reintentar()"
          />
          <MensajeChat
            v-if="chat.preguntaEnVuelo !== null && vivaVisible"
            rol="usuario"
            :texto="chat.preguntaEnVuelo"
          />
          <MensajeChat
            v-if="chat.enCurso && vivaVisible"
            rol="asistente"
            :texto="chat.viva?.texto ?? ''"
            :modelo="chat.viva?.via?.modelo"
            :proveedor="chat.viva?.via?.nombre"
            :respaldo="chat.viva?.respaldo"
            generando
          />
          <div
            v-if="!chat.enCurso && chat.actual && !ultimoAsistente && mensajes.length > 0"
            class="sin-respuesta"
          >
            <NButton
              size="small"
              data-testid="chat-reintentar-sin-respuesta"
              @click="chat.reintentar()"
            >
              {{ t.reintentar }}
            </NButton>
          </div>
        </template>
      </div>

      <div v-if="chat.error" class="error" role="alert" data-testid="chat-error">
        <span>{{ chat.error }}</span>
        <button type="button" class="enlace" @click="chat.error = null">{{ t.cerrar }}</button>
      </div>

      <footer
        class="compositor"
        :class="{ arrastrando }"
        data-testid="chat-compositor"
        data-zona-arrastre
        @dragover="alArrastrar"
        @dragleave="arrastrando = false"
        @drop="alSoltar"
      >
        <MiniaturasImagen
          :imagenes="chat.imagenes"
          :etiqueta-quitar="t.quitarImagen"
          prefijo="chat"
          @quitar="chat.quitarImagen"
        />

        <div class="escribir">
          <NTooltip :disabled="chat.admiteImagenes" placement="top-start">
            <template #trigger>
              <span class="adjuntar" :title="chat.admiteImagenes ? t.adjuntar : textoSinVision">
                <NButton
                  quaternary
                  circle
                  :disabled="!chat.admiteImagenes || chat.enCurso"
                  :aria-label="chat.admiteImagenes ? t.adjuntar : textoSinVision"
                  data-testid="chat-adjuntar"
                  @click="selectorArchivo?.click()"
                >
                  <template #icon><NIcon :component="ImageOutline" /></template>
                </NButton>
              </span>
            </template>
            {{ textoSinVision }}
          </NTooltip>
          <input
            ref="selectorArchivo"
            type="file"
            class="oculto"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            tabindex="-1"
            data-testid="chat-archivo"
            @change="alElegirArchivo"
          />
          <BotonDictado origen="chat" :deshabilitado="chat.enCurso" @texto="alDictar" />
          <textarea
            ref="entrada"
            v-model="chat.borrador"
            class="campo"
            rows="1"
            :maxlength="MAX_TEXTO_CHAT"
            :placeholder="t.escribir"
            :aria-label="t.escribir"
            data-testid="chat-entrada"
            @keydown="alTeclear"
            @paste="alPegar"
          ></textarea>
          <NButton
            v-if="chat.enCurso"
            type="error"
            circle
            :aria-label="t.detener"
            :title="t.detener"
            data-testid="chat-detener"
            @click="chat.detener()"
          >
            <template #icon><NIcon :component="Stop" /></template>
          </NButton>
          <NButton
            v-else
            type="primary"
            circle
            :disabled="!puedeEnviar"
            :aria-label="t.enviar"
            :title="t.enviar"
            data-testid="chat-enviar"
            @click="chat.enviar()"
          >
            <template #icon><NIcon :component="ArrowUp" /></template>
          </NButton>
        </div>
        <p class="ayuda-escribir">
          <span>{{ t.atajo }}</span>
          <span v-if="chat.admiteImagenes">{{
            t.imagenesMax
              .replace('{n}', String(MAX_IMAGENES_CHAT))
              .replace('{mb}', formatearTamano(MAX_BYTES_ARCHIVO_IMAGEN))
          }}</span>
          <span v-if="chat.borrador.length > MAX_TEXTO_CHAT * 0.9" class="contador">
            {{ chat.borrador.length }} / {{ MAX_TEXTO_CHAT }}
          </span>
        </p>
      </footer>
    </section>

    <DialogoSecretosChat :hallazgos="chat.secretos" @decidir="(d) => chat.resolverSecretos(d)" />
    <DialogoNubeChat :proveedores="chat.avisoNube" @decidir="(a) => chat.resolverNube(a)" />
  </div>
</template>

<style scoped>
.chat {
  display: grid;
  grid-template-columns: minmax(200px, 260px) minmax(0, 1fr);
  gap: var(--wc-esp-4);
  /* El alto de la pantalla menos la cabecera y las pestañas, con un mínimo para ventanas bajas. */
  height: calc(100vh - 200px);
  min-height: 460px;
}
.lateral {
  min-height: 0;
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-lg);
  border: 1px solid rgba(128, 128, 128, 0.25);
  background: rgba(128, 128, 128, 0.06);
}
.principal {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
  min-height: 0;
}
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.barra-modelo {
  flex: 1 1 280px;
  max-width: 460px;
}
.barra-estado {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.pastilla {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: 0 var(--wc-esp-3);
  min-height: 28px;
  border-radius: var(--wc-radio-completo);
  font-size: var(--wc-texto-xs);
  border: 1px solid rgba(128, 128, 128, 0.4);
}
.pastilla.local {
  color: var(--texto-ok);
  border-color: currentColor;
}
.pastilla.nube {
  color: var(--texto-aviso);
  border-color: currentColor;
}
.enlace {
  border: 0;
  padding: 0;
  background: none;
  color: var(--texto-enlace);
  font: inherit;
  font-size: var(--wc-texto-xs);
  text-decoration: underline;
  cursor: pointer;
}
.sin-acceso {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.mensajes {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-1) var(--wc-esp-2) 0;
}
.vacio {
  margin: auto;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  text-align: center;
  padding: var(--wc-esp-6) var(--wc-esp-4);
}
.vacio h2 {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-xl);
}
.vacio p {
  margin: 0;
  font-size: var(--wc-texto-md);
  opacity: 0.8;
}
.vacio-icono {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: var(--wc-radio-lg);
  background: rgba(var(--acento-rgb), 0.16);
  color: var(--acento);
}
.sugerencias {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
.sugerencia {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-completo);
  border: 1px solid rgba(128, 128, 128, 0.4);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: pointer;
}
.sugerencia:hover,
.sugerencia:focus-visible {
  border-color: var(--acento);
  background: rgba(var(--acento-rgb), 0.12);
}
.sin-respuesta {
  align-self: flex-start;
}
.error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(208, 48, 80, 0.12);
  border: 1px solid rgba(208, 48, 80, 0.5);
  color: var(--texto-error);
  font-size: var(--wc-texto-sm);
}
.compositor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-lg);
  border: 1px solid rgba(128, 128, 128, 0.4);
  background: rgba(128, 128, 128, 0.06);
}
.compositor:focus-within,
.compositor.arrastrando {
  border-color: var(--acento);
}
.escribir {
  display: flex;
  align-items: flex-end;
  gap: var(--wc-esp-2);
}
.campo {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  min-height: 36px;
  max-height: 200px;
  padding: var(--wc-esp-2) var(--wc-esp-2);
  border: 0;
  outline: 0;
  resize: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-md);
  line-height: 1.5;
}
.oculto {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  opacity: 0;
}
.ayuda-escribir {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.contador {
  margin-left: auto;
}
@media (max-width: 900px) {
  .chat {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
  }
  .lateral {
    max-height: 220px;
  }
  .mensajes {
    min-height: 320px;
  }
}
</style>
