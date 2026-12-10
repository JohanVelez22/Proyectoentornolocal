<script setup lang="ts">
import SubPestanas from '../componentes/SubPestanas.vue';
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import EnlaceManual from '../componentes/EnlaceManual.vue';
import PestanaConexion from '../componentes/telegram/PestanaConexion.vue';
import PestanaComandos from '../componentes/telegram/PestanaComandos.vue';
import PestanaConversacion from '../componentes/telegram/PestanaConversacion.vue';
import PestanaEventos from '../componentes/telegram/PestanaEventos.vue';
import PestanaModelo from '../componentes/telegram/PestanaModelo.vue';
import PestanaSeguridad from '../componentes/telegram/PestanaSeguridad.vue';
import { useFoco } from '../composables/useFoco';
import { textos } from '../i18n';
import { PESTANAS_TELEGRAM, type PestanaTelegram } from '../rutas';
import { useTelegram } from '../stores/telegram';

/**
 * Pantalla Telegram (P9a, P9b): Conexión, Conversación, Modelo, Eventos, «Comandos y permisos»
 * (lista cerrada de órdenes y qué acciones se permiten) y «Seguridad (PIN)». La pestaña vive en la ruta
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
  <div class="telegram" :class="{ ancho: pestana === 'eventos' }">
    <p class="wc-descripcion-vista">{{ tp.descripcion }} <EnlaceManual /></p>
    <SubPestanas
      :model-value="pestana"
      :opciones="PESTANAS_TELEGRAM.map((p) => ({ value: p, label: tp.pestanas[p] }))"
      :etiqueta="tp.etiquetaPestanas"
      @update:model-value="cambiarPestana"
    />

    <PestanaConexion v-if="pestana === 'conexion'" />
    <PestanaConversacion v-else-if="pestana === 'conversacion'" />
    <PestanaModelo v-else-if="pestana === 'modelo'" />
    <PestanaEventos v-else-if="pestana === 'eventos'" />
    <PestanaComandos v-else-if="pestana === 'comandos'" />
    <PestanaSeguridad v-else />
  </div>
</template>

<style scoped>
.telegram {
  display: flex;
  flex-direction: column;
  max-width: 1100px;
}
/* Q9: Eventos es una tabla: ocupa todo el ancho de la ventana. */
.telegram.ancho {
  max-width: none;
}
</style>
