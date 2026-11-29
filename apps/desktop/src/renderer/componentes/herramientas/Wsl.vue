<script setup lang="ts">
import type { ResultadoWsl } from '@pel/core';
import { NAlert, NButton, NTag } from 'naive-ui';
import { onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';

/**
 * WSL (F12), mínimo: lista las distribuciones y abre la terminal externa configurada dentro de una.
 * No instala distribuciones ni activa funciones de Windows (eso pide administrador y reinicio): la
 * guía muestra el comando para que la persona lo ejecute ella misma.
 */
const t = textos.herramientas.wsl;
const { ejecutar, ocupado } = useAccion();

/** Comando que la persona ejecuta en PowerShell de administrador; WolfCore Dev no lo ejecuta. */
const COMANDO_INSTALAR = 'wsl --install';

const estado = ref<ResultadoWsl | null>(null);
const abierta = ref(false);

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.wslEstado());
  if (e) estado.value = e;
}
onMounted(() => void cargar());

async function abrir(nombre: string): Promise<void> {
  abierta.value = false;
  const ok = await ejecutar(`abrir-${nombre}`, async () => {
    await api().herramientas.wslAbrir(nombre);
    return true;
  });
  abierta.value = ok === true;
}

function copiarComando(): void {
  void ejecutar('copiar', () => api().sistema.copiar(COMANDO_INSTALAR), {
    exito: textos.acciones.copiado,
  });
}
</script>

<template>
  <div class="herr wsl">
    <p class="herr-tenue">{{ t.intro }}</p>

    <div class="herr-fila">
      <NButton size="small" secondary :loading="ocupado('estado')" @click="cargar">
        {{ textos.acciones.actualizar }}
      </NButton>
    </div>

    <NAlert v-if="estado?.estado === 'no-disponible'" type="warning" :show-icon="false">
      {{ t.noDisponible }}
    </NAlert>
    <NAlert v-else-if="estado?.estado === 'sin-distribuciones'" type="warning" :show-icon="false">
      {{ t.sinDistribuciones }}
    </NAlert>

    <table v-if="estado?.distribuciones.length" class="wsl-tabla" data-testid="wsl-tabla">
      <thead>
        <tr>
          <th scope="col">{{ t.distribucion }}</th>
          <th scope="col">{{ t.estado }}</th>
          <th scope="col">{{ t.version }}</th>
          <th scope="col">
            <span class="wsl-oculto">{{ t.abrirTerminal }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="d in estado.distribuciones" :key="d.nombre">
          <td>
            {{ d.nombre }}
            <NTag v-if="d.porDefecto" size="small">{{ t.porDefecto }}</NTag>
          </td>
          <td>{{ d.estado }}</td>
          <td>{{ d.version }}</td>
          <td class="wsl-accion">
            <span v-if="d.interna" class="herr-tenue">{{ t.interna }}</span>
            <NButton
              v-else
              size="small"
              secondary
              :loading="ocupado(`abrir-${d.nombre}`)"
              data-testid="wsl-abrir"
              @click="abrir(d.nombre)"
            >
              {{ t.abrirTerminal }}
            </NButton>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-if="abierta" class="herr-ok" role="status">{{ t.abierta }}</p>

    <section v-if="estado && estado.estado !== 'listo'" class="wsl-guia">
      <p class="herr-tenue">{{ t.guiaInstalar }}</p>
      <div class="herr-fila">
        <code class="wsl-comando">{{ COMANDO_INSTALAR }}</code>
        <NButton size="small" @click="copiarComando">{{ textos.acciones.copiar }}</NButton>
      </div>
    </section>

    <p class="herr-tenue">{{ t.puertos }}</p>
  </div>
</template>

<style scoped>
.wsl {
  max-width: 720px;
}
.wsl-tabla {
  width: 100%;
  border-collapse: collapse;
}
.wsl-tabla th,
.wsl-tabla td {
  text-align: left;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-bottom: 1px solid var(--borde, rgba(128, 128, 128, 0.3));
}
.wsl-tabla td:nth-child(2),
.wsl-tabla td:nth-child(3),
.wsl-tabla th:nth-child(2),
.wsl-tabla th:nth-child(3) {
  white-space: nowrap;
}
.wsl-accion {
  text-align: right;
}
.wsl-oculto {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
.wsl-guia {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.wsl-comando {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(128, 128, 128, 0.15);
}
</style>
