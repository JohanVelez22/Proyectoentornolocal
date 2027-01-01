<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed } from 'vue';
import { api } from '../../api';
import { useCopiar } from '../../composables/useHerramienta';
import { idioma, textos } from '../../i18n';
import VideoGuia from '../VideoGuia.vue';
import GuiaTunelesManuales from './GuiaTunelesManuales.vue';
import BotonExportarGuia from './BotonExportarGuia.vue';
import PlantillasTuneles from './PlantillasTuneles.vue';
import { guiaTuneles, partesGuia } from '../../utilidades/guias';
import { markdownTuneles } from '../../utilidades/guiasExportar';
import { renderizarMarkdown } from '../../utilidades/herramientas';

/**
 * Guía de túneles (D42). El Markdown viene empaquetado con la app y se pinta con el mismo
 * renderizador sanitizado de la vista previa de Markdown (sin HTML crudo, sin imágenes, enlaces
 * filtrados). Los bloques de código son texto plano con botón de copiar.
 */
const t = textos.guias.tuneles;
const copiar = useCopiar();

const partes = computed(() =>
  partesGuia(guiaTuneles(idioma.value)).map((p) =>
    p.tipo === 'texto' ? { ...p, html: renderizarMarkdown(p.texto) } : { ...p, html: '' },
  ),
);

/** El documento lleva la guía y las órdenes de «Túneles a mano» con sus datos de ejemplo. */
const componerExportacion = (): string =>
  markdownTuneles(idioma.value, textos.guias.tunelesManuales);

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
  <div class="guia" @click="alPulsar">
    <BotonExportarGuia guia="tuneles" :componer="componerExportacion" />
    <template v-for="(p, i) in partes" :key="`${idioma}-${i}`">
      <!-- eslint-disable-next-line vue/no-v-html -- salida de renderizarMarkdown (sanitizada) -->
      <div v-if="p.tipo === 'texto'" class="md wc-articulo" v-html="p.html"></div>
      <VideoGuia v-else-if="p.tipo === 'video'" :nombre="p.texto" />
      <div v-else class="bloque">
        <pre><code>{{ p.texto }}</code></pre>
        <NButton
          size="tiny"
          quaternary
          class="copiar wc-boton-herramienta"
          :aria-label="t.copiar"
          :title="t.copiar"
          @click.stop="copiar(p.texto)"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
        </NButton>
      </div>
    </template>
    <PlantillasTuneles />
    <GuiaTunelesManuales />
  </div>
</template>

<style scoped>
.guia {
  font-size: var(--wc-tipo-cuerpo);
  line-height: 1.55;
  word-break: break-word;
}
.md :deep(hr) {
  border: 0;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
}
.bloque {
  position: relative;
  margin: var(--wc-esp-2) 0;
}
.bloque pre {
  margin: 0;
  padding: 10px 44px 10px var(--wc-esp-3);
  overflow: auto;
  border: 1px solid var(--wc-codigo-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-codigo-fondo);
  font-family: var(--fuente-mono);
  font-size: var(--wc-tipo-codigo);
  line-height: 1.55;
}
.bloque code {
  font-family: inherit;
  white-space: pre;
}
.copiar {
  position: absolute;
  top: 6px;
  right: 6px;
}
</style>
