<script setup lang="ts">
import { NotificationsOutline } from '@vicons/ionicons5';
import SeccionTelegram from './SeccionTelegram.vue';
import TituloSeccion from './TituloSeccion.vue';
import { NCard, NSkeleton, NSwitch, useNotification } from 'naive-ui';
import { onMounted, ref } from 'vue';
import type { Config, ServicioVersiones } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { SERVICIOS_CON_VERSIONES } from '../stores/versiones';

/** Ajustes → Avisos: notificaciones nativas de Windows y qué tipos de aviso se publican. */
type ConfigAvisos = Config['avisos'];
type TipoAviso = keyof ConfigAvisos['tipos'];

const t = textos.ajustes.avisos;
const notification = useNotification();
const avisos = ref<ConfigAvisos | null>(null);
const guardando = ref(false);
/** Servicios cuyos avisos de versiones nuevas están silenciados. */
const silenciados = ref<string[]>([]);

onMounted(async () => {
  try {
    const cfg = await api().config.leer();
    avisos.value = cfg.avisos;
    silenciados.value = cfg.catalogo?.silenciados ?? [];
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
});

const tipos = (): TipoAviso[] => Object.keys(avisos.value?.tipos ?? {}) as TipoAviso[];

async function avisarVersiones(s: ServicioVersiones, avisar: boolean): Promise<void> {
  const previo = silenciados.value;
  silenciados.value = avisar ? previo.filter((x) => x !== s) : [...previo, s];
  guardando.value = true;
  try {
    silenciados.value = await api().catalogo.silenciar(s, !avisar);
  } catch (e) {
    silenciados.value = previo;
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  } finally {
    guardando.value = false;
  }
}

async function guardar(cambios: Parameters<ReturnType<typeof api>['avisos']['configurar']>[0]) {
  if (!avisos.value) return;
  const previo = avisos.value;
  // Se ve el cambio al instante; si falla, vuelve a lo guardado.
  avisos.value = {
    nativas: cambios.nativas ?? previo.nativas,
    tipos: { ...previo.tipos, ...cambios.tipos },
  };
  guardando.value = true;
  try {
    avisos.value = await api().avisos.configurar(cambios);
  } catch (e) {
    avisos.value = previo;
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  } finally {
    guardando.value = false;
  }
}
</script>

<template>
  <section id="ajustes-avisos" class="seccion-ajustes">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="NotificationsOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <NSkeleton v-if="!avisos" text :repeat="3" />
      <template v-else>
        <label class="fila-opcion">
          <span>
            <span class="nombre">{{ t.nativas }}</span>
            <small class="ayuda">{{ t.nativasAyuda }}</small>
          </span>
          <NSwitch
            :value="avisos.nativas"
            :disabled="guardando"
            :aria-label="t.nativas"
            @update:value="(v: boolean) => guardar({ nativas: v })"
          />
        </label>
        <p class="subtitulo">{{ t.tiposTitulo }}</p>
        <div class="rejilla-opciones">
          <label v-for="tipo in tipos()" :key="tipo" class="fila-opcion">
            <span class="nombre">{{ t.tipos[tipo] ?? tipo }}</span>
            <NSwitch
              :value="avisos.tipos[tipo]"
              :disabled="guardando"
              :aria-label="t.tipos[tipo] ?? tipo"
              @update:value="(v: boolean) => guardar({ tipos: { [tipo]: v } })"
            />
          </label>
        </div>
        <p class="subtitulo">{{ t.versionesTitulo }}</p>
        <small class="ayuda ayuda-grupo">{{ t.versionesAyuda }}</small>
        <div class="rejilla-opciones">
          <label v-for="s in SERVICIOS_CON_VERSIONES" :key="s" class="fila-opcion">
            <span class="nombre">{{ textos.versiones.servicios[s] }}</span>
            <NSwitch
              :value="!silenciados.includes(s)"
              :disabled="guardando || !avisos.tipos['version-nueva']"
              :aria-label="t.versionesDe(textos.versiones.servicios[s])"
              @update:value="(v: boolean) => avisarVersiones(s, v)"
            />
          </label>
        </div>
      </template>
    </NCard>
  </section>
  <!-- Telegram tiene su propia entrada en el índice de Ajustes (ronda usuario). -->
  <section id="ajustes-telegram" class="seccion-ajustes">
    <SeccionTelegram />
  </section>
</template>

<style scoped>
/* Tarjeta, subtítulos, ayuda y filas de opción: sistema común de Ajustes (Ajustes.vue). */
.ayuda-grupo {
  margin-bottom: var(--wc-esp-2);
}
/*
 * Listas largas de interruptores en dos columnas: la tarjeta mide la mitad y cada interruptor queda
 * junto a su nombre. Con poco sitio, una sola columna.
 */
.rejilla-opciones {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  column-gap: var(--wc-esp-8);
}
.rejilla-opciones .fila-opcion {
  padding: var(--wc-esp-2) 0;
  border-top: 0;
}
.fila-opcion {
  cursor: pointer;
}
</style>
