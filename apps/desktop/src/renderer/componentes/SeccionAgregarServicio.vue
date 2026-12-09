<script setup lang="ts">
/**
 * «Agregar un servicio» (Servicios, bajo las tarjetas): solo lo que todavía NO está instalado,
 * cada uno con una línea de para qué sirve. Lo ya instalado no se repite: para otra versión o para
 * cambiarla hay un enlace a la pestaña Versiones. Con todo instalado queda una sola línea.
 */
import { NButton, NCard, NSkeleton } from 'naive-ui';
import { computed, onMounted } from 'vue';
import { textos } from '../i18n';
import { useServicios } from '../stores/servicios';
import {
  gruposAgregables,
  instaladosCargados,
  TODOS_INSTALABLES,
} from '../utilidades/agregarServicio';
import FilaInstalar from './FilaInstalar.vue';

const emit = defineEmits<{ versiones: [] }>();

const t = textos.q5b.agregar;
const servicios = useServicios();

const listo = computed(() => instaladosCargados(servicios.instalados));
/** Lo que se está descargando o falló ahora mismo sigue a la vista hasta que termine. */
const enCurso = computed(
  () =>
    new Set<string>(
      TODOS_INSTALABLES.filter((s) => servicios.progresoDe(s).some((p) => p.fase !== 'listo')),
    ),
);
const grupos = computed(() => gruposAgregables(servicios.instalados, enCurso.value));

onMounted(() => {
  for (const s of TODOS_INSTALABLES) {
    if (servicios.instalados[s] === undefined) {
      void servicios.cargarInstalados(s).catch(() => undefined);
    }
  }
});
</script>

<template>
  <NSkeleton v-if="!listo" text :repeat="2" data-testid="agregar-cargando" />

  <!-- Con todo instalado: una sola línea, sin tarjeta. -->
  <p v-else-if="!grupos.length" class="linea" data-testid="agregar-todo-instalado">
    <span>{{ t.todoInstalado }}</span>
    <span class="otra-version">{{ t.otraVersion }}</span>
    <NButton text type="primary" size="small" @click="emit('versiones')">
      {{ t.irVersiones }}
    </NButton>
  </p>

  <NCard v-else size="small" class="agregar" data-testid="agregar-servicio">
    <template #header>
      <div class="cabeza">
        <span>{{ t.titulo }}</span>
        <small>{{ t.descripcion }}</small>
      </div>
    </template>
    <div v-for="g in grupos" :key="g.clave" class="bloque" :data-foco="g.foco">
      <h3 class="subtitulo">{{ textos.instalar.grupos[g.clave] }}</h3>
      <FilaInstalar v-for="s in g.servicios" :key="s" :servicio="s" :para-que="t.paraQue[s]" />
    </div>
    <p class="linea otra" data-testid="agregar-otra-version">
      <span class="otra-version">{{ t.otraVersion }}</span>
      <NButton text type="primary" size="small" @click="emit('versiones')">
        {{ t.irVersiones }}
      </NButton>
    </p>
  </NCard>
</template>

<style scoped>
.agregar {
  border-radius: var(--wc-radio-lg);
}
.cabeza {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cabeza small {
  font-size: var(--wc-texto-xs);
  font-weight: 400;
  opacity: 0.72;
}
.bloque + .bloque {
  margin-top: var(--wc-esp-3);
}
.subtitulo {
  margin: 0 0 2px;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.72;
}
.linea {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.otra {
  margin-top: var(--wc-esp-3);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid rgba(128, 128, 128, 0.14);
}
.otra-version {
  opacity: 0.8;
}
</style>
