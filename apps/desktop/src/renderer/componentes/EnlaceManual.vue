<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { NModal } from 'naive-ui';
import { textos } from '../i18n';
import { capituloDe, destinoAyuda } from '../utilidades/ayudaContextual';

/**
 * «Más en el manual →» (G1): enlace al capítulo del manual de la pantalla en la que está. Va al
 * final de la línea de descripción de cada pantalla. Sin capítulo para la pantalla, no se pinta.
 * Con `capitulo` se fuerza otro (p. ej. el de una pestaña que no tiene ruta propia).
 *
 * Con `enModal` no navega: abre el capítulo en una ventana encima de la actual. Así se usa dentro de
 * los diálogos de Proyectos (crear, clonar, receta, .env) sin cerrar el formulario a medio llenar.
 */
const props = defineProps<{ capitulo?: string; enModal?: boolean }>();
const route = useRoute();
const nombre = computed(() => String(route.name ?? ''));
const idCapitulo = computed(() => props.capitulo ?? capituloDe(nombre.value));
const hay = computed(() => idCapitulo.value !== null);
const destino = computed(() =>
  props.capitulo !== undefined
    ? { name: 'ayuda', params: { capitulo: props.capitulo } }
    : destinoAyuda(nombre.value),
);

const abierto = ref(false);
const titulo = ref('');
// El manual es contenido propio renderizado con markdown-it (html:false), no texto de nadie.
const html = ref('');

/**
 * El manual se carga en diferido al abrir: `utilidades/manual` trae todo el texto de los capítulos,
 * y `EnlaceManual` está en muchas pantallas; importarlo de forma estática lo metería en el paquete
 * inicial. Así solo se carga cuando usted abre la ayuda del diálogo.
 */
async function abrir(): Promise<void> {
  abierto.value = true;
  const id = idCapitulo.value;
  if (!id) return;
  const m = await import('../utilidades/manual');
  titulo.value = m.capituloPorId(id)?.titulo ?? '';
  html.value = m.htmlDeCapitulo(id);
}
</script>

<template>
  <button
    v-if="hay && enModal"
    type="button"
    class="enlace-manual enlace-boton"
    data-testid="enlace-manual-modal"
    @click="abrir"
  >
    {{ textos.ayuda.masEnManual }}
  </button>
  <RouterLink v-else-if="hay" :to="destino" class="enlace-manual">{{
    textos.ayuda.masEnManual
  }}</RouterLink>

  <NModal
    v-if="enModal"
    v-model:show="abierto"
    preset="card"
    :title="titulo"
    class="visor-manual"
    style="max-width: 680px"
    :bordered="false"
    data-testid="visor-manual"
  >
    <!-- eslint-disable vue/no-v-html -- manual propio, markdown-it con html:false -->
    <div class="manual-html" v-html="html" />
    <!-- eslint-enable vue/no-v-html -->
  </NModal>
</template>

<style scoped>
/*
 * Sin margen propio: el espacio que lo separa de la frase va en el texto. Así, si cae en la
 * segunda línea, empieza en el mismo borde que el párrafo (F05).
 */
.enlace-manual {
  color: var(--texto-enlace);
  white-space: nowrap;
}
.enlace-manual:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
  border-radius: 2px;
}
/* El modo overlay usa un botón; se ve igual que el enlace. */
.enlace-boton {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
}
.manual-html {
  max-height: min(60vh, 520px);
  overflow: auto;
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
</style>
