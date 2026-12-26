<script setup lang="ts">
/**
 * Lo que el Chat contesta sin modelo, en su sitio entre los mensajes: una pregunta fuera de sus
 * normas, una reservada (cómo está hecho el programa), algo que pide a las herramientas
 * («recuérdame…») o lo que ya tiene apuntado. Nada de esto sale del equipo ni se guarda.
 */
import { NButton } from 'naive-ui';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { textos } from '../../i18n';
import { useLoQueHay } from '../../composables/useLoQueHay';
import type { AvisoNormasChat } from '../../stores/chat';
import { confirmar, descartar } from '../../utilidades/propuestas';
import GeneradorImagenChat from './GeneradorImagenChat.vue';
import ListaZenPas from '../ListaZenPas.vue';
import TarjetaAccionZenPas from '../TarjetaAccionZenPas.vue';

const props = defineProps<{ aviso: AvisoNormasChat }>();
const emit = defineEmits<{ abrirZenPas: [string]; alModelo: [AvisoNormasChat] }>();
const t11 = textos.q11.chat;
const t = textos.r19.bot;
const router = useRouter();
const { parecida } = useLoQueHay();

const propuesta = computed(() => props.aviso.propuesta);
const texto = computed(() => {
  switch (props.aviso.motivo) {
    case 'reservado':
      return t.reservado;
    case 'consulta':
      return t.esto;
    case 'accion':
      return propuesta.value?.estado === 'pendiente' && parecida(propuesta.value.accion)
        ? t.yaTieneAntes
        : textos.r17.zenpas.listo;
    case 'imagen':
      return '';
    default:
      return t11.fueraDeNormas;
  }
});
async function hacer(): Promise<void> {
  const p = propuesta.value;
  await confirmar(p);
  if (p?.accion.tipo === 'herramienta') void router.push({ name: 'herramientas' });
}
</script>

<template>
  <div class="aviso-normas" role="note" data-testid="chat-aviso-normas" :data-motivo="aviso.motivo">
    <p class="aviso-pregunta">{{ aviso.pregunta }}</p>
    <p v-if="texto">{{ texto }}</p>
    <GeneradorImagenChat
      v-if="aviso.motivo === 'imagen' && aviso.prompt"
      :clave="String(aviso.id)"
      :prompt="aviso.prompt"
    />
    <TarjetaAccionZenPas
      v-if="propuesta"
      :propuesta="propuesta"
      @hacer="hacer"
      @descartar="descartar(propuesta)"
    />
    <ListaZenPas v-if="aviso.consulta" :consulta="aviso.consulta" />
    <NButton
      v-if="aviso.motivo === 'normas'"
      size="small"
      type="primary"
      ghost
      data-testid="chat-abrir-zenpas"
      @click="emit('abrirZenPas', aviso.pregunta)"
    >
      {{ t11.abrirZenPas }}
    </NButton>
    <button
      v-else-if="
        aviso.motivo === 'consulta' ||
        aviso.motivo === 'imagen' ||
        (propuesta && ['pendiente', 'descartada'].includes(propuesta.estado))
      "
      type="button"
      class="al-modelo"
      data-testid="chat-al-modelo"
      @click="emit('alModelo', aviso)"
    >
      {{ t.alModelo }}
    </button>
  </div>
</template>

<style scoped>
.aviso-normas {
  box-sizing: border-box;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  max-width: min(100%, 860px);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid color-mix(in srgb, var(--acento) 30%, transparent);
  border-radius: var(--wc-radio-lg);
  background: color-mix(in srgb, var(--acento) 7%, transparent);
}
.aviso-normas p {
  margin: 0;
  overflow-wrap: anywhere;
}
.aviso-normas .aviso-pregunta {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.aviso-normas :deep(.accion),
.aviso-normas :deep(.lista-zp) {
  align-self: stretch;
}
.al-modelo {
  padding: 0;
  border: 0;
  background: none;
  color: var(--texto-enlace);
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-decoration: underline;
  cursor: pointer;
}
.al-modelo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
</style>
