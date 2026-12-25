<script setup lang="ts">
import { FolderOpenOutline, PlayOutline, Search, ShieldCheckmarkOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { routerKey } from 'vue-router';
import type { ResultadoRevision, Sitio } from '../../../shared/api';
import { api } from '../../api';
import { localeIntl, textos } from '../../i18n';
import { useSitios } from '../../stores/sitios';
import DialogoRevision from '../DialogoRevision.vue';
import AuditarProyecto from '../AuditarProyecto.vue';
import RecorridosProyecto from '../RecorridosProyecto.vue';
import RegistrosProyecto from '../RegistrosProyecto.vue';

/**
 * «Revisar mi proyecto» desde Herramientas: la misma revisión de la ficha de cada proyecto, para
 * quien busca cómo probarlo y no sabe que está allí.
 */
const t = textos.r19.revisarHerr;
const tr = textos.r19.revision;
const sitios = useSitios();
const router = inject(routerKey, null);
const elegido = ref<Sitio | null>(null);
const auditado = ref<Sitio | null>(null);
const recorriendo = ref<Sitio | null>(null);
const registros = ref<Sitio | null>(null);
const ta = textos.r22.auditoria;
const trec = textos.r26.recorridos;
const ultimas = ref<Record<string, ResultadoRevision | null>>({});

async function cargar(): Promise<void> {
  const pares = await Promise.all(
    sitios.lista.map(
      async (s) =>
        [
          s.id,
          await api()
            .revision.estado(s.id)
            .then((e) => e.ultimo)
            .catch(() => null),
        ] as const,
    ),
  );
  ultimas.value = Object.fromEntries(pares);
}
watch(
  () => sitios.lista.map((s) => s.id).join(),
  () => void cargar(),
  { immediate: true },
);
let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('revision:evento', (e) => {
    if (e.tipo === 'fin') ultimas.value = { ...ultimas.value, [e.sitioId]: e.resultado };
  });
});
onBeforeUnmount(() => baja?.());

function resumen(s: Sitio): string {
  const u = ultimas.value[s.id];
  if (!u) return tr.sinHacer;
  const fecha = new Date(u.inicio).toLocaleString(localeIntl.value, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  if (u.estado !== 'lista') return tr.ultima(fecha);
  const n = u.hallazgos.length;
  const r = textos.r19.gitRepo;
  return `${n ? r.revisionMal(n) : r.revisionBien} · ${fecha}`;
}
</script>

<template>
  <div class="herr revisar" data-testid="revisar-proyecto">
    <p class="herr-tenue">{{ tr.intro }}</p>
    <template v-if="sitios.lista.length">
      <p class="herr-etiqueta">{{ t.elegir }}</p>
      <ul class="proyectos">
        <li v-for="s in sitios.lista" :key="s.id">
          <span class="datos">
            <strong>{{ s.nombre || s.dominio }}</strong>
            <small>{{ resumen(s) }}</small>
          </span>
          <span class="acciones">
            <NButton
              size="small"
              type="primary"
              ghost
              :aria-label="tr.titulo(s.dominio)"
              @click="elegido = s"
            >
              <template #icon
                ><NIcon><Search /></NIcon
              ></template>
              {{ t.revisar }}
            </NButton>
            <NButton
              size="small"
              type="warning"
              ghost
              :aria-label="ta.titulo"
              data-testid="revisar-auditar"
              @click="auditado = s"
            >
              <template #icon
                ><NIcon><ShieldCheckmarkOutline /></NIcon
              ></template>
              {{ ta.auditar }}
            </NButton>
            <NButton
              size="small"
              type="info"
              ghost
              :aria-label="trec.titulo"
              data-testid="revisar-recorridos"
              @click="recorriendo = s"
            >
              <template #icon
                ><NIcon><PlayOutline /></NIcon
              ></template>
              {{ trec.titulo }}
            </NButton>
          </span>
        </li>
      </ul>
      <p class="herr-tenue">{{ tr.limite }}</p>
    </template>
    <div v-else class="vacio">
      <p>{{ t.sinProyectos }}</p>
      <NButton type="primary" ghost @click="router?.push({ name: 'proyectos' })">
        <template #icon
          ><NIcon><FolderOpenOutline /></NIcon
        ></template>
        {{ t.irProyectos }}
      </NButton>
    </div>
    <DialogoRevision
      :sitio="elegido"
      @cerrar="elegido = null"
      @ver-registros="(x: Sitio) => (registros = x)"
    />
    <AuditarProyecto :sitio="auditado" @cerrar="auditado = null" />
    <RecorridosProyecto :sitio="recorriendo" @cerrar="recorriendo = null" />
    <RegistrosProyecto :sitio="registros" @cerrar="registros = null" />
  </div>
</template>

<style scoped>
.revisar > p {
  margin: 0;
}
.proyectos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.acciones {
  display: flex;
  gap: var(--wc-esp-2);
  flex-shrink: 0;
}
.datos {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
small {
  color: var(--wc-texto-secundario);
}
.vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-8) 0;
  text-align: center;
}
.vacio p {
  margin: 0;
}
</style>
