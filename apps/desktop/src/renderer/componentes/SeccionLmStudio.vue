<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5';
import { NButton, NIcon, NTag, NTooltip, useMessage } from 'naive-ui';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoLmStudio } from '@pel/core';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { destinoIa } from '../rutas';
import { useIa } from '../stores/ia';

/**
 * LM Studio como proveedor LOCAL (ronda IA): si su servidor responde en 127.0.0.1:1234 (API
 * compatible con OpenAI) se listan sus modelos, que ya se usan en el Chat y en Zen-Pas; con «Usar
 * en combos» se añade como proveedor local. Solo lectura: WolfCore Dev nunca descarga, carga ni
 * borra modelos de LM Studio (igual que con un Ollama ajeno).
 */
const t = textos.lmStudio;
const ia = useIa();
const router = useRouter();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoLmStudio | null>(null);
const enProveedores = ref(false);

async function comprobar(): Promise<void> {
  const r = await ejecutar('comprobar', () => api().ia.lmStudioEstado());
  estado.value = r ?? { estado: 'apagado', puerto: 1234, modelos: [] };
}

async function usarEnCombos(): Promise<void> {
  const r = await ejecutar('proveedor', () => api().ia.lmStudioProveedor());
  if (!r) return;
  enProveedores.value = true;
  message.success(r.creado ? t.anadido : t.yaEstaba);
  await ia.cargarProveedores();
}

onMounted(() => void comprobar());
</script>

<template>
  <section class="bloque-lm" data-testid="ia-lmstudio" :aria-busy="ocupado('comprobar')">
    <header class="cabeza">
      <h2>{{ t.titulo }}</h2>
      <NTag
        v-if="estado"
        size="small"
        round
        :bordered="false"
        :type="estado.estado === 'encendido' ? 'success' : 'default'"
        data-testid="ia-lmstudio-estado"
      >
        {{ estado.estado === 'encendido' ? t.encendido : t.apagado }}
      </NTag>
      <NTag size="small" round :bordered="false" type="info">{{ t.local }}</NTag>
      <NTooltip>
        <template #trigger>
          <NButton
            quaternary
            circle
            size="small"
            class="empuja"
            :aria-label="t.comprobar"
            :loading="ocupado('comprobar')"
            @click="comprobar"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
          </NButton>
        </template>
        {{ t.comprobar }}
      </NTooltip>
    </header>

    <template v-if="estado?.estado === 'encendido'">
      <p class="texto">{{ t.descripcionEncendido }}</p>
      <p v-if="!estado.modelos.length" class="tenue">{{ t.sinModelos }}</p>
      <ul v-else class="modelos" :aria-label="t.modelos(estado.modelos.length)">
        <li v-for="m in estado.modelos" :key="m.modelo" class="modelo">
          <span class="mono nombre" :title="m.modelo">{{ m.modelo }}</span>
          <NTag v-if="m.embedding" size="tiny" :bordered="false">{{ t.embedding }}</NTag>
        </li>
      </ul>
      <div class="acciones">
        <NButton
          size="small"
          type="primary"
          secondary
          :loading="ocupado('proveedor')"
          data-testid="ia-lmstudio-combos"
          @click="usarEnCombos"
        >
          {{ t.usarEnCombos }}
        </NButton>
        <NButton
          v-if="enProveedores"
          size="small"
          quaternary
          @click="router.push(destinoIa('combos'))"
        >
          {{ t.irACombos }}
        </NButton>
      </div>
      <small class="tenue">{{ t.soloLectura }}</small>
    </template>
    <p v-else-if="estado" class="tenue" data-testid="ia-lmstudio-apagado">
      {{ t.descripcionApagado }}
    </p>
  </section>
</template>

<style scoped>
.bloque-lm {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4) var(--wc-esp-4);
  margin-bottom: var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(128, 128, 128, 0.2);
  background: rgba(128, 128, 128, 0.03);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 28px;
}
.cabeza h2 {
  margin: 0 var(--wc-esp-1) 0 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.empuja {
  margin-left: auto;
}
.texto {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.modelos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.modelo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  max-width: 100%;
  padding: 2px var(--wc-esp-2);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm);
}
.nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-xs);
}
.mono {
  font-family: var(--fuente-mono);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
</style>
