<script setup lang="ts">
import { COLORES_PANEL_TEMA } from '../utilidades/coloresPanel';
import {
  AttachOutline,
  Bulb,
  BulbOutline,
  ChatbubblesOutline,
  CloudOutline,
  DownloadOutline,
  ArrowUp,
  Stop,
  ShieldCheckmarkOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NTooltip, useDialog, useMessage } from 'naive-ui';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  ACEPTA_DOCUMENTOS_CHAT,
  MAX_BYTES_ARCHIVO_IMAGEN,
  MAX_DOCUMENTOS_CHAT,
  MAX_IMAGENES_CHAT,
  MAX_PIXELES_IMAGEN,
  MAX_TEXTO_CHAT,
} from '@pel/core';
import { idioma, textos } from '../i18n';
import { destinoIa } from '../rutas';
import { useLectura } from '../composables/useLectura';
import { useAvisoGuardado } from '../composables/useAvisoGuardado';
import { useDesplazamientoPegado } from '../composables/useDesplazamientoPegado';
import BotonIrAlFinal from './BotonIrAlFinal.vue';
import { useChat } from '../stores/chat';
import { useDictado } from '../stores/dictado';
import { useLobo } from '../stores/lobo';
import { useModoHablar } from '../composables/useModoHablar';
import ModoHablar, { type ConectorHablar } from './voz/ModoHablar.vue';
import { separarRazonamiento } from '../utilidades/chatMarkdown';
import { formatearTamano } from '../utilidades/bd';
import { pareceImagen } from '../utilidades/imagenesAdjuntas';
import { esDocumento } from '../utilidades/documentosAdjuntos';
import MiniaturasImagen from './MiniaturasImagen.vue';
import ChipsDocumento from './chat/ChipsDocumento.vue';
import DialogoDocumentosNube from './chat/DialogoDocumentosNube.vue';
import BotonDictado from './BotonDictado.vue';
import DialogoNubeChat from './chat/DialogoNubeChat.vue';
import DialogoSecretosChat from './chat/DialogoSecretosChat.vue';
import ListaConversaciones from './chat/ListaConversaciones.vue';
import AvisoChat from './chat/AvisoChat.vue';
import MensajeChat from './chat/MensajeChat.vue';
import { confirmar, descartar } from '../utilidades/propuestas';
import {
  conversacionConDocumentos,
  respuestaChatConDocumentos,
} from '../utilidades/lecturaNubeDocumentos';
import SelectorModeloIa from './SelectorModeloIa.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

const { avisarGuardado } = useAvisoGuardado();

/**
 * Pestaña «Chat» del módulo IA (G3c): conversar de cualquier tema con el modelo que se elija. No ve
 * el programa ni los proyectos: solo lo que se escriba, se pegue o se adjunte aquí. La guardia de
 * secretos, el aviso de la nube y la visión los exige el núcleo; esta pantalla pide las decisiones.
 */
const t = textos.chat;
const ta = textos.adjuntos;
const chat = useChat();
const router = useRouter();
const message = useMessage();
const dialog = useDialog();

const sugerencias = [t.sug1, t.sug2, t.sug3, t.sug4];

/** Colores del tema: variables CSS vivas (cambian con cada tema sin volver a montar nada). */
const colores = COLORES_PANEL_TEMA;

onMounted(async () => {
  chat.iniciar();
  await Promise.all([chat.cargarEstado(), chat.cargarLista()]);
  await nextTick();
  if (chat.borrador !== '') enfocar();
  bajarAlFinal(true);
});

// ---- Mensajes y desplazamiento ----

const zona = ref<HTMLElement | null>(null);
const entrada = ref<HTMLTextAreaElement | null>(null);
/** Si la persona subió a leer, no se la arrastra al final con cada trozo nuevo (P1: umbral común). */
const desplazamiento = useDesplazamientoPegado(zona);
function bajarAlFinal(forzar = false, nuevos = 0): void {
  void desplazamiento.seguir({ forzar, nuevos });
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
  () => [mensajes.value.length, chat.viva?.texto, chat.preguntaEnVuelo] as const,
  ([n, , pregunta], [antes, , preguntaAntes]) => {
    // Lo que la persona acaba de enviar baja siempre; lo demás, solo si ya estaba abajo.
    const propia = pregunta !== null && pregunta !== preguntaAntes;
    bajarAlFinal(propia, propia ? 0 : Math.max(0, n - antes));
  },
);
watch(
  () => chat.actual?.id,
  () => bajarAlFinal(true),
);

