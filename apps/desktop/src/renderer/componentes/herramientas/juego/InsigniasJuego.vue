<script setup lang="ts">
import {
  CalendarOutline,
  DiamondOutline,
  FlameOutline,
  FlashOutline,
  FootstepsOutline,
  LanguageOutline,
  MapOutline,
  ShieldCheckmarkOutline,
  StarOutline,
  TrophyOutline,
} from '@vicons/ionicons5';
import type { InsigniaJuego, TableroJuego } from '@pel/core';
import { NIcon } from 'naive-ui';
import type { Component } from 'vue';
import { formatearFecha, textos } from '../../../i18n';

/**
 * Insignias de los retos guiados (P7): un icono de trazo en el color de acento cuando se ganó y
 * tenue cuando falta, con cómo se consigue. Sin colores propios: encaja en todos los temas.
 */
defineProps<{ insignias: TableroJuego['insignias'] }>();
const t = textos.p7.insignias;

const ICONOS: Record<InsigniaJuego, Component> = {
  primerReto: FootstepsOutline,
  sinPistas: ShieldCheckmarkOutline,
  alPrimero: FlashOutline,
  dificil: TrophyOutline,
  poliglota: LanguageOutline,
  lenguajeCompleto: MapOutline,
  racha3: FlameOutline,
  racha7: CalendarOutline,
  puntos100: StarOutline,
  puntos300: DiamondOutline,
};
</script>

<template>
  <ul class="insignias" data-testid="insignias-juego">
    <li
      v-for="i in insignias"
      :key="i.id"
      class="insignia"
      :class="{ ganada: i.obtenida !== null }"
      :data-insignia="i.id"
      :data-ganada="i.obtenida !== null"
    >
      <span class="icono"><NIcon :component="ICONOS[i.id]" /></span>
      <span class="texto">
        <strong>{{ t.lista[i.id].nombre }}</strong>
        <span class="como">{{ t.lista[i.id].como }}</span>
        <span class="estado">{{
          i.obtenida === null ? t.pendiente : `${t.obtenida} · ${formatearFecha(i.obtenida)}`
        }}</span>
      </span>
    </li>
  </ul>
</template>

<style scoped>
.insignias {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.insignia {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  color: var(--wc-texto-secundario);
}
.insignia.ganada {
  border-color: color-mix(in srgb, var(--acento) 45%, var(--wc-borde));
  background: color-mix(in srgb, var(--acento) 6%, transparent);
  color: var(--wc-texto-principal);
}
.icono {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: var(--wc-esp-8);
  height: var(--wc-esp-8);
  border-radius: var(--wc-radio-sm);
  background: color-mix(in srgb, var(--wc-texto-secundario) 12%, transparent);
  font-size: var(--wc-texto-xl);
}
.ganada .icono {
  background: color-mix(in srgb, var(--acento) 16%, transparent);
  color: var(--acento);
}
.texto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado-compacto);
}
.como {
  color: var(--wc-texto-secundario);
}
.estado {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--wc-texto-secundario);
}
.ganada .estado {
  color: var(--texto-ok);
}
</style>
