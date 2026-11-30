<script setup lang="ts">
import { Checkmark, CopyOutline } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { onBeforeUnmount, ref } from 'vue';
import { api } from '../../api';
import { textos } from '../../i18n';

/**
 * Bloque de código de una respuesta del Chat: el texto va como texto (nunca como HTML) y un botón
 * copia exactamente el código, sin la etiqueta del lenguaje.
 */
const props = defineProps<{ codigo: string; lenguaje: string }>();
const t = textos.chat;

const copiado = ref(false);
let temporizador: ReturnType<typeof setTimeout> | null = null;

async function copiar(): Promise<void> {
  try {
    await api().sistema.copiar(props.codigo);
  } catch {
    return;
  }
  copiado.value = true;
  if (temporizador) clearTimeout(temporizador);
  temporizador = setTimeout(() => (copiado.value = false), 1600);
}
onBeforeUnmount(() => {
  if (temporizador) clearTimeout(temporizador);
});
</script>

<template>
  <div class="codigo" data-testid="bloque-codigo">
    <div class="codigo-cabeza">
      <span class="codigo-lenguaje">{{ lenguaje || t.codigo }}</span>
      <button
        type="button"
        class="codigo-copiar"
        data-testid="bloque-codigo-copiar"
        :aria-label="copiado ? t.copiado : t.copiarCodigo"
        @click="copiar"
      >
        <NIcon :component="copiado ? Checkmark : CopyOutline" />
        <span>{{ copiado ? t.copiado : t.copiar }}</span>
      </button>
    </div>
    <pre class="codigo-pre"><code>{{ codigo }}</code></pre>
  </div>
</template>

<style scoped>
.codigo {
  margin: var(--wc-esp-2) 0;
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(128, 128, 128, 0.3);
  background: rgba(128, 128, 128, 0.1);
  overflow: hidden;
}
.codigo-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-3);
  background: rgba(128, 128, 128, 0.14);
  font-size: var(--wc-texto-xs);
}
.codigo-lenguaje {
  font-family: var(--fuente-mono);
  opacity: 0.85;
}
.codigo-copiar {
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
  cursor: pointer;
}
.codigo-copiar:hover,
.codigo-copiar:focus-visible {
  background: rgba(128, 128, 128, 0.22);
}
.codigo-pre {
  margin: 0;
  padding: var(--wc-esp-3);
  overflow: auto;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  line-height: 1.5;
  tab-size: 2;
}
.codigo-pre code {
  font-family: inherit;
  white-space: pre;
}
</style>
