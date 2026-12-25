<script setup lang="ts">
import { NButton, NIcon, NSpin, useMessage } from 'naive-ui';
import { CopyOutline, LanguageOutline } from '@vicons/ionicons5';
import { api } from '../../api';
import { textos } from '../../i18n';
import { useTraducir } from '../../composables/useTraducir';

/**
 * «Traducir y explicar» reutilizable: un botón que traduce el texto que recibe al idioma de la app
 * (y, si es un error, explica cómo arreglarlo) y una tarjeta con el resultado. Lo usan el editor, los
 * registros, los errores de la depuración y los terminales. No guarda nada; el modelo es el del Chat.
 */
const props = withDefaults(
  defineProps<{ texto: string; size?: 'tiny' | 'small' | 'medium'; ghost?: boolean }>(),
  { size: 'tiny', ghost: true },
);

const t = textos.p8.traducir;
const mensaje = useMessage();
const { resultado, cargando, error, traducir, cancelar, limpiar } = useTraducir();

function pedir(): void {
  if (cargando.value) {
    cancelar();
    return;
  }
  void traducir(props.texto);
}

async function copiar(): Promise<void> {
  if (!resultado.value) return;
  await api().sistema.copiar(resultado.value);
  mensaje.success(textos.acciones.copiado);
}

function cerrar(): void {
  cancelar();
  limpiar();
}
</script>

<template>
  <div class="traducir-explicar" data-testid="traducir-explicar">
    <NButton
      :size="props.size"
      type="info"
      :ghost="props.ghost"
      :loading="cargando"
      data-testid="traducir-accion"
      :title="t.ayuda"
      :aria-label="t.accion"
      @click="pedir"
    >
      <template #icon>
        <NIcon :component="LanguageOutline" />
      </template>
      {{ cargando ? t.traduciendo : t.accion }}
    </NButton>

    <div
      v-if="resultado || error || cargando"
      class="caja"
      data-testid="traducir-resultado"
      role="status"
      aria-live="polite"
    >
      <div class="cabeza">
        <strong>{{ t.titulo }}</strong>
        <NButton size="tiny" quaternary data-testid="traducir-cerrar" @click="cerrar">
          {{ textos.acciones.cerrar }}
        </NButton>
      </div>
      <p v-if="cargando" class="estado">
        <NSpin :size="14" />
        {{ t.traduciendo }}
      </p>
      <template v-else-if="resultado">
        <p class="texto" data-testid="traducir-texto">{{ resultado }}</p>
        <NButton
          class="copiar"
          size="tiny"
          type="info"
          ghost
          data-testid="traducir-copiar"
          @click="copiar"
        >
          <template #icon>
            <NIcon :component="CopyOutline" />
          </template>
          {{ textos.acciones.copiar }}
        </NButton>
      </template>
      <p v-else-if="error" class="error" data-testid="traducir-error">{{ error }}</p>
    </div>
  </div>
</template>

<style scoped>
.traducir-explicar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  align-items: flex-start;
}
.caja {
  box-sizing: border-box;
  width: 100%;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  padding: var(--wc-esp-3);
  background: var(--wc-superficie-hundida);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.estado {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  color: var(--wc-texto-secundario);
}
.texto {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.copiar {
  align-self: flex-start;
}
.error {
  margin: 0;
  color: var(--wc-etiqueta-error);
}
</style>
