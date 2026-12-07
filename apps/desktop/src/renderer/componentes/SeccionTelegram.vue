<script setup lang="ts">
import { PaperPlaneOutline } from '@vicons/ionicons5';
import { NButton, NCard, NSkeleton } from 'naive-ui';
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { textos } from '../i18n';
import { useTelegram } from '../stores/telegram';
import EstadoPunto from './EstadoPunto.vue';
import TituloSeccion from './TituloSeccion.vue';

/**
 * Ajustes › Telegram (P9a): una tarjeta corta con el estado y un acceso a la pantalla Telegram,
 * donde viven la conexión, la conversación, el modelo y los eventos. El índice de Ajustes sigue
 * llevando aquí (`#ajustes-telegram`).
 */
const t = textos.ajustes.telegram;
const tp = textos.telegramPantalla;
const router = useRouter();
const telegram = useTelegram();

onMounted(() => {
  telegram.iniciar();
  void telegram.cargar().catch(() => undefined);
});

const estadoPunto = computed<'encendido' | 'apagado' | 'error'>(() => {
  const x = telegram.indicador;
  return x === 'conectado' ? 'encendido' : x === 'error' ? 'error' : 'apagado';
});
const textoEstado = computed(() => {
  switch (telegram.indicador) {
    case 'conectado':
      return t.estadoConectado;
    case 'error':
      return t.estadoError;
    case 'desconectado':
      return t.estadoDesconectado;
    default:
      return t.estadoSinConfigurar;
  }
});

function abrir(): void {
  void router.push({ name: 'telegram', params: { pestana: 'conexion' } });
}
</script>

<template>
  <NCard size="small" class="tarjeta" data-foco="telegram-ajustes">
    <template #header><TituloSeccion :icono="PaperPlaneOutline" :texto="t.titulo" /></template>
    <template #header-extra>
      <EstadoPunto v-if="telegram.estado" :estado="estadoPunto" :etiqueta="textoEstado" />
    </template>
    <NSkeleton v-if="!telegram.estado" text :repeat="2" />
    <template v-else>
      <p class="ayuda-tarjeta">{{ tp.tarjetaAjustes.texto }}</p>
      <NButton type="primary" data-testid="telegram-abrir" @click="abrir">
        {{ tp.tarjetaAjustes.abrir }}
      </NButton>
    </template>
  </NCard>
</template>
