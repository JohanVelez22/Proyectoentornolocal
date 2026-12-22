<script setup lang="ts">
/**
 * Sección «Diagrama» del detalle de un proyecto: su camino (servidor web, runtime y servicios
 * que usa). Es el único diagrama de la aplicación (ya no hay una vista global). Plegada al abrir;
 * un clic la abre. Debajo, una leyenda corta de cómo leer las líneas.
 */
import { ChevronDown } from '@vicons/ionicons5';
import { NButton, NIcon, useThemeVars } from 'naive-ui';
import { computed, ref } from 'vue';
import type { Sitio } from '../../shared/api';
import type { RuntimeFaltante } from '@pel/core';
import { useRouter } from 'vue-router';
import { destinoSitio } from '../utilidades/foco';
import { textos } from '../i18n';
import DiagramaTopologia from './DiagramaTopologia.vue';

const props = defineProps<{
  sitio: Sitio;
  /** Lo que el proyecto pide y no está instalado (el nodo sale «No instalado»). */
  faltantes?: readonly RuntimeFaltante[];
}>();
const router = useRouter();
/** Runtimes que faltan sin otra versión en uso. */
const sinInstalar = computed(() =>
  (props.faltantes ?? []).filter((f) => !f.usa).map((f) => f.tipo),
);
const t = textos.topologia;
const abierto = ref(false);
const idPanel = `topologia-${props.sitio.id}`;
const tema = useThemeVars();
const colores = computed(() => ({
  '--topo-error': tema.value.errorColor,
  '--topo-aviso': tema.value.warningColor,
  '--topo-ok': tema.value.successColor,
}));
</script>

<template>
  <div class="seccion-topologia">
    <div class="cabeza">
      <span class="etiqueta">{{ t.diagrama }}</span>
      <div class="detalle">
        <span class="tenue">{{ t.seccionAyuda }}</span>
        <NButton
          text
          size="tiny"
          type="primary"
          class="desplegar"
          :aria-expanded="abierto"
          :aria-controls="idPanel"
          data-testid="desplegar-topologia"
          @click="abierto = !abierto"
        >
          {{ abierto ? t.ocultar : t.mostrar }}
          <NIcon class="chevron" :class="{ girado: abierto }" aria-hidden="true"
            ><ChevronDown
          /></NIcon>
        </NButton>
      </div>
    </div>
    <div v-if="abierto" :id="idPanel" class="panel">
      <DiagramaTopologia
        :solo-sitio="sitio.id"
        :faltantes="sinInstalar"
        @abrir-sitio="(id: string) => router.push(destinoSitio(id))"
      />
      <ul
        class="leyenda"
        :style="colores"
        data-testid="diagrama-leyenda"
        :aria-label="t.leyenda.titulo"
      >
        <li><span class="muestra m-ok" aria-hidden="true" />{{ t.leyenda.enMarcha }}</li>
        <li><span class="muestra m-aviso" aria-hidden="true" />{{ t.leyenda.apagado }}</li>
        <li><span class="muestra m-error" aria-hidden="true" />{{ t.leyenda.error }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.seccion-topologia {
  font-size: var(--wc-texto-sm);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
}
.etiqueta {
  font-weight: 500;
  color: var(--wc-texto-secundario);
  flex: none;
}
.detalle {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  min-width: 0;
  flex: 1;
}
.tenue {
  color: var(--wc-texto-secundario);
}
.desplegar {
  font-size: var(--wc-texto-xs);
}
.chevron {
  margin-left: var(--wc-esp-1);
  transition: transform 0.15s ease;
}
.chevron.girado {
  transform: rotate(180deg);
}
.panel {
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
}
.leyenda {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: var(--wc-esp-2) 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.leyenda li {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.muestra {
  flex: none;
  width: 24px;
  height: 0;
  border-top: 2px solid var(--tono);
}
.m-ok {
  --tono: color-mix(in srgb, var(--topo-ok) 70%, transparent);
}
.m-aviso {
  --tono: color-mix(in srgb, var(--topo-aviso) 70%, transparent);
  border-top-style: dashed;
}
.m-error {
  --tono: var(--topo-error);
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>
