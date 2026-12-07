<script setup lang="ts">
import { NTab, NTabs } from 'naive-ui';
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import EnlaceManual from '../componentes/EnlaceManual.vue';
import PestanaConexion from '../componentes/telegram/PestanaConexion.vue';
import PestanaConversacion from '../componentes/telegram/PestanaConversacion.vue';
import PestanaEventos from '../componentes/telegram/PestanaEventos.vue';
import PestanaModelo from '../componentes/telegram/PestanaModelo.vue';
import { useFoco } from '../composables/useFoco';
import { textos } from '../i18n';
import { PESTANAS_TELEGRAM, type PestanaTelegram } from '../rutas';
import { useTelegram } from '../stores/telegram';

/**
 * Pantalla Telegram (P9a): Conexión, Conversación, Modelo y Eventos, con «Comandos y permisos» y
 * «Seguridad (PIN)» ya visibles pero desactivadas («Próximamente»). La pestaña vive en la ruta
 * (`/telegram/:pestana?`); el indicador junto a la campana llega aquí con `?foco=telegram` y
 * `useFoco` resalta la tarjeta de conexión.
 */
const tp = textos.telegramPantalla;
const route = useRoute();
const router = useRouter();
const telegram = useTelegram();
useFoco();

const pestana = computed<PestanaTelegram>(() => {
  const p = route.params['pestana'];
  return PESTANAS_TELEGRAM.find((x) => x === p) ?? 'conexion';
});
function cambiarPestana(p: string): void {
  void router.push({ name: 'telegram', params: { pestana: p }, query: route.query });
}

onMounted(() => {
  telegram.iniciar();
  void telegram.cargar().catch(() => undefined);
});
</script>

<template>
  <div class="telegram">
    <p class="wc-descripcion-vista">{{ tp.descripcion }} <EnlaceManual /></p>
    <NTabs
      :value="pestana"
      type="line"
      size="small"
      class="pestanas"
      :aria-label="tp.etiquetaPestanas"
      @update:value="cambiarPestana"
    >
      <NTab v-for="p in PESTANAS_TELEGRAM" :key="p" :name="p">{{ tp.pestanas[p] }}</NTab>
      <NTab name="comandos" disabled data-testid="telegram-proximo-comandos">
        {{ tp.proximos.comandos }}
        <span class="proximamente">{{ tp.proximamente }}</span>
      </NTab>
      <NTab name="seguridad" disabled data-testid="telegram-proximo-seguridad">
        {{ tp.proximos.seguridad }}
        <span class="proximamente">{{ tp.proximamente }}</span>
      </NTab>
    </NTabs>

    <PestanaConexion v-if="pestana === 'conexion'" />
    <PestanaConversacion v-else-if="pestana === 'conversacion'" />
    <PestanaModelo v-else-if="pestana === 'modelo'" />
    <PestanaEventos v-else />
  </div>
</template>

<style scoped>
.telegram {
  display: flex;
  flex-direction: column;
  max-width: 1100px;
}
.pestanas {
  margin-bottom: var(--wc-esp-4);
}
/* Las pestañas pasan a otra fila cuando no caben (como en IA). */
.pestanas :deep(.n-tabs-wrapper) {
  flex-wrap: wrap;
  column-gap: var(--wc-esp-8);
}
.pestanas :deep(.n-tabs-tab-pad),
.pestanas :deep(.n-tabs-scroll-padding) {
  display: none;
}
.pestanas :deep(.n-tabs-nav-scroll-content) {
  min-width: 0;
  width: 100%;
}
.pestanas :deep(.n-tabs-bar) {
  display: none;
}
.pestanas :deep(.n-tabs-tab--active) {
  box-shadow: inset 0 -2px 0 var(--acento);
}
.proximamente {
  margin-inline-start: var(--wc-esp-2);
  padding: 1px var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
  font-size: var(--wc-texto-xs);
}
</style>
