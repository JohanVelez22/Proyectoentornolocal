<script setup lang="ts">
import { PERFILES_USO, type PerfilUso } from '@pel/core';
import { LeafOutline, OptionsOutline, RocketOutline, TrendingUpOutline } from '@vicons/ionicons5';
import { NIcon, useNotification } from 'naive-ui';
import type { Component } from 'vue';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';

/**
 * Perfil de uso (P5): cuatro tarjetas (Novato, Intermedio, Experto y Personalizado) con una línea
 * cada una. Elegir una se aplica y se guarda al momento; Personalizado parte de lo que ya se veía.
 * Lo usan el asistente de primeros pasos y Ajustes › Perfil de uso.
 */
const t = textos.p5;
/** Cada perfil con su dibujo y su color: empezar, avanzar, dominar y a su medida. */
const ICONOS: Record<PerfilUso, Component> = {
  novato: LeafOutline,
  intermedio: TrendingUpOutline,
  experto: RocketOutline,
  personalizado: OptionsOutline,
};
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
      <span class="perfil-nombre">
        <NIcon :size="18" aria-hidden="true"><component :is="ICONOS[p]" /></NIcon>
        {{ t.perfiles[p].nombre }}
      </span>
      <span class="perfil-texto">{{ t.perfiles[p].texto }}</span>
    </button>
  </div>
</template>

<style scoped>
.perfiles {
  display: grid;
  /* Cuatro en fila si hay 700 px; si no, dos y dos: nunca tres y una, ni nombres partidos. */
  grid-template-columns: repeat(
    auto-fit,
    minmax(
      max(
        (100% - 3 * var(--wc-esp-3)) / 4,
        min((100% - var(--wc-esp-3)) / 2, (700px - 100%) * 999)
      ),
      1fr
    )
  );
  gap: var(--wc-esp-3);
}
.perfil {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--perfil-rgb), 0.4);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, rgb(var(--perfil-rgb)) 8%, var(--wc-superficie-tarjeta));
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.perfil[data-perfil='novato'] {
  --perfil-rgb: 34, 170, 94;
}
.perfil[data-perfil='intermedio'] {
  --perfil-rgb: 40, 138, 232;
}
.perfil[data-perfil='experto'] {
  --perfil-rgb: 146, 98, 240;
}
.perfil[data-perfil='personalizado'] {
  --perfil-rgb: 222, 130, 24;
}
.perfil:hover,
.perfil[aria-checked='true'] {
  border-color: rgba(var(--perfil-rgb), 0.75);
}
.perfil[aria-checked='true'] {
  background: color-mix(in srgb, rgb(var(--perfil-rgb)) 18%, var(--wc-superficie-tarjeta));
  box-shadow: 0 0 0 3px rgba(var(--perfil-rgb), 0.12);
}
.perfil:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
.perfil-nombre {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.perfil-nombre .n-icon {
  color: color-mix(in srgb, rgb(var(--perfil-rgb)) 70%, var(--wc-texto-principal));
}
.perfil-texto {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
  line-height: var(--wc-interlineado-compacto);
}
</style>
