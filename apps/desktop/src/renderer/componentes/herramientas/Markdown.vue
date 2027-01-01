<script setup lang="ts">
import { NButton, NInput } from 'naive-ui';
import { computed, ref } from 'vue';
import { api } from '../../api';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import { renderizarMarkdown } from '../../utilidades/herramientas';

const t = textos.herramientas.markdown;
const texto = ref(t.ejemplo);
const copiar = useCopiar();

/** Sanitizado: markdown-it con html:false (el HTML crudo sale escapado) y enlaces filtrados. */
const html = computed(() => renderizarMarkdown(texto.value));

/** Los enlaces nunca navegan la ventana: http(s) se abre en el navegador del sistema. */
function alPulsar(e: MouseEvent): void {
  const a = (e.target as HTMLElement | null)?.closest('a');
  if (!a) return;
  e.preventDefault();
  const href = a.getAttribute('href') ?? '';
  if (/^https?:\/\//i.test(href))
    void api()
      .sistema.abrirUrl(href)
      .catch(() => undefined);
}
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ t.seguro }}</p>
    <div class="herr-columnas">
      <div class="columna">
        <div class="cabecera-vista">
          <div class="herr-etiqueta">{{ t.entrada }}</div>
        </div>
        <NInput
          v-model:value="texto"
          type="textarea"
          class="herr-mono"
          :autosize="{ minRows: 18, maxRows: 30 }"
        />
      </div>
      <div class="columna">
        <div class="cabecera-vista">
          <div class="herr-etiqueta">{{ t.vista }}</div>
          <!-- El mismo HTML saneado que se ve: listo para pegar en una página o un correo. -->
          <NButton
            size="tiny"
            type="info"
            ghost
            :disabled="!html"
            :title="t.copiarHtml"
            @click="copiar(html)"
          >
            {{ t.copiarHtml }}
          </NButton>
        </div>
        <!-- eslint-disable-next-line vue/no-v-html -- salida de renderizarMarkdown (sanitizada) -->
        <article class="vista" @click="alPulsar" v-html="html"></article>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Las dos columnas con el mismo alto: la vista previa llega hasta donde llega el texto. */
.columna {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.cabecera-vista {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  /* Las dos columnas con la cabecera del mismo alto (el botón pequeño mide 22 px). */
  min-height: 22px;
  margin-bottom: var(--wc-esp-1);
}
.cabecera-vista .herr-etiqueta {
  margin-bottom: 0;
}
.vista {
  flex: 1 1 auto;
  box-sizing: border-box;
  padding: var(--wc-esp-1) 14px;
  border-radius: 8px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  min-height: 300px;
  max-height: 640px;
  overflow: auto;
  font-size: 14px;
  line-height: 1.55;
  word-break: break-word;
}
/* Listas de tareas (GFM): la casilla hace de viñeta (H-23). */
.vista :deep(li.tarea) {
  list-style: none;
  margin-left: calc(-1 * var(--wc-esp-4));
}
.vista :deep(.casilla-tarea) {
  margin: 0 var(--wc-esp-1) 0 0;
  vertical-align: middle;
}
.vista :deep(pre),
.vista :deep(code) {
  font-family: var(--fuente-mono);
  font-size: 12.5px;
  background: rgba(var(--wc-tinte-rgb), 0.12);
  border-radius: 4px;
}
.vista :deep(pre) {
  padding: var(--wc-esp-2) 10px;
  overflow: auto;
}
.vista :deep(pre code) {
  background: none;
}
.vista :deep(code) {
  padding: 1px var(--wc-esp-1);
}
.vista :deep(blockquote) {
  margin: 0;
  padding-left: var(--wc-esp-3);
  border-left: 3px solid rgba(var(--wc-tinte-rgb), 0.35);
  opacity: 0.85;
}
.vista :deep(a) {
  color: var(--texto-enlace);
}
.vista :deep(table) {
  border-collapse: collapse;
}
.vista :deep(th),
.vista :deep(td) {
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
  padding: var(--wc-esp-1) var(--wc-esp-2);
}
.vista :deep(img) {
  max-width: 100%;
}
</style>