// G4: con «Leer respuestas automáticamente», al terminar una respuesta se lee (sin el razonamiento).
const dictado = useDictado();
const lectura = useLectura();
const modoHablar = useModoHablar();
watch(
  () => chat.enCurso,
  async (ahora, antes) => {
    // Con el modo «Hablar» en marcha la respuesta ya se va diciendo: no se lee dos veces.
    if (ahora || !antes || !dictado.lecturaAuto || modoHablar.estado.activo) return;
    await nextTick();
    const m = mensajes.value[mensajes.value.length - 1];
    if (!m || m.rol !== 'asistente' || m.incompleta) return;
    lectura.leer(`chat-${m.id}`, separarRazonamiento(m.texto).respuesta, {
      idioma: idioma.value,
      voz: dictado.vozLectura,
      etiquetaCodigo: textos.multimedia.bloqueCodigo,
      marcadores: textos.multimedia.marcadoresLectura,
      sinNube: respuestaChatConDocumentos(mensajes.value, m.id),
    });
  },
);

// ---- Enviar ----

const puedeEnviar = computed(
  () =>
    !chat.enCurso &&
    !chat.leyendoDocumentos &&
    (chat.borrador.trim() !== '' || chat.imagenes.length > 0 || chat.documentos.length > 0) &&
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

// ---- Q11: modo «Hablar» y la regla del Chat ----

const lobo = useLobo();
/** El Chat responde por voz con la misma regla, guardia y avisos que lo escrito. */
const conectorHablar: ConectorHablar = {
  responder: (texto, alTexto) => chat.responderVoz(texto, alTexto),
  detener: () => chat.detener(),
};
/** Avisos «fuera de las normas» de la conversación que se ve (en su sitio entre los mensajes). */
const avisosNormas = computed(() => {
  const id = chat.actual?.id ?? null;
  return chat.avisosNormas.filter((a) => a.conversacionId === id);
});
const avisosEn = (i: number) => avisosNormas.value.filter((a) => a.despuesDe === i);
const avisosAlFinal = computed(() =>
  avisosNormas.value.filter((a) => a.despuesDe >= mensajes.value.length),
);
/** «Abrir Zen-Pas»: el panel se abre con la pregunta escrita (sin enviarla). */
async function hacerPropuesta(id: string, i: number): Promise<void> {
  const p = chat.propuestas[id]?.[i];
  await confirmar(p);
  if (p?.accion.tipo === 'herramienta') void router.push({ name: 'herramientas' });
}
function abrirZenPas(pregunta: string): void {
  lobo.borrador = pregunta;
}
watch(
  () => chat.avisosNormas.length,
  () => bajarAlFinal(),
);

function usarSugerencia(texto: string): void {
  chat.borrador = texto;
  enfocar();
}

// ---- Imágenes y documentos (P3b) ----

const selectorArchivo = ref<HTMLInputElement | null>(null);
/** El mismo botón adjunta imágenes (si el modelo las admite) y documentos. */
const textoAdjuntar = computed(() => (chat.admiteImagenes ? ta.adjuntar : ta.adjuntarDocumentos));
const aceptaArchivos = computed(() =>
  chat.admiteImagenes
    ? `image/png,image/jpeg,image/webp,image/gif,${ACEPTA_DOCUMENTOS_CHAT}`
    : ACEPTA_DOCUMENTOS_CHAT,
);
/** Un archivo que se puede intentar adjuntar: un documento por su nombre o una imagen. */
const adjuntable = (f: File): boolean => esDocumento(f) || pareceImagen(f);
async function adjuntarArchivos(lista: FileList | File[] | null | undefined): Promise<void> {
  if (!lista) return;
  let avisoVision = false;
  const documentos: Promise<void>[] = [];
  for (const f of Array.from(lista)) {
    if (esDocumento(f)) {
      // Los documentos se leen de uno en uno en el proceso aislado; aquí no se espera a cada uno.
      documentos.push(
        chat.adjuntarDocumento(f).then((aviso) => {
          if (aviso) message.warning(aviso);
        }),
      );
      continue;
    }
    if (!pareceImagen(f)) {
      message.warning(ta.tipoNoAdmitido.replace('{nombre}', f.name));
      continue;
    }
    const motivo = await chat.adjuntar(f);
    if (motivo === 'sinVision') {
      if (!avisoVision) message.warning(t.sinVision);
      avisoVision = true;
      continue;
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
      if (motivo === 'maximo') break;
    }
  }
  await Promise.all(documentos);
}
function alElegirArchivo(e: Event): void {
  const el = e.target as HTMLInputElement;
  void adjuntarArchivos(el.files);
  el.value = '';
}
/** Archivos del portapapeles: `files` y, si viene vacío (algunas capturas), los `items`. */
function archivosPegados(d: DataTransfer | null | undefined): File[] {
  const archivos = Array.from(d?.files ?? []);
  if (archivos.length > 0) return archivos;
  return Array.from(d?.items ?? [])
    .filter((it) => it.kind === 'file')
    .map((it) => it.getAsFile())
    .filter((f): f is File => f !== null);
}
function alPegar(e: ClipboardEvent): void {
  const archivos = archivosPegados(e.clipboardData).filter(adjuntable);
  if (archivos.length === 0) return;
  e.preventDefault();
  void adjuntarArchivos(archivos);
}
const arrastrando = ref(false);
function alSoltar(e: DragEvent): void {
  arrastrando.value = false;
  const archivos = Array.from(e.dataTransfer?.files ?? []);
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
/** Al salir de la zona (no al pasar sobre un hijo suyo) se quita el aviso de soltar. */
function alSalirArrastre(e: DragEvent): void {
  const actual = e.currentTarget as HTMLElement | null;
  const hacia = e.relatedTarget as Node | null;
  if (actual && hacia && actual.contains(hacia)) return;
  arrastrando.value = false;
}

// ---- Conversaciones ----

function pedirBorrar(id: string): void {
  const titulo = chat.lista.find((c) => c.id === id)?.titulo || t.sinTitulo;
  dialog.warning({
    title: t.borrarTitulo,
    content: t.borrarTexto.replace('{titulo}', titulo),
    positiveText: t.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: () => chat.borrar(id),
  });
}
function pedirBorrarTodo(): void {
  dialog.warning({
    title: t.borrarTodoTitulo,
    content: t.borrarTodoTexto,
    positiveText: t.borrarTodo,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: () => chat.borrarTodo(),
  });
}
async function exportar(): Promise<void> {
  const id = chat.actual?.id;
  if (!id) return;
  const ruta = await chat.exportar(id);
  if (ruta) avisarGuardado(ruta, t.exportado);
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
        :buscar="chat.buscar"
        @abrir="(id) => chat.abrir(id)"
        @nueva="chat.nueva()"
        @renombrar="(id, titulo) => chat.renombrar(id, titulo)"
        @borrar="pedirBorrar"
        @borrar-todo="pedirBorrarTodo"
      />
    </aside>

    <section
      class="principal"
      data-zona-arrastre
      data-testid="chat-principal"
      @dragover="alArrastrar"
      @dragleave="alSalirArrastre"
      @drop="alSoltar"
    >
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
            @ir-a-gratis="router.push(destinoIa('nube'))"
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
            type="success"
            size="small"
            ghost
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

      <div class="zona-pegada">
        <div
          ref="zona"
          class="mensajes"
          role="log"
          aria-live="polite"
          data-testid="chat-mensajes"
          @scroll.passive="desplazamiento.alDesplazar"
          @wheel.passive="desplazamiento.alRueda"
        >
          <div
            v-if="mensajes.length === 0 && !chat.enCurso && avisosNormas.length === 0"
            class="vacio"
            data-testid="chat-vacio"
          >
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
            <template v-for="(m, i) in mensajes" :key="m.id">
              <AvisoChat
                v-for="a in avisosEn(i)"
                :key="a.id"
                :aviso="a"
                @abrir-zen-pas="abrirZenPas"
                @al-modelo="chat.avisoAlModelo($event.id)"
              />
              <MensajeChat
                :rol="m.rol"
                :texto="m.texto"
                :modelo="m.modelo"
                :proveedor="m.proveedor"
                :incompleta="m.incompleta"
                :cortada="m.cortada"
                :imagenes="m.imagenes"
                :documentos="m.documentos"
                :reintentable="m.id === ultimoAsistente && !chat.enCurso"
                :id-lectura="`chat-${m.id}`"
                :sin-nube-lectura="respuestaChatConDocumentos(mensajes, m.id)"
                :propuestas="chat.propuestas[m.id]"
                :pregunta="m.rol === 'asistente' ? mensajes[i - 1]?.texto : undefined"
                @hacer="hacerPropuesta(m.id, $event)"
                @descartar="descartar(chat.propuestas[m.id]?.[$event])"
                @reintentar="chat.reintentar()"
              />
            </template>
            <MensajeChat
              v-if="chat.preguntaEnVuelo !== null && vivaVisible"
              rol="usuario"
              :texto="chat.preguntaEnVuelo"
              :documentos="chat.documentosEnVuelo"
            />
            <MensajeChat
              v-if="chat.enCurso && vivaVisible"
              rol="asistente"
              :texto="chat.viva?.texto ?? ''"
              :modelo="chat.viva?.via?.modelo"
              :proveedor="chat.viva?.via?.nombre"
              :respaldo="chat.viva?.respaldo"
              :pregunta="chat.preguntaEnVuelo ?? undefined"
              generando
            />
            <AvisoChat
              v-for="a in avisosAlFinal"
              :key="a.id"
              :aviso="a"
              @abrir-zen-pas="abrirZenPas"
              @al-modelo="chat.avisoAlModelo($event.id)"
            />
            <div
              v-if="!chat.enCurso && chat.actual && !ultimoAsistente && mensajes.length > 0"
              class="sin-respuesta"
            >
              <NButton
                type="info"
                ghost
                size="small"
                data-testid="chat-reintentar-sin-respuesta"
                @click="chat.reintentar()"
              >
                {{ t.reintentar }}
              </NButton>
            </div>
          </template>
        </div>
        <BotonIrAlFinal
          :visible="desplazamiento.mostrarBoton.value"
          :nuevos="desplazamiento.nuevos.value"
          @ir="desplazamiento.irAlFinal"
        />
      </div>

      <div v-if="chat.error" class="error" role="alert" data-testid="chat-error">
        <span>{{ chat.error }}</span>
        <button type="button" class="enlace" @click="chat.error = null">{{ t.cerrar }}</button>
      </div>

      <footer class="compositor" :class="{ arrastrando }" data-testid="chat-compositor">
        <p v-if="arrastrando" class="soltar" aria-hidden="true">{{ ta.soltar }}</p>
        <div id="chat-zona-hablar" class="zona-hablar"></div>
        <div
          v-if="chat.imagenes.length > 0 || chat.documentos.length > 0"
          class="adjuntos"
          data-testid="chat-adjuntos-lista"
        >
          <MiniaturasImagen
            :imagenes="chat.imagenes"
            :etiqueta-quitar="t.quitarImagen"
            prefijo="chat"
            @quitar="chat.quitarImagen"
          />
          <ChipsDocumento
            :documentos="
              chat.documentos.map((d, i) => ({
                clave: d.clave,
                nombre: d.nombre,
                tipo: d.tipo,
                bytes: d.bytes,
                leyendo: d.doc === null,
                recorte: chat.recortesDocumentos[i],
              }))
            "
            quitable
            prefijo="chat-documentos"
            @quitar="chat.quitarDocumento"
          />
        </div>

        <div class="escribir">
          <div class="herramientas-escribir">
            <NTooltip placement="top-start">
              <template #trigger>
                <NButton
                  class="wc-boton-herramienta"
                  quaternary
                  circle
                  :disabled="chat.enCurso"
                  :aria-label="textoAdjuntar"
                  data-testid="chat-adjuntar"
                  @click="selectorArchivo?.click()"
                >
                  <template #icon><NIcon :component="AttachOutline" /></template>
                </NButton>
              </template>
              {{ textoAdjuntar }}
            </NTooltip>
            <input
              ref="selectorArchivo"
              type="file"
              class="oculto"
              :accept="aceptaArchivos"
              multiple
              tabindex="-1"
              data-testid="chat-archivo"
              @change="alElegirArchivo"
            />
            <NTooltip placement="top-start">
              <template #trigger>
                <NButton
                  quaternary
                  circle
                  class="pensar wc-boton-herramienta"
                  :class="{ activo: chat.pensar }"
                  :aria-label="textos.r19.ia.pensar"
                  :aria-pressed="chat.pensar"
                  data-testid="chat-pensar"
                  @click="chat.alternarPensar()"
                >
                  <template #icon><NIcon :component="chat.pensar ? Bulb : BulbOutline" /></template>
                </NButton>
              </template>
              {{ chat.pensar ? textos.r19.ia.pensarSi : textos.r19.ia.pensarNo }}
            </NTooltip>
            <BotonDictado origen="chat" :deshabilitado="chat.enCurso" @texto="alDictar" />
            <ModoHablar
              origen="chat"
              compacto
              destino="#chat-zona-hablar"
              :conector="conectorHablar"
              :sin-nube="() => conversacionConDocumentos(mensajes, chat.documentos.length)"
              :deshabilitado="chat.enCurso && !modoHablar.estado.activo"
            />
          </div>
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
          <span>{{ ta.ayuda.replace('{n}', String(MAX_DOCUMENTOS_CHAT)) }}</span>
          <span v-if="chat.borrador.length > MAX_TEXTO_CHAT * 0.9" class="contador">
            {{ chat.borrador.length }} / {{ MAX_TEXTO_CHAT }}
          </span>
        </p>
      </footer>
    </section>

    <DialogoSecretosChat :hallazgos="chat.secretos" @decidir="(d) => chat.resolverSecretos(d)" />
    <DialogoNubeChat :proveedores="chat.avisoNube" @decidir="(a) => chat.resolverNube(a)" />
    <DialogoDocumentosNube
      :pendiente="chat.documentosNube"
      @decidir="(a, r) => chat.resolverDocumentosNube(a, r)"
    />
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
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  background: rgba(var(--wc-tinte-rgb), 0.06);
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
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.4);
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
/* Envuelve la zona de mensajes para colocar «Ir al final» encima sin que sea parte del registro. */
.zona-pegada {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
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
  /* No se encoge: en ventanas bajas se recortaba el icono por arriba; ahora se desplaza. */
  flex: none;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  text-align: center;
  padding: var(--wc-esp-4);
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
  flex: none;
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
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.4);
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
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.4);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.compositor {
  position: relative;
}
.zona-hablar:empty {
  display: none;
}
.compositor:focus-within,
.compositor.arrastrando {
  border-color: var(--acento);
}
.compositor.arrastrando {
  background: rgba(var(--acento-rgb), 0.08);
}
/* Mientras se arrastra: un aviso claro de dónde soltar (no tapa lo escrito: va arriba). */
.soltar {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px dashed var(--acento);
  border-radius: var(--wc-radio-md);
  color: var(--acento);
  font-size: var(--wc-texto-sm);
  text-align: center;
  pointer-events: none;
}
.adjuntos {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  max-height: 160px;
  overflow-y: auto;
}
.escribir {
  display: flex;
  align-items: flex-end;
  gap: var(--wc-esp-2);
}
/* Adjuntar, dictar y hablar: un solo grupo, del mismo tamaño y a la misma altura. */
.pensar.activo {
  color: var(--texto-aviso);
  background: color-mix(in srgb, var(--texto-aviso) 14%, transparent);
}
.herramientas-escribir {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--wc-esp-1);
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
  /* Con la ayuda de los documentos ocupa dos líneas: juntas, sin un hueco grande en medio. */
  gap: var(--wc-esp-1) var(--wc-esp-3);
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
