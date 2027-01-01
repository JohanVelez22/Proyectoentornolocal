<script setup lang="ts">
/**
 * Aplicaciones de Windows (Bloque F): desinstala de la cuenta del usuario aplicaciones de la
 * Microsoft Store que no use (como Copilot). LISTA CERRADA: solo apps conocidas; nunca la Tienda, el
 * navegador ni componentes del sistema. Un clic marca; «Desinstalar» abre la confirmación NATIVA del
 * proceso principal (fail-closed) con los nombres puestos por main. NO hay «Deshacer»: se reinstalan
 * desde Microsoft Store (enlace cuando se conoce). El renderer solo manda ids. En el entorno aislado
 * es de solo lectura (lista igual, no desinstala).
 */
import {
  AppsOutline,
  HelpCircleOutline,
  LockClosedOutline,
  ReloadOutline,
  StorefrontOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { NButton, NCheckbox, NEmpty, NIcon, NModal, NSpace, NSpin, useMessage } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import IlustracionVacia from '../IlustracionVacia.vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import type { AppOfrecida, ResultadoDesinstalar } from '@pel/core';

const t = textos.r29.apps;
const acc = textos.acciones;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const apps = ref<AppOfrecida[]>([]);
const cargada = ref(false);
const guiaAbierta = ref(false);
const marcadas = ref<Set<string>>(new Set());

const vacia = computed(() => cargada.value && apps.value.length === 0);
const hayMarcadas = computed(() => marcadas.value.size > 0);

async function cargar(): Promise<void> {
  await ejecutar('apps-listar', async () => {
    apps.value = await api().appsWindows.listar();
    marcadas.value = new Set();
    cargada.value = true;
  });
}

onMounted(() => void cargar());

function alternar(id: string, valor: boolean): void {
  const s = new Set(marcadas.value);
  if (valor) s.add(id);
  else s.delete(id);
  marcadas.value = s;
}

/** Resultado de la desinstalación: éxito (con nota de fallos), cancelación nativa o entorno aislado. */
function avisar(r: ResultadoDesinstalar): void {
  if (r.aislado) return void message.warning(t.aislado);
  // «denegado» = el usuario canceló el diálogo NATIVO de confirmación: no se quitó nada, sin aviso.
  if (r.denegado) return;
  message.success(t.hechoOk);
  if (r.fallidas.length > 0) message.warning(t.fallidasNota);
}

function desinstalar(): void {
  if (!hayMarcadas.value) return void message.warning(t.ningunaSel);
  const ids = [...marcadas.value];
  void ejecutar('apps-desinstalar', async () => {
    // El «sí» real lo pide el proceso principal en un diálogo nativo; aquí solo se manda la orden.
    const r = await api().appsWindows.desinstalar(ids, true);
    avisar(r);
    await cargar();
  });
}

function abrirTienda(id: string): void {
  void ejecutar('apps-tienda', () => api().appsWindows.abrirTienda(id));
}
</script>

<template>
  <section class="apps wc-tarjeta-tema wc-tarjeta-tema--fija" data-testid="apps-windows">
    <header class="cabecera">
      <div class="titulo">
        <NIcon :component="AppsOutline" :size="20" />
        <h3>{{ t.titulo }}</h3>
      </div>
      <NSpace :size="8" align="center">
        <!-- Volver a leer la lista no cambia nada: botón de solo icono NEUTRO (wc-boton-herramienta).
             No lleva color: su vecina (la guía) ya lleva el azul de «consultar/ver». -->
        <NButton
          size="small"
          ghost
          class="wc-boton-herramienta"
          :aria-label="t.recargar"
          :title="t.recargar"
          :loading="ocupado('apps-listar')"
          data-testid="apps-recargar"
          @click="cargar"
        >
          <template #icon><NIcon :component="ReloadOutline" /></template>
        </NButton>
        <NButton size="small" type="info" ghost data-testid="apps-guia" @click="guiaAbierta = true">
          <template #icon><NIcon :component="HelpCircleOutline" /></template>
          {{ t.guiaTitulo }}
        </NButton>
      </NSpace>
    </header>

    <p class="intro">{{ t.intro }}</p>

    <div v-if="!cargada" class="centro"><NSpin :description="t.cargando" /></div>

    <NEmpty v-else-if="vacia" :description="t.vacio" class="centro">
      <template #icon><IlustracionVacia :icono="AppsOutline" pequena /></template>
    </NEmpty>

    <ul v-else class="lista">
      <li v-for="a in apps" :key="a.id" class="entrada" :data-testid="`apps-item-${a.id}`">
        <NCheckbox
          :checked="marcadas.has(a.id)"
          :disabled="ocupado('apps-desinstalar')"
          :data-testid="`apps-cb-${a.id}`"
          @update:checked="(v: boolean) => alternar(a.id, v)"
        >
          {{ a.nombre }}
        </NCheckbox>
        <NButton
          v-if="a.productId"
          size="tiny"
          quaternary
          class="wc-boton-neutro"
          :title="t.reinstalar"
          :data-testid="`apps-tienda-${a.id}`"
          @click="abrirTienda(a.id)"
        >
          <template #icon><NIcon :component="StorefrontOutline" /></template>
          {{ t.reinstalar }}
        </NButton>
        <span v-else class="sin-enlace">{{ t.buscarTienda }}</span>
      </li>
    </ul>

    <footer v-if="cargada && !vacia" class="pie">
      <NButton
        type="error"
        ghost
        :disabled="!hayMarcadas"
        :loading="ocupado('apps-desinstalar')"
        data-testid="apps-desinstalar"
        @click="desinstalar"
      >
        <template #icon><NIcon :component="TrashOutline" /></template>
        {{ t.desinstalar }}
      </NButton>
    </footer>

    <!-- Guía integrada -->
    <NModal
      :show="guiaAbierta"
      preset="card"
      :title="t.guiaTitulo"
      :style="{ width: '600px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => (guiaAbierta = v)"
    >
      <ol class="guia">
        <li>{{ t.guia1 }}</li>
        <li>{{ t.guia2 }}</li>
        <li>{{ t.guia3 }}</li>
        <li>{{ t.guia4 }}</li>
        <li class="guia-seguridad">
          <NIcon :component="LockClosedOutline" :size="14" />
          {{ t.guia5 }}
        </li>
      </ol>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="guiaAbierta = false">{{ acc.cerrar }}</NButton>
        </NSpace>
      </template>
    </NModal>
  </section>
</template>

<style scoped>
.apps {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.titulo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.titulo h3 {
  margin: 0;
}
.intro {
  margin: 0;
  color: var(--wc-texto-secundario);
}
.centro {
  display: flex;
  justify-content: center;
  padding: var(--wc-esp-4) 0;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.entrada {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.sin-enlace {
  color: var(--wc-texto-secundario);
  font-size: 0.85em;
  flex-shrink: 0;
}
.pie {
  display: flex;
  justify-content: flex-end;
}
.guia {
  margin: 0;
  padding-left: 1.2em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.guia-seguridad {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
</style>
