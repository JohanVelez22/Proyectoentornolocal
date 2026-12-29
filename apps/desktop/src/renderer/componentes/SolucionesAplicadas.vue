<script setup lang="ts">
import { EyeOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NTag } from 'naive-ui';
import { computed, inject, ref, watch } from 'vue';
import { routerKey } from 'vue-router';
import type { OrigenArreglo, ResumenSesionAgente } from '../../shared/api';
import { api } from '../api';
import { verSolucion } from '../composables/solucionar';
import { localeIntl, textos } from '../i18n';

/**
 * El seguimiento de lo que se arregló desde una pestaña de «Revisar proyecto»: qué hallazgo era, si
 * se aplicó y, tras revisar otra vez, si de verdad ya no aparece. Cada uno abre sus cambios.
 */
const props = defineProps<{
  sitioId: string;
  seccion: OrigenArreglo['seccion'];
  /** Los hallazgos que salieron en la última revisión y cuándo fue (null: aún no se ha revisado). */
  vigentes: readonly string[];
  revisado: string | null;
  /** Si la última revisión no lo miró todo: solo de estos se puede decir que ya no aparecen. */
  comprobados?: readonly string[] | undefined;
}>();
const emit = defineEmits<{ cerrar: [] }>();
const t = textos.r27.solucionar;
const router = inject(routerKey, null);
const sesiones = ref<ResumenSesionAgente[]>([]);
/** Los que se ven sin que el diálogo se vuelva una lista interminable. */
const MAXIMO = 8;

watch(
  () => [props.sitioId, props.revisado] as const,
  async ([id]) => {
    let l: ResumenSesionAgente[] = [];
    try {
      l = await api().agente.sesiones(id);
    } catch {
      // Sin historial no hay seguimiento que enseñar; la revisión sigue sirviendo igual.
    }
    if (id === props.sitioId) sesiones.value = l;
  },
  { immediate: true },
);

type Estado = { texto: string; tipo: 'success' | 'warning' | 'info' | 'default' };
function estadoDe(s: ResumenSesionAgente, claves: string[]): Estado {
  if (s.pendientes > 0) return { texto: t.pendiente(s.pendientes), tipo: 'info' };
  if (s.aceptados === 0) return { texto: t.sinCambios, tipo: 'default' };
  const mirados = props.comprobados;
  if (
    !props.revisado ||
    Date.parse(props.revisado) <= Date.parse(s.fecha) ||
    (mirados && !claves.every((c) => mirados.includes(c)))
  )
    return { texto: t.aplicado, tipo: 'info' };
  return claves.some((c) => props.vigentes.includes(c))
    ? { texto: t.sigue, tipo: 'warning' }
    : { texto: t.resuelto, tipo: 'success' };
}
const filas = computed(() =>
  sesiones.value
    .map((s) => ({ s, de: s.origenes.filter((o) => o.seccion === props.seccion) }))
    .filter((x) => x.de.length > 0)
    .slice(0, MAXIMO)
    .map(({ s, de }) => ({
      id: s.id,
      titulo: [...new Set(de.map((o) => o.titulo))].join(' · '),
      fecha: new Date(s.fecha).toLocaleString(localeIntl.value, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      estado: estadoDe(
        s,
        de.flatMap((o) => o.clave.split(',')),
      ),
    })),
);
function ver(id: string): void {
  emit('cerrar');
  verSolucion(router, props.sitioId, id);
}
</script>

<template>
  <section v-if="filas.length" class="soluciones" data-testid="soluciones">
    <h4>{{ t.historial }}</h4>
    <p>{{ t.historialNota }}</p>
    <ul>
      <li v-for="f in filas" :key="f.id">
        <span class="que">
          <strong>{{ f.titulo }}</strong>
          <small>{{ f.fecha }}</small>
        </span>
        <NTag :type="f.estado.tipo" size="small" round data-estado-solucion>{{
          f.estado.texto
        }}</NTag>
        <NButton size="tiny" type="info" ghost data-ver-solucion @click="ver(f.id)">
          <template #icon
            ><NIcon><EyeOutline /></NIcon
          ></template>
          {{ t.verCambios }}
        </NButton>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.soluciones {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
h4,
p,
ul {
  margin: 0;
  padding: 0;
}
h4 {
  font-size: var(--wc-texto-sm);
}
p,
small {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
ul {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  list-style: none;
}
li {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.que {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 180px;
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-sm);
}
</style>
