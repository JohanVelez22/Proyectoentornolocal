<script setup lang="ts">
import { NButton, NSpin } from 'naive-ui';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { textos } from '../../i18n';

/**
 * Indicador de espera común (ronda del 11 dic, P2, §2.5). Las esperas de menos de 300 ms no
 * enseñan nada (sin parpadeo); después, un círculo de 20 px en el acento con el texto de lo que se
 * hace (nunca un círculo mudo). Si a los 15 s sigue esperando lo dice y, si quien lo usa escucha
 * `cancelar`, ofrece «Cancelar» en rojo sin relleno: una espera así nunca parece colgada.
 */
const props = withDefaults(
  defineProps<{ texto?: string; retardo?: number; tarde?: number; cancelable?: boolean }>(),
  { texto: undefined, retardo: 300, tarde: 15_000, cancelable: false },
);
const emit = defineEmits<{ cancelar: [] }>();

const visible = ref(props.retardo <= 0);
const tardando = ref(false);
const relojes: ReturnType<typeof setTimeout>[] = [];
onMounted(() => {
  if (!visible.value) relojes.push(setTimeout(() => (visible.value = true), props.retardo));
  relojes.push(setTimeout(() => (tardando.value = true), props.tarde));
});
onBeforeUnmount(() => relojes.forEach(clearTimeout));
</script>

<template>
  <div v-if="visible" class="cargando" role="status" aria-live="polite" data-cargando>
    <NSpin :size="20" />
    <span>{{ texto ?? textos.p2.carga.cargando }}</span>
    <template v-if="tardando">
      <span class="tarde" data-cargando-tarde>{{ textos.p2.carga.tarde }}</span>
      <NButton v-if="cancelable" size="small" type="error" ghost @click="emit('cancelar')">{{
        textos.acciones.cancelar
      }}</NButton>
    </template>
  </div>
</template>

<style scoped>
.cargando {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-ritmo-par);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-secundario);
}
.cargando :deep(.n-base-loading) {
  color: var(--acento);
}
.tarde {
  flex-basis: 100%;
}
</style>
