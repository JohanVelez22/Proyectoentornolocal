<script setup lang="ts">
import { Desktop, OpenOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NSkeleton, NTag } from 'naive-ui';
import { onMounted, ref } from 'vue';
import type { EstadoAppWinget } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { claveLogoDe } from '../utilidades/logosTecnologia';
import InstalarConWinget from './InstalarConWinget.vue';
import LogoTecnologia from './LogoTecnologia.vue';

/**
 * IA › Agentes, grupo «Con interfaz (GUI)»: aplicaciones de escritorio de agentes con paquete
 * OFICIAL en winget (ids comprobados contra microsoft/winget-pkgs). Se ve si están instaladas
 * (`winget list`) y se instalan con un botón (comando y acuerdos a la vista, confirmación,
 * progreso y resultado). Hermes Agent no tiene una app así: se dice por qué y se enlaza su guía.
 */
const t = textos.instalaciones.agentes;
const tw = textos.instalaciones.winget;
const { ejecutar, ocupado } = useAccion();
const apps = ref<EstadoAppWinget[] | null>(null);
const GUIA_HERMES = 'https://hermes-agent.nousresearch.com/docs/getting-started/installation';

async function cargar(): Promise<void> {
  const r = await ejecutar('apps', () => api().agentes.appsGui());
  apps.value = r ?? [];
}
onMounted(() => void cargar());

function abrir(url: string): void {
  void ejecutar('web', () => api().sistema.abrirUrl(url));
}
</script>

<template>
  <section class="grupo-gui" data-testid="agentes-gui" :aria-busy="ocupado('apps')">
    <div v-if="apps === null" class="wc-rejilla-tarjetas wc-rejilla-tarjetas--ancha">
      <NSkeleton v-for="i in 3" :key="i" height="120px" :sharp="false" />
    </div>
    <div v-else class="wc-rejilla-tarjetas wc-rejilla-tarjetas--ancha">
      <article
        v-for="a in apps"
        :key="a.app"
        class="tarjeta wc-tarjeta-tema"
        :aria-label="a.nombre"
        :data-app-gui="a.app"
      >
        <header class="cabeza">
          <span class="wc-icono-tarjeta" :data-agente-logo="a.app">
            <LogoTecnologia v-if="claveLogoDe(a.app)" :id="a.app" :tamano="20" />
            <NIcon v-else :size="18"><Desktop /></NIcon>
          </span>
          <div class="titulo">
            <strong>{{ a.nombre }}</strong>
            <span class="tenue mono">{{ a.idWinget }}</span>
          </div>
          <NTag size="small" :bordered="false" :type="a.instalado ? 'success' : 'default'">
            {{ a.instalado ? tw.instalado : tw.noInstalado }}
          </NTag>
        </header>
        <p v-if="a.instalado && a.version" class="tenue mono">
          {{ textos.agentes.version(a.version) }}
        </p>
        <p v-if="!a.winget" class="tenue">{{ tw.sinWinget }}</p>
        <div class="acciones">
          <InstalarConWinget v-if="!a.instalado && a.winget" :app="a.app" @instalado="cargar" />
          <InstalarConWinget
            v-else-if="a.instalado && a.disponible"
            :app="a.app"
            accion="upgrade"
            @instalado="cargar"
          />
          <NButton size="small" quaternary class="wc-boton-neutro" @click="abrir(a.web)">
            <template #icon
              ><NIcon><OpenOutline /></NIcon
            ></template>
            {{ tw.paginaOficial }}
          </NButton>
        </div>
      </article>
    </div>
    <p class="tenue" data-testid="agentes-gui-hermes">
      {{ t.sinHermes }}
      <a :href="GUIA_HERMES" @click.prevent="abrir(GUIA_HERMES)">{{ textos.agentes.guia }}</a>
    </p>
  </section>
</template>

<style scoped>
.grupo-gui {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
/* Misma cabecera y mismos huecos que TarjetaAgente (la sección «De consola»). */
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.titulo {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}
.titulo strong {
  font-size: var(--wc-texto-md);
}
.titulo .tenue {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin-top: auto;
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.mono {
  font-family: var(--fuente-mono);
}
</style>
