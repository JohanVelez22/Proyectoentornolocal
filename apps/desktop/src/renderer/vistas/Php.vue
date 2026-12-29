<script setup lang="ts">
import { NButton, NEmpty, NFormItem, NSkeleton, NTabPane, NTabs } from 'naive-ui';
import Desplegable from '../componentes/Desplegable.vue';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api';
import EditorIni from '../componentes/EditorIni.vue';
import ListaExtensiones from '../componentes/ListaExtensiones.vue';
import PanelXdebugRama from '../componentes/PanelXdebugRama.vue';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import EnlaceManual from '../componentes/EnlaceManual.vue';
import IlustracionVacia from '../componentes/IlustracionVacia.vue';
import { CodeSlashOutline } from '@vicons/ionicons5';

/** PHP por versión instalada: php.ini (editor con diff y copias), extensiones y Xdebug. */
const t = textos.php;
const route = useRoute();
const router = useRouter();
const { ejecutar } = useAccion();

type Pestana = 'ini' | 'extensiones' | 'xdebug';
const PESTANAS: readonly Pestana[] = ['ini', 'extensiones', 'xdebug'];

const ramas = ref<string[] | null>(null);
const rama = ref<string | null>(null);
// Desde un proyecto se llega con ?rama=8.4&pestana=xdebug (abre la herramienta exacta).
const pestanaDe = (q: unknown): Pestana | null =>
  typeof q === 'string' && (PESTANAS as readonly string[]).includes(q) ? (q as Pestana) : null;
const pestana = ref<Pestana>(pestanaDe(route.query['pestana']) ?? 'ini');
// Estando ya en PHP, la misma ruta con otra consulta no vuelve a montar la vista: se sigue la
// consulta para que el acceso abra siempre la pestaña y la versión pedidas (QA final, I6).
watch(
  () => [route.query['pestana'], route.query['rama']] as const,
  ([p, r]) => {
    const nueva = pestanaDe(p);
    if (nueva) pestana.value = nueva;
    if (typeof r === 'string' && ramas.value?.includes(r)) rama.value = r;
  },
);
/** Sube cuando una pestaña cambia el php.ini: la otra vuelve a leerlo. */
const recarga = ref(0);

const opciones = computed(() => (ramas.value ?? []).map((r) => ({ value: r, label: `PHP ${r}` })));

onMounted(() => {
  void ejecutar('ramas', async () => {
    const lista = [...(await api().instalador.instalados('php'))].sort((a, b) =>
      b.localeCompare(a, undefined, { numeric: true }),
    );
    ramas.value = lista;
    const q = route.query['rama'];
    rama.value = typeof q === 'string' && lista.includes(q) ? q : (lista[0] ?? null);
  });
});
</script>

<template>
  <div class="php">
    <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>
    <NSkeleton v-if="ramas === null" height="120px" :sharp="false" />
    <NEmpty v-else-if="ramas.length === 0" :description="t.sinPhp">
      <template #icon><IlustracionVacia :icono="CodeSlashOutline" pequena /></template>
      <template #extra>
        <NButton
          type="primary"
          ghost
          @click="router.push({ name: 'servicios.versiones', params: { servicio: 'php' } })"
          >{{ textos.acciones.irA(textos.versiones.pestana) }}</NButton
        >
      </template>
    </NEmpty>
    <template v-else-if="rama">
      <NFormItem :label="t.rama" label-placement="left" :show-feedback="false" class="rama">
        <Desplegable v-model:value="rama" :options="opciones" />
      </NFormItem>
      <NTabs v-model:value="pestana" type="line" animated>
        <NTabPane name="ini" :tab="t.pestanas.ini">
          <EditorIni :rama="rama" :recarga="recarga" @cambio="recarga++" />
        </NTabPane>
        <NTabPane name="extensiones" :tab="t.pestanas.extensiones">
          <ListaExtensiones :rama="rama" :recarga="recarga" @cambio="recarga++" />
        </NTabPane>
        <NTabPane name="xdebug" :tab="t.pestanas.xdebug">
          <PanelXdebugRama :rama="rama" :recarga="recarga" @cambio="recarga++" />
        </NTabPane>
      </NTabs>
    </template>
  </div>
</template>

<style scoped>
.php {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
/*
 * En la cabecera común la descripción se estira en fila (flex: 1 1 320px); aquí la vista es una
 * columna y esa base la volvía un bloque de 320 px de alto con un hueco vacío debajo.
 */
.php > .wc-descripcion-vista {
  flex: none;
  margin-bottom: 0;
}
.rama {
  max-width: 280px;
}
</style>
