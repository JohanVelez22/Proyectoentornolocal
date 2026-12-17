<script setup lang="ts">
import { LogoWhatsapp, PaperPlaneOutline, PhonePortraitOutline } from '@vicons/ionicons5';
import type { EstadoWhatsApp } from '@pel/core';
import { NButton, NCard, NIcon, NSkeleton } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api';
import { textos } from '../i18n';
import { useTelegram } from '../stores/telegram';
import EstadoPunto from './EstadoPunto.vue';
import TituloSeccion from './TituloSeccion.vue';

/**
 * Ajustes › Control remoto: los dos canales (Telegram y WhatsApp) con su estado y el acceso a su
 * pantalla, donde se configuran. El índice de Ajustes sigue llevando aquí (`#ajustes-telegram`).
 */
const t = textos.ajustes.telegram;
const t18 = textos.r18.remoto;
const router = useRouter();
const telegram = useTelegram();
const whatsapp = ref<EstadoWhatsApp | null>(null);

onMounted(async () => {
  telegram.iniciar();
  void telegram.cargar().catch(() => undefined);
  whatsapp.value = await api()
    .whatsapp.estado()
    .catch(() => null);
});

const estadoTelegram = computed(() => {
  switch (telegram.indicador) {
    case 'conectado':
      return { punto: 'encendido', texto: t.estadoConectado } as const;
    case 'error':
      return { punto: 'error', texto: t.estadoError } as const;
    case 'desconectado':
      return { punto: 'apagado', texto: t.estadoDesconectado } as const;
    default:
      return { punto: 'apagado', texto: t.estadoSinConfigurar } as const;
  }
});
const estadoWhatsapp = computed(() => {
  const e = whatsapp.value;
  if (e?.config.activo) return { punto: 'encendido', texto: t18.waActivo } as const;
  if (e?.token.configurada) return { punto: 'apagado', texto: t18.waApagado } as const;
  return { punto: 'apagado', texto: t18.waSinConfigurar } as const;
});

const abrir = (pestana: string): void => {
  void router.push({ name: 'telegram', params: { pestana } });
};
</script>

<template>
  <NCard size="small" class="tarjeta" data-foco="telegram-ajustes">
    <template #header
      ><TituloSeccion :icono="PhonePortraitOutline" :texto="textos.nav.telegram"
    /></template>
    <p class="ayuda-tarjeta">{{ t18.texto }}</p>
    <NSkeleton v-if="!telegram.estado" text :repeat="2" />
    <ul v-else class="canales">
      <li class="canal" data-canal-ajustes="telegram">
        <NIcon :size="20" class="logo" aria-hidden="true"><PaperPlaneOutline /></NIcon>
        <span class="info">
          <strong>Telegram</strong><small>{{ t18.telegram }}</small>
        </span>
        <EstadoPunto :estado="estadoTelegram.punto" :etiqueta="estadoTelegram.texto" />
        <NButton type="primary" ghost data-testid="telegram-abrir" @click="abrir('conexion')">
          {{ textos.telegramPantalla.tarjetaAjustes.abrir }}
        </NButton>
      </li>
      <li class="canal" data-canal-ajustes="whatsapp">
        <NIcon :size="20" class="logo" aria-hidden="true"><LogoWhatsapp /></NIcon>
        <span class="info">
          <strong>WhatsApp</strong><small>{{ t18.whatsapp }}</small>
        </span>
        <EstadoPunto :estado="estadoWhatsapp.punto" :etiqueta="estadoWhatsapp.texto" />
        <NButton type="primary" ghost data-testid="whatsapp-abrir" @click="abrir('whatsapp')">
          {{ t18.abrirWhatsapp }}
        </NButton>
      </li>
    </ul>
  </NCard>
</template>

<style scoped>
.canales {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}
/* Nombre, estado y botón en columnas fijas: los dos canales quedan alineados entre sí. */
.canal {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto minmax(150px, auto);
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  padding: var(--wc-esp-3) 0;
}
.canal + .canal {
  border-top: 1px solid var(--wc-borde-suave);
}
.canal:last-child {
  padding-bottom: 0;
}
.logo {
  color: var(--texto-enlace);
}
.info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.info small {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
</style>
