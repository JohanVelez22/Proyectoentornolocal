<script setup lang="ts">
import { OptionsOutline } from '@vicons/ionicons5';
import { NCard } from 'naive-ui';
import { computed } from 'vue';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import { TARJETAS } from '../utilidades/herramientasSecciones';
import CasillasPerfilUso from './CasillasPerfilUso.vue';
import DetallesAmpliables from './DetallesAmpliables.vue';
import SelectorPerfilUso from './SelectorPerfilUso.vue';
import TituloSeccion from './TituloSeccion.vue';

/**
 * Ajustes › Perfil de uso (P5): las cuatro tarjetas de perfil y, plegadas, las casillas de cada
 * módulo y herramienta (abiertas de entrada solo con Personalizado).
 */
const t = textos.p5;
const preferencias = usePreferencias();
const resumen = computed(() =>
  t.resumen(
    preferencias.modulosVisibles.length,
    TARJETAS.filter((c) => preferencias.herramientaVisible(c)).length,
  ),
);
</script>

<template>
  <section id="ajustes-perfilUso" class="seccion-ajustes" data-foco="perfilUso">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="OptionsOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <div class="cuerpo-perfil">
        <SelectorPerfilUso />
        <DetallesAmpliables
          :titulo="t.personalizar"
          :resumen="resumen"
          :abierto="preferencias.perfilUso === 'personalizado'"
          testid="perfil-uso-casillas"
        >
          <CasillasPerfilUso />
        </DetallesAmpliables>
      </div>
    </NCard>
  </section>
</template>

<style scoped>
.cuerpo-perfil {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
</style>
