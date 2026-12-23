<script setup lang="ts">
import { NButton, NCard } from 'naive-ui';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import type { MuestraSistema, PuertoEnUso } from '../../shared/api';
import { textos } from '../i18n';
import { useServicios } from '../stores/servicios';
import { destinoServicio } from '../utilidades/foco';
import { servicioDeProceso } from '../utilidades/metricas';
import { nombreServicio } from '../utilidades/nombreServicio';
import EstadoPunto from './EstadoPunto.vue';
import TablaProcesos from './TablaProcesos.vue';

/**
 * Una sola tarjeta «Servicios y procesos» en Inicio: arriba lo que está en marcha, con su uso de
 * CPU y memoria; debajo el resto de los servicios (apagados, externos o sin proceso propio) con
 * su estado. La lista sale de `servicios.visibles`, la misma que ve Servicios.
 */
const props = defineProps<{ procesos: MuestraSistema['procesos']; puertos: PuertoEnUso[] }>();

const t = textos.panel;
const ti = textos.inicio.servicios;
const router = useRouter();
const servicios = useServicios();

const enTabla = computed(() => new Set(props.procesos.map((p) => servicioDeProceso(p.id))));
const resto = computed(() => servicios.visibles.filter((s) => !enTabla.value.has(s.id)));
</script>

<template>
  <NCard :title="t.procesos.titulo" size="small" class="tarjeta-procesos">
    <template #header-extra>
      <NButton text type="primary" @click="router.push({ name: 'servicios' })">
        {{ ti.ver }}
      </NButton>
    </template>
    <TablaProcesos :procesos="props.procesos" :puertos="props.puertos" />
    <div v-if="resto.length" class="resto">
      <h3 class="resto-titulo">{{ t.procesos.resto }}</h3>
      <ul class="lista">
        <li v-for="s in resto" :key="s.id" :data-foco="`servicio:${s.id}`">
          <button
            type="button"
            class="enlace"
            :title="ti.irA(nombreServicio(s.nombre))"
            @click="router.push(destinoServicio(s.id))"
          >
            <span class="nombre">{{ nombreServicio(s.nombre) }}</span>
            <span v-if="s.puertos.length" class="meta">{{ s.puertos.join(' · ') }}</span>
          </button>
          <EstadoPunto :estado="s.estado" />
        </li>
      </ul>
    </div>
  </NCard>
</template>

<style scoped>
.tarjeta-procesos {
  margin-top: var(--wc-esp-4);
  border-radius: var(--wc-radio-lg);
}
.resto {
  margin-top: var(--wc-esp-4);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.14);
}
.resto-titulo {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  color: var(--wc-etiqueta-seccion);
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  /* Fichas del mismo ancho, juntas: nombre y puerto con su estado al lado, sin huecos enormes. */
  grid-template-columns: repeat(auto-fill, minmax(210px, 250px));
  gap: var(--wc-esp-2);
}
.lista li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.12);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.04);
}
.enlace {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.nombre {
  font-weight: 500;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.enlace:hover .nombre,
.enlace:focus-visible .nombre {
  text-decoration: underline;
}
.meta {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
</style>
