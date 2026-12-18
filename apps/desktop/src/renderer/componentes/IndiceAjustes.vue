<script setup lang="ts">
import { textos } from '../i18n';
import { SECCIONES_AJUSTES, type SeccionAjustes } from '../utilidades/indiceAjustes';

/**
 * Índice de Ajustes. Con sitio, una columna fija a la izquierda con la sección actual resaltada
 * (acento, no verde) y `aria-current`; sin él, pestañas fijas arriba que pasan a otra línea cuando
 * no caben (cierre: con `NTabs` la última quedaba cortada a 1024 px, «Terminal: coma…», y el resto
 * solo se alcanzaba desplazando de lado). Son botones, no enlaces: el router usa el hash y un
 * `href="#…"` lo rompería. Las etiquetas largas (alemán, ruso, finés, turco) parten en dos líneas
 * sin ensanchar la columna y llevan el texto completo en `title`.
 */
defineProps<{
  modo: 'indice' | 'pestanas';
  activa: SeccionAjustes | null;
  /** Texto de cada sección (el mismo título de su tarjeta). */
  etiquetas: Record<SeccionAjustes, string>;
}>();
const emit = defineEmits<{ ir: [id: SeccionAjustes] }>();

const t = textos.ajustes;
</script>

<template>
  <nav v-if="modo === 'indice'" class="indice" :aria-label="t.indiceAria">
    <ul>
      <li v-for="id in SECCIONES_AJUSTES" :key="id">
        <button
          type="button"
          class="entrada"
          :class="{ activa: activa === id }"
          :aria-current="activa === id ? 'true' : undefined"
          :title="etiquetas[id]"
          @click="emit('ir', id)"
        >
          <span class="etiqueta">{{ etiquetas[id] }}</span>
        </button>
      </li>
    </ul>
  </nav>
  <nav v-else class="pestanas" :aria-label="t.indiceAria">
    <ul>
      <li v-for="id in SECCIONES_AJUSTES" :key="id">
        <button
          type="button"
          class="pestana"
          :class="{ activa: (activa ?? SECCIONES_AJUSTES[0]) === id }"
          :aria-current="(activa ?? SECCIONES_AJUSTES[0]) === id ? 'true' : undefined"
          @click="emit('ir', id)"
        >
          {{ etiquetas[id] }}
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.indice {
  width: 180px;
  min-width: 0;
}
.indice ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.entrada {
  display: block;
  width: 100%;
  min-width: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 0;
  border-left: 2px solid transparent;
  border-radius: var(--wc-radio-sm);
  background: none;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: left;
  cursor: pointer;
  opacity: 0.8;
}
.entrada:hover {
  background: rgba(var(--wc-tinte-rgb), 0.12);
  opacity: 1;
}
.entrada:focus-visible {
  outline: 2px solid rgba(var(--acento-rgb), 0.9);
  outline-offset: -1px;
}
.entrada.activa {
  background: rgba(var(--acento-rgb), 0.12);
  border-left-color: var(--acento);
  font-weight: 600;
  opacity: 1;
}
.etiqueta {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  min-width: 0;
  overflow-wrap: anywhere;
  hyphens: auto;
  line-height: var(--wc-interlineado-compacto);
}
/* Pestañas: una fila que pasa a la siguiente cuando no cabe; nada queda cortado ni escondido. */
.pestanas ul {
  list-style: none;
  margin: 0;
  padding: 0;
  /* Celdas iguales: las filas salen parejas en vez de tres líneas desiguales (revisión de diseño). */
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0 var(--wc-esp-1);
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
}
.pestana {
  /* Ocupa su celda: sin esto las de una línea quedaban a la izquierda y las de dos centradas. */
  width: 100%;
  padding: var(--wc-esp-2) var(--wc-esp-2);
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: center;
  cursor: pointer;
  opacity: 0.8;
}
.pestana:hover {
  opacity: 1;
  color: var(--acento);
}
.pestana:focus-visible {
  outline: 2px solid rgba(var(--acento-rgb), 0.9);
  outline-offset: -2px;
}
.pestana.activa {
  color: var(--acento);
  border-bottom-color: var(--acento);
  font-weight: 600;
  opacity: 1;
}
@media (prefers-reduced-motion: no-preference) {
  .pestana,
  .entrada {
    transition:
      background var(--transicion) ease,
      opacity var(--transicion) ease;
  }
}
</style>
