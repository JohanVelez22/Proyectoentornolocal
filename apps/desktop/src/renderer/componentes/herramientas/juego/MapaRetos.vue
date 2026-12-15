<script setup lang="ts">
import { Checkmark, LockClosed } from '@vicons/ionicons5';
import type { NivelRetoJuego, RetoTablero } from '@pel/core';
import { NIcon } from 'naive-ui';
import { computed } from 'vue';
import { textos } from '../../../i18n';
import { rellenar } from '../../../utilidades/equipo';
import { claveNivel, textoDeReto } from '../../../utilidades/retosGuiados';

/**
 * Mapa de niveles de un lenguaje (P7): los retos en orden, agrupados por nivel y unidos por un
 * camino. Superado = verde con marca; disponible = borde de acento; bloqueado = tenue con candado.
 * Todos se pueden mirar; solo los disponibles y los superados se pueden comprobar.
 */
const props = defineProps<{
  retos: RetoTablero[];
  elegido: string | null;
  idioma: string;
  etiqueta: string;
}>();
const emit = defineEmits<{ elegir: [id: string] }>();
const t = textos.p7.mapa;

const tramos = computed(() =>
  ([1, 2, 3] as NivelRetoJuego[])
    .map((nivel) => ({ nivel, retos: props.retos.filter((r) => r.nivel === nivel) }))
    .filter((g) => g.retos.length > 0),
);

/** El primero disponible es «el siguiente»: lleva un pulso suave para orientar. */
const siguiente = computed(() => props.retos.find((r) => r.estado === 'abierto')?.id ?? null);

const descripcion = (r: RetoTablero): string =>
  rellenar(t.nodo, {
    n: r.orden,
    titulo: textoDeReto(r.titulo, props.idioma),
    estado: t.estados[r.estado],
  });
</script>

<template>
  <nav class="mapa" :aria-label="etiqueta" data-testid="mapa-retos">
    <div v-for="g in tramos" :key="g.nivel" class="tramo">
      <span class="nivel">{{ g.nivel }} · {{ t.niveles[claveNivel(g.nivel)] }}</span>
      <ol class="camino">
        <li
          v-for="r in g.retos"
          :key="r.id"
          class="paso"
          :class="{ hecho: r.estado === 'superado' }"
        >
          <button
            type="button"
            class="nodo"
            :class="[r.estado, { elegido: r.id === elegido, siguiente: r.id === siguiente }]"
            :aria-current="r.id === elegido ? 'step' : undefined"
            :aria-label="descripcion(r)"
            :title="descripcion(r)"
            :data-reto="r.id"
            :data-estado="r.estado"
            @click="emit('elegir', r.id)"
          >
            <NIcon v-if="r.estado === 'superado'" :component="Checkmark" />
            <NIcon v-else-if="r.estado === 'bloqueado'" :component="LockClosed" />
            <span v-else>{{ r.orden }}</span>
          </button>
        </li>
      </ol>
    </div>
  </nav>
</template>

<style scoped>
.mapa {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-4) var(--wc-esp-6);
}
.tramo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.nivel {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--wc-texto-secundario);
}
.camino {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}
.paso {
  display: flex;
  align-items: center;
}
/* El camino: un tramo punteado entre nodo y nodo, continuo y verde tras un reto superado. */
.paso + .paso::before {
  content: '';
  width: var(--wc-esp-6);
  border-top: 2px dashed var(--wc-borde);
}
.paso.hecho + .paso::before {
  border-top: 2px solid color-mix(in srgb, var(--texto-ok) 55%, transparent);
}
.nodo {
  --lado: calc(var(--wc-esp-8) + var(--wc-esp-1));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--lado);
  height: var(--lado);
  padding: 0;
  border: 2px solid var(--acento);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-tarjeta);
  color: var(--wc-texto-principal);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 150ms ease,
    box-shadow 150ms ease;
}
.nodo:hover {
  background: color-mix(in srgb, var(--acento) 12%, var(--wc-superficie-tarjeta));
}
.nodo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
.nodo.superado {
  border-color: var(--texto-ok);
  color: var(--texto-ok);
  background: color-mix(in srgb, var(--texto-ok) 10%, var(--wc-superficie-tarjeta));
}
.nodo.bloqueado {
  border: 2px dashed var(--wc-borde);
  color: var(--wc-texto-secundario);
}
.nodo.elegido {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--acento) 35%, transparent);
  background: color-mix(in srgb, var(--acento) 16%, var(--wc-superficie-tarjeta));
}
.nodo.siguiente:not(.elegido) {
  animation: pulso 2.4s ease-in-out infinite;
}
@keyframes pulso {
  0%,
  100% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--acento) 40%, transparent);
  }
  50% {
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--acento) 0%, transparent);
  }
}
@media (prefers-reduced-motion: reduce) {
  .nodo {
    transition: none;
  }
  .nodo.siguiente:not(.elegido) {
    animation: none;
  }
}
</style>
