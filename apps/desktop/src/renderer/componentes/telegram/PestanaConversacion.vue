<script setup lang="ts">
import {
  ArrowDownCircleOutline,
  ArrowUpCircleOutline,
  ChatbubblesOutline,
  InformationCircleOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NSwitch, useNotification } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { EntradaRegistroTelegram } from '@pel/core';
import { api } from '../../api';
import { mensajeDeError } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { useTelegram } from '../../stores/telegram';
import TituloSeccion from '../TituloSeccion.vue';

/**
 * Telegram › Conversación (P9a): el registro local de lo recibido y enviado. «Recibido» y «Enviado»
 * se distinguen por icono Y color (tokens del tema con contraste AA), nunca solo por color. «Ver
 * como chat» lo pinta como burbujas: recibido a la izquierda, enviado a la derecha, con la hora.
 * Todo es texto plano interpolado: lo escrito en Telegram es un dato, no marcado.
 */
const tp = textos.telegramPantalla;
const t = tp.conversacion;
const ts = textos.ajustes.telegram;
const notification = useNotification();
const telegram = useTelegram();

const registro = ref<EntradaRegistroTelegram[]>([]);
const comoChat = ref(false);
const ocupado = ref(false);

/** El registro viene del más nuevo al más viejo; el chat se lee de arriba abajo. */
const MAX_MOSTRADAS = 100;
const lista = computed(() => registro.value.slice(0, MAX_MOSTRADAS));
const cronologica = computed(() => [...lista.value].reverse());

const ignorados = computed(() => telegram.estado?.ignorados ?? 0);

async function cargar(): Promise<void> {
  try {
    registro.value = await api().telegram.registro();
  } catch {
    registro.value = [];
  }
}

let refresco: ReturnType<typeof setInterval> | null = null;
onMounted(() => {
  telegram.iniciar();
  void telegram.cargar().catch(() => undefined);
  void cargar();
  // El registro cambia con cada mensaje: se lee de nuevo con calma mientras la pantalla está a la vista.
  refresco = setInterval(() => {
    if (!document.hidden) {
      void cargar();
      void telegram.cargar().catch(() => undefined);
    }
  }, 5000);
});
onBeforeUnmount(() => {
  if (refresco) clearInterval(refresco);
});

async function borrar(): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  try {
    await api().telegram.borrarRegistro();
    registro.value = [];
  } catch (x) {
    notification.error({ title: ts.errorGuardar, content: mensajeDeError(x), duration: 7000 });
  } finally {
    ocupado.value = false;
  }
}

const sentido = (s: EntradaRegistroTelegram['sentido']): string =>
  s === 'recibido' ? ts.sentidoRecibido : s === 'enviado' ? ts.sentidoEnviado : ts.sentidoSistema;
const fecha = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' });
const hora = (iso: string): string =>
  new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
const etiquetaBurbuja = (r: EntradaRegistroTelegram): string =>
  (r.sentido === 'enviado' ? t.mensajeEnviado : t.mensajeRecibido).replace('{hora}', hora(r.fecha));
</script>

<template>
  <section class="wc-tarjeta-tema tarjeta" data-foco="telegram-conversacion">
    <header class="cabeza">
      <h2 class="titulo"><TituloSeccion :icono="ChatbubblesOutline" :texto="t.titulo" /></h2>
      <label class="interruptor">
        <span>{{ t.verComoChat }}</span>
        <NSwitch v-model:value="comoChat" :aria-label="t.verComoChat" />
      </label>
    </header>
    <p class="ayuda">{{ t.ayuda }}</p>
    <p class="ayuda" data-testid="telegram-ignorados">
      {{ ts.ignorados.replace('{n}', String(ignorados)) }}
    </p>
    <p v-if="registro.length === 0" class="ayuda">{{ ts.registroVacio }}</p>

    <!-- Lista con colores e iconos por sentido. -->
    <ul v-else-if="!comoChat" class="registro" tabindex="0" data-testid="telegram-lista">
      <li v-for="(r, i) in lista" :key="i" :data-sentido="r.sentido">
        <time :datetime="r.fecha">{{ fecha(r.fecha) }}</time>
        <strong class="sentido">
          <NIcon :size="16" aria-hidden="true">
            <ArrowDownCircleOutline v-if="r.sentido === 'recibido'" />
            <ArrowUpCircleOutline v-else-if="r.sentido === 'enviado'" />
            <InformationCircleOutline v-else />
          </NIcon>
          {{ sentido(r.sentido) }}
        </strong>
        <span class="texto">{{ r.texto }}</span>
      </li>
    </ul>

    <!-- Burbujas como en Telegram: recibido a la izquierda, enviado a la derecha. -->
    <ol v-else class="chat" tabindex="0" data-testid="telegram-chat">
      <li
        v-for="(r, i) in cronologica"
        :key="i"
        :class="['burbuja', r.sentido]"
        :data-sentido="r.sentido"
        :aria-label="etiquetaBurbuja(r)"
      >
        <span v-if="r.sentido === 'sistema'" class="aviso-sistema">
          <NIcon :size="14" aria-hidden="true"><InformationCircleOutline /></NIcon>
          {{ r.texto || t.sistema }}
        </span>
        <template v-else>
          <span class="cuerpo" dir="auto">{{ r.texto }}</span>
          <time class="hora" :datetime="r.fecha">{{ hora(r.fecha) }}</time>
        </template>
      </li>
    </ol>

    <div v-if="registro.length > 0" class="acciones">
      <NButton size="small" secondary :disabled="ocupado" @click="borrar">
        {{ ts.registroBorrar }}
      </NButton>
    </div>
  </section>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
  flex-wrap: wrap;
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.interruptor {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.ayuda {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.acciones {
  display: flex;
  gap: var(--wc-esp-2);
}
/* Colores por sentido: tokens de texto del tema (AA sobre la superficie de la tarjeta). */
[data-sentido='recibido'] {
  --tono: var(--texto-enlace);
}
[data-sentido='enviado'] {
  --tono: var(--texto-ok);
}
[data-sentido='sistema'] {
  --tono: var(--wc-texto-secundario);
}
.registro {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 420px;
  overflow: auto;
  font-size: var(--wc-texto-sm);
}
.registro li {
  display: grid;
  grid-template-columns: 170px 110px 1fr;
  gap: var(--wc-esp-3);
  align-items: baseline;
  padding: var(--wc-esp-2) var(--wc-esp-2);
  border-left: 3px solid var(--tono);
  border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
}
.registro time {
  color: var(--wc-texto-secundario);
  font-variant-numeric: tabular-nums;
}
.sentido {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--tono);
}
.texto {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
@media (max-width: 760px) {
  .registro li {
    grid-template-columns: 1fr;
    gap: var(--wc-esp-1);
  }
}
.chat {
  list-style: none;
  margin: 0;
  padding: var(--wc-esp-2);
  max-height: 460px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.burbuja {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: min(78%, 520px);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid color-mix(in srgb, var(--tono) 55%, transparent);
  background: color-mix(in srgb, var(--tono) 12%, var(--wc-superficie-tarjeta));
  color: var(--wc-texto-principal);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.burbuja.recibido {
  align-self: flex-start;
  border-bottom-left-radius: var(--wc-radio-sm);
}
.burbuja.enviado {
  align-self: flex-end;
  border-bottom-right-radius: var(--wc-radio-sm);
}
.burbuja.sistema {
  align-self: center;
  max-width: 100%;
  background: transparent;
  border-style: dashed;
}
.cuerpo {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.hora {
  align-self: flex-end;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
  font-variant-numeric: tabular-nums;
}
.aviso-sistema {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
</style>
