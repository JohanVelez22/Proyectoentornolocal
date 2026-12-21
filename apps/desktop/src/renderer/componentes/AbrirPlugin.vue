<script setup lang="ts">
import { NAlert, NButton, NInput, NModal, NTag, useMessage } from 'naive-ui';
import { computed, ref } from 'vue';
import type { AperturaComplemento, EstadoExtensiones, PreviaComplemento } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/** Abrir un plugin (de una carpeta o de GitHub), ver todo lo que trae y, si se decide, instalarlo. */
const emit = defineEmits<{ instalado: [estado: EstadoExtensiones] }>();
const t = textos.r21.extensiones;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();
const EJEMPLO = 'https://github.com/anthropics/skills';
const conUrl = ref(false);
const direccion = ref('');
const opciones = ref<AperturaComplemento['opciones']>([]);
const previa = ref<PreviaComplemento | null>(null);
const paso = computed(() =>
  conUrl.value ? 'direccion' : opciones.value.length > 0 ? 'elegir' : 'previa',
);
const abierto = computed({
  get: () => conUrl.value || opciones.value.length > 0 || previa.value !== null,
  set: (v: boolean) => {
    if (v) return;
    conUrl.value = false;
    opciones.value = [];
    previa.value = null;
  },
});
async function mirar(origen: { carpeta: string } | { url: string }): Promise<void> {
  const r = await ejecutar('mirar', () => api().ia.complementoAbrir(origen));
  if (!r) return;
  conUrl.value = false;
  opciones.value = r.opciones;
  previa.value = r.previa;
}
async function mirarUrl(): Promise<void> {
  const u = direccion.value.trim();
  if (u) await mirar({ url: u });
}
async function deCarpeta(): Promise<void> {
  const carpeta = await ejecutar('mirar', () => api().sistema.elegirCarpeta());
  if (carpeta) await mirar({ carpeta });
}
async function elegir(i: number): Promise<void> {
  const r = await ejecutar(`elegir:${i}`, () => api().ia.complementoElegir(i));
  if (!r) return;
  opciones.value = [];
  previa.value = r;
}
async function instalar(): Promise<void> {
  const p = previa.value;
  if (!p) return;
  const e = await ejecutar('instalar', () => api().ia.complementoInstalar(p.huella, true));
  if (e) {
    abierto.value = false;
    message.success(p.ganchos.some((g) => g.sirve) ? t.instaladoHooks : t.instalado);
    emit('instalado', e);
  }
}

defineExpose({
  deCarpeta,
  porDireccion: () => (conUrl.value = true),
  ocupada: computed(() => ocupado('mirar')),
});
</script>

<template>
  <NModal
    v-model:show="abierto"
    preset="card"
    :title="previa?.nombre ?? t.plugins"
    style="width: min(680px, 94vw)"
    :auto-focus="false"
  >
    <form v-if="paso === 'direccion'" class="pila" @submit.prevent="mirarUrl">
      <NInput
        v-model:value="direccion"
        :placeholder="EJEMPLO"
        :maxlength="500"
        :input-props="{ 'aria-label': t.deGithub }"
        data-plugin-url
      />
      <p class="tenue">{{ t.repoAyuda }}</p>
    </form>
    <template v-else-if="paso === 'elegir'">
      <p class="tenue">{{ t.elegirUno }}</p>
      <ul class="lista opciones">
        <li v-for="(o, i) in opciones" :key="o.nombre">
          <span class="datos">
            <strong>{{ o.nombre }}</strong>
            <small>{{ o.descripcion }}</small>
          </span>
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado(`elegir:${i}`)"
            data-plugin-elegir
            @click="elegir(i)"
          >
            {{ t.verContenido }}
          </NButton>
        </li>
      </ul>
    </template>
    <div v-else-if="previa" class="pila" data-testid="plugin-previa">
      <p v-if="previa.descripcion" class="tenue">{{ previa.descripcion }}</p>
      <template v-if="previa.habilidades.length">
        <strong>{{ textos.r21.habilidades.pestana }}</strong>
        <ul class="puntos">
          <li v-for="h in previa.habilidades" :key="h.nombre">
            {{ h.nombre }} <small>{{ h.descripcion }}</small>
          </li>
        </ul>
      </template>
      <template v-if="previa.ganchos.length">
        <strong>{{ t.hooks }}</strong>
        <ul class="puntos">
          <li v-for="(g, i) in previa.ganchos" :key="i">
            <code>{{ g.comando }}</code>
            <NTag size="small" round :type="g.sirve ? 'info' : 'default'" :bordered="false">{{
              g.sirve && g.evento ? t.cuando[g.evento] : t.noSirve
            }}</NTag>
          </li>
        </ul>
      </template>
      <NAlert v-if="previa.mcp.length" type="info">{{ t.mcp(previa.mcp.join(', ')) }}</NAlert>
    </div>
    <template #footer>
      <div class="pie">
        <NButton ghost @click="abierto = false">{{ textos.acciones.cancelar }}</NButton>
        <NButton
          v-if="paso === 'direccion' && direccion.trim()"
          type="info"
          ghost
          :loading="ocupado('mirar')"
          data-plugin-mirar
          @click="mirarUrl"
        >
          {{ t.verContenido }}
        </NButton>
        <NButton
          v-if="previa"
          type="success"
          ghost
          :loading="ocupado('instalar')"
          data-plugin-instalar
          @click="instalar"
        >
          {{ textos.acciones.instalar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.pila {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.acciones,
.botones,
.linea {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.lista,
.puntos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.lista li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.opciones {
  max-height: 55vh;
  margin-top: var(--wc-esp-3);
  overflow-y: auto;
}
.puntos {
  max-height: 30vh;
  overflow-y: auto;
}
.puntos li {
  overflow-wrap: anywhere;
}
.apagada .datos {
  opacity: 0.6;
}
.datos {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.botones {
  justify-content: flex-end;
}
small {
  color: var(--wc-texto-secundario);
  overflow-wrap: anywhere;
}
.ruta {
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
}
.codigo {
  max-height: 45vh;
  margin: 0;
  padding: var(--wc-esp-3);
  overflow: auto;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  font-size: var(--wc-texto-sm);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
@media (max-width: 760px) {
  .lista li {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
