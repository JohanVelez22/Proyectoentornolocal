<script setup lang="ts">
import { NButton, NModal } from 'naive-ui';
import { ref, watch } from 'vue';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import PrepararIaLocal from './PrepararIaLocal.vue';

/**
 * Ventana de «Preparar la IA local» (P6). Se abre sola una vez en el primer arranque (lo decide
 * `Marco`, solo si no hay ningún modelo local) y a mano desde IA › Local. Es opcional: «Ahora no»
 * la cierra sin castigo y no vuelve a abrirse sola. Cerrarla nunca corta una descarga en curso: el
 * avance sigue en IA › Local.
 */
const t = textos.prepararIa;
const preferencias = usePreferencias();
const completo = ref(false);

function cerrar(): void {
  solicitudes.prepararIa = false;
}
// Abrirla (sola o a mano) ya cuenta como ofrecida: no se vuelve a abrir sola.
watch(
  () => solicitudes.prepararIa,
  (abierta) => {
    if (abierta && !preferencias.asistenteIaVisto) {
      void preferencias.marcarAsistenteIaVisto().catch(() => undefined);
    }
  },
  { immediate: true },
);
</script>

<template>
  <NModal
    :show="solicitudes.prepararIa"
    preset="card"
    :title="t.titulo"
    :bordered="false"
    :style="{ width: '820px', maxWidth: 'calc(100vw - 32px)' }"
    data-testid="dialogo-preparar-ia"
    @update:show="(v: boolean) => (v ? undefined : cerrar())"
  >
    <PrepararIaLocal v-if="solicitudes.prepararIa" @cerrar="cerrar" @completo="completo = $event" />
    <template #footer>
      <div class="pie">
        <span v-if="!completo" class="pie-nota">{{ t.ahoraNoDetalle }}</span>
        <NButton
          :type="completo ? 'primary' : 'default'"
          :class="{ 'wc-boton-herramienta': !completo }"
          :ghost="!completo"
          data-testid="preparar-ia-cerrar"
          @click="cerrar"
        >
          {{ completo ? t.terminar : t.ahoraNo }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--wc-ritmo-grupo);
}
.pie-nota {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-ayuda);
}
</style>
