<script setup lang="ts">
import { LogoWhatsapp, PaperPlaneOutline } from '@vicons/ionicons5';
import { NIcon, NRadioButton, NRadioGroup } from 'naive-ui';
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
import PanelWhatsApp from '../componentes/remoto/PanelWhatsApp.vue';
import { useFoco } from '../composables/useFoco';
import { textos } from '../i18n';
import { CANAL_WHATSAPP, PESTANAS_TELEGRAM, paramsRemoto, type PestanaTelegram } from '../rutas';
import { useTelegram } from '../stores/telegram';

/**
 * Control remoto (P11): arriba se elige el canal, Telegram o WhatsApp. La ruta y su nombre siguen
 * siendo `telegram` (`/telegram/whatsapp` para WhatsApp), así que los accesos y los perfiles de uso
 * guardados no cambian.
 *
 * Telegram (P9a, P9b): Conexión, Conversación, Modelo, Eventos, «Comandos y permisos»
 * (lista cerrada de órdenes y qué acciones se permiten) y «Seguridad (PIN)». La pestaña vive en la ruta
 * (`/telegram/:pestana?`); el indicador junto a la campana llega aquí con `?foco=telegram` y
 * `useFoco` resalta la tarjeta de conexión.
 *
 * WhatsApp tiene las mismas secciones (`/telegram/whatsapp/:apartado?`): Conversación y Eventos son
 * los de su propio canal; Modelo, Comandos y Seguridad son los mismos ajustes que usa Telegram.
 */
const tp = textos.telegramPantalla;
const tr = textos.p11d.remoto;
const route = useRoute();
const router = useRouter();
const telegram = useTelegram();
useFoco();

const canal = computed<'telegram' | 'whatsapp'>(() =>
  route.params['pestana'] === CANAL_WHATSAPP ? 'whatsapp' : 'telegram',
);
const pestana = computed<PestanaTelegram>(() => {
  const p = route.params[canal.value === 'whatsapp' ? 'apartado' : 'pestana'];
  return PESTANAS_TELEGRAM.find((x) => x === p) ?? 'conexion';
});
const opciones = PESTANAS_TELEGRAM.map((p) => ({ value: p, label: tp.pestanas[p] }));
/** Lo que se ajusta una vez y vale para los dos canales. */
const COMPARTIDAS: readonly PestanaTelegram[] = ['modelo', 'comandos', 'seguridad'];
function cambiarCanal(c: string): void {
  void router.push({
    name: 'telegram',
    params: { pestana: c === 'whatsapp' ? CANAL_WHATSAPP : 'conexion' },
  });
}
function cambiarPestana(p: string): void {
  void router.push({
    name: 'telegram',
    params: paramsRemoto(canal.value, p as PestanaTelegram),
    query: route.query,
  });
}

onMounted(() => {
  telegram.iniciar();
  void telegram.cargar().catch(() => undefined);
});
</script>

<template>
  <div
    class="telegram wc-seccion-marca"
    :class="{ ancho: pestana === 'eventos' }"
    :data-marca="canal"
  >
    <NRadioGroup
      :value="canal"
      size="medium"
      class="canales"
      :aria-label="tr.canalEtiqueta"
      data-testid="remoto-canales"
      @update:value="cambiarCanal"
    >
      <NRadioButton value="telegram" data-canal="telegram" data-marca="telegram">
        <span class="canal"
          ><NIcon aria-hidden="true"><PaperPlaneOutline /></NIcon>Telegram</span
        >
      </NRadioButton>
      <NRadioButton value="whatsapp" data-canal="whatsapp" data-marca="whatsapp">
        <span class="canal"
          ><NIcon aria-hidden="true"><LogoWhatsapp /></NIcon>WhatsApp</span
        >
      </NRadioButton>
    </NRadioGroup>

    <p v-if="canal === 'telegram'" class="wc-descripcion-vista">
      {{ tp.descripcion }} {{ tr.telegramResumen }} <EnlaceManual />
    </p>
    <SubPestanas
      :key="canal"
      :model-value="pestana"
      :opciones="opciones"
      :etiqueta="canal === 'whatsapp' ? tr.secciones.etiqueta : tp.etiquetaPestanas"
      @update:model-value="cambiarPestana"
    />
    <p
      v-if="canal === 'whatsapp' && COMPARTIDAS.includes(pestana)"
      class="compartido"
      role="note"
      data-testid="remoto-compartido"
    >
      {{ tr.secciones.compartido }}
    </p>

    <template v-if="pestana === 'conexion'">
      <template v-if="canal === 'whatsapp'">
        <PanelWhatsApp />
      </template>
      <PestanaConexion v-else />
    </template>
    <PestanaConversacion
      v-else-if="pestana === 'conversacion'"
      :key="`conversacion-${canal}`"
      :canal="canal"
    />
    <PestanaModelo v-else-if="pestana === 'modelo'" />
    <PestanaEventos v-else-if="pestana === 'eventos'" :key="`eventos-${canal}`" :canal="canal" />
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
.compartido {
  margin: 0 0 var(--wc-esp-4);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.canales {
  align-self: flex-start;
  margin-bottom: var(--wc-esp-4);
}
/* Cada canal lleva siempre su color en el icono, también cuando no es el elegido. */
.canal {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.canal .n-icon {
  color: var(--wc-marca-texto);
}
/* Q9: Eventos es una tabla: ocupa todo el ancho de la ventana. */
.telegram.ancho {
  max-width: none;
}
</style>
