<script setup lang="ts">
import { PERFILES_USO, type PerfilUso } from '@pel/core';
import { useNotification } from 'naive-ui';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';

/**
 * Perfil de uso (P5): cuatro tarjetas (Novato, Intermedio, Experto y Personalizado) con una línea
 * cada una. Elegir una se aplica y se guarda al momento; Personalizado parte de lo que ya se veía.
 * Lo usan el asistente de primeros pasos y Ajustes › Perfil de uso.
 */
const t = textos.p5;
const preferencias = usePreferencias();
const notification = useNotification();

async function elegir(p: PerfilUso): Promise<void> {
  try {
    await preferencias.cambiarPerfilUso(p);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}
</script>

<template>
  <div class="perfiles" role="radiogroup" :aria-label="t.titulo">
    <button
      v-for="p in PERFILES_USO"
      :key="p"
      type="button"
      role="radio"
      class="perfil"
      :aria-checked="preferencias.perfilUso === p"
      :data-perfil="p"
      @click="elegir(p)"
    >
      <span class="perfil-nombre">{{ t.perfiles[p].nombre }}</span>
      <span class="perfil-texto">{{ t.perfiles[p].texto }}</span>
    </button>
  </div>
</template>

<style scoped>
.perfiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--wc-esp-3);
}
.perfil {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.perfil:hover,
.perfil[aria-checked='true'] {
  border-color: var(--acento);
}
.perfil[aria-checked='true'] {
  box-shadow: 0 0 0 1px var(--acento);
}
.perfil:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
.perfil-nombre {
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.perfil-texto {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
  line-height: var(--wc-interlineado-compacto);
}
</style>
