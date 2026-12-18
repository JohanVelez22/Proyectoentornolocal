<script setup lang="ts">
import { Search } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { ResumenRevision } from '../../shared/api';
import { api } from '../api';
import { solicitudes } from '../composables/solicitudes';
import { localeIntl, textos } from '../i18n';

/** En Doctor: los proyectos cuya última «Revisar mi proyecto» dejó algo grave, con su arreglo. */
const t = textos.r19.revision;
const router = useRouter();
const lista = ref<ResumenRevision[]>([]);

async function cargar(): Promise<void> {
  lista.value = await api()
    .revision.resumen()
    .catch(() => []);
}
let baja: (() => void) | null = null;
onMounted(() => {
  void cargar();
  baja = api().on('revision:evento', (e) => {
    if (e.tipo === 'fin') void cargar();
  });
});
onBeforeUnmount(() => baja?.());

const fecha = (iso: string): string =>
  new Date(iso).toLocaleString(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' });
function ver(id: string): void {
  solicitudes.proyecto = { id, accion: 'revisar' };
  void router.push({ name: 'proyectos' });
}
</script>

<template>
  <section v-if="lista.length" class="por-arreglar" data-testid="doctor-proyectos">
    <h3>{{ t.doctorTitulo }} ({{ lista.length }})</h3>
    <div v-for="p in lista" :key="p.sitioId" class="proyecto">
      <span class="datos">
        <strong>{{ p.nombre }}</strong>
        <small>
          {{ t.nivel.grave }}: {{ p.graves
          }}<template v-if="p.avisos"> · {{ t.nivel.aviso }}: {{ p.avisos }}</template> ·
          {{ t.ultima(fecha(p.inicio)) }}
        </small>
      </span>
      <NButton size="small" type="primary" ghost @click="ver(p.sitioId)">
        <template #icon
          ><NIcon><Search /></NIcon
        ></template>
        {{ t.verYArreglar }}
      </NButton>
    </div>
  </section>
</template>

<style scoped>
.por-arreglar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-4);
}
h3 {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.proyecto {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.datos {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
small {
  color: var(--wc-texto-secundario);
}
</style>
