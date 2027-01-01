<script setup lang="ts">
/**
 * Contenido del diálogo «Informe de la reparación»: cada cosa que encontró «Reparar todo», lo que
 * hizo con ella (o por qué no pudo) y si el proyecto ya abre.
 */
import { CheckmarkCircle, CloseCircle } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import type { InformeReparacion } from '../utilidades/informeReparacion';
import { textos } from '../i18n';

defineProps<{ informe: InformeReparacion }>();
const t = textos.r19.abre.informe;
</script>

<template>
  <div class="informe" data-testid="informe-reparacion">
    <p class="intro">{{ t.intro }}</p>
    <ul class="lineas">
      <li
        v-for="(l, i) in informe.lineas"
        :key="i"
        :class="l.ok ? 'ok' : 'mal'"
        data-testid="informe-linea"
      >
        <NIcon class="icono" :aria-hidden="true">
          <CheckmarkCircle v-if="l.ok" />
          <CloseCircle v-else />
        </NIcon>
        <span>
          {{ l.texto }}
          <span v-if="l.detalle" class="detalle">{{ l.detalle }}</span>
        </span>
      </li>
    </ul>
    <p
      class="resultado"
      :class="informe.abre ? 'ok' : 'mal'"
      role="status"
      data-testid="informe-resultado"
    >
      {{ informe.abre ? t.abre(informe.url) : t.noAbre }}
    </p>
    <ul v-if="informe.pendientes.length" class="pendientes">
      <li v-for="(p, i) in informe.pendientes" :key="i">
        {{ p.texto }}
        <span v-if="p.ayuda" class="detalle">{{ p.ayuda }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.informe {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.intro {
  margin: 0;
  opacity: 0.85;
}
.lineas,
.pendientes {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.lineas li {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: flex-start;
  line-height: 1.45;
}
.icono {
  flex: none;
  margin-top: var(--wc-esp-1);
}
.ok .icono,
.resultado.ok {
  color: var(--wc-etiqueta-ok);
}
.mal .icono,
.resultado.mal {
  color: var(--wc-etiqueta-aviso);
}
.detalle {
  display: block;
  font-size: 0.92em;
  opacity: 0.8;
}
.resultado {
  margin: var(--wc-esp-1) 0 0;
  font-weight: 600;
}
.pendientes {
  padding-left: var(--wc-esp-4);
  list-style: disc;
}
</style>
