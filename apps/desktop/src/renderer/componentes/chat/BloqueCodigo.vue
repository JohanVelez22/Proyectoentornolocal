<script setup lang="ts">
import { Checkmark, CopyOutline, DownloadOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { onBeforeUnmount, ref } from 'vue';
import { api } from '../../api';
import { useAvisoGuardado } from '../../composables/useAvisoGuardado';
import { textos } from '../../i18n';

const { avisarGuardado } = useAvisoGuardado();

/**
 * Bloque de código de una respuesta del Chat: el texto va como texto (nunca como HTML). «Copiar»
 * copia exactamente el código, sin la etiqueta del lenguaje, y «Guardar como archivo» (Q11) abre el
 * «Guardar como» del sistema con un nombre según el lenguaje (`codigo.ts`); la ruta la elige la
 * persona en ese cuadro, nunca la ventana.
 */
const props = defineProps<{
  codigo: string;
  lenguaje: string;
  /** El nombre que el modelo le dio («index.html»), ya limpio. */
  archivo?: string | undefined;
}>();
const t = textos.chat;
const t11 = textos.q11.chat;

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

const guardado = ref(false);
const guardando = ref(false);
let temporizadorGuardado: ReturnType<typeof setTimeout> | null = null;
async function guardar(): Promise<void> {
  if (guardando.value) return;
  guardando.value = true;
  try {
    const r = await api().chat.guardarCodigo(props.codigo, props.lenguaje, props.archivo);
    if (!r.guardado) return;
    avisarGuardado(r.ruta, t11.archivoGuardado);
  } catch {
    return;
  } finally {
    guardando.value = false;
  }
  guardado.value = true;
  if (temporizadorGuardado) clearTimeout(temporizadorGuardado);
  temporizadorGuardado = setTimeout(() => (guardado.value = false), 2400);
}
onBeforeUnmount(() => {
  if (temporizador) clearTimeout(temporizador);
  if (temporizadorGuardado) clearTimeout(temporizadorGuardado);
});
</script>

<template>
  <div class="codigo" data-testid="bloque-codigo">
    <div class="codigo-cabeza">
      <span class="codigo-lenguaje">{{ archivo || lenguaje || t.codigo }}</span>
      <div class="codigo-acciones">
        <NButton
          size="tiny"
          type="info"
          ghost
          data-testid="bloque-codigo-copiar"
          :aria-label="copiado ? t.copiado : t.copiarCodigo"
          @click="copiar"
        >
          <template #icon><NIcon :component="copiado ? Checkmark : CopyOutline" /></template>
          {{ copiado ? t.copiado : t.copiar }}
        </NButton>
        <NButton
          size="tiny"
          type="success"
          ghost
          :loading="guardando"
          data-testid="bloque-codigo-guardar"
          :aria-label="guardado ? t11.archivoGuardado : t11.guardarArchivoAyuda"
          :title="t11.guardarArchivoAyuda"
          @click="guardar"
        >
          <template #icon><NIcon :component="guardado ? Checkmark : DownloadOutline" /></template>
          {{ guardado ? t11.archivoGuardado : t11.guardarArchivo }}
        </NButton>
      </div>
      <span class="oculto-visual" role="status">{{ guardado ? t11.archivoGuardado : '' }}</span>
    </div>
    <pre class="codigo-pre"><code>{{ codigo }}</code></pre>
  </div>
</template>

<style scoped>
.codigo {
  margin: var(--wc-esp-2) 0;
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
  background: rgba(var(--wc-tinte-rgb), 0.1);
  overflow: hidden;
}
.codigo-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-3);
  background: rgba(var(--wc-tinte-rgb), 0.14);
  font-size: var(--wc-texto-xs);
}
.codigo-lenguaje {
  min-width: 0;
  overflow-wrap: anywhere;
  font-family: var(--fuente-mono);
  opacity: 0.85;
}
.codigo-acciones {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.oculto-visual {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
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
