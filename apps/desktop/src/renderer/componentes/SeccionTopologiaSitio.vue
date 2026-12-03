<script setup lang="ts">
/**
 * Sección «Topología» del detalle de un proyecto: su camino (servidor web, runtime y servicios
 * que usa) con el mismo diagrama de la vista «Diagrama», solo con su cadena. Plegada al abrir.
 */
import { ChevronDown } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { ref } from 'vue';
import type { Sitio } from '../../shared/api';
import { textos } from '../i18n';
import DiagramaTopologia from './DiagramaTopologia.vue';

const props = defineProps<{ sitio: Sitio }>();
const t = textos.topologia;
const abierto = ref(false);
const idPanel = `topologia-${props.sitio.id}`;
</script>

<template>
  <div class="seccion-topologia">
    <div class="cabeza">
      <span class="etiqueta">{{ t.seccion }}</span>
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
      <DiagramaTopologia :solo-sitio="sitio.id" />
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
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>
