<script setup lang="ts">
import type { ProgramaMaquinaVirtual } from '@pel/core';
import { NButton, NSkeleton, NTag } from 'naive-ui';
import { onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import BloqueComando from '../comun/BloqueComando.vue';
import MaquinaDesechable from './MaquinaDesechable.vue';

/**
 * Entorno aislado en Linux y macOS, donde no existe Windows Sandbox: los programas de máquinas
 * virtuales de ese sistema, cuáles están instalados y cómo conseguir los demás. Instalar lo hace la
 * persona (sitio oficial o comando para copiar); aquí solo se abren.
 */
const t = textos.r18.aislado;
const { ejecutar, ocupado } = useAccion();
const programas = ref<ProgramaMaquinaVirtual[] | null>(null);

async function leer(): Promise<void> {
  programas.value = (await ejecutar('leer', () => api().sandbox.maquinasVirtuales())) ?? [];
}
onMounted(leer);
</script>

<template>
  <div class="herr" data-testid="maquinas-virtuales">
    <MaquinaDesechable />
    <h3 class="otros">{{ textos.r21.desechable.otros }}</h3>
    <NSkeleton v-if="!programas" text :repeat="4" />
    <template v-else>
      <article
        v-for="p in programas"
        :key="p.id"
        class="wc-tarjeta-tema wc-tarjeta-tema--fija programa"
        :data-programa="p.id"
      >
        <header>
          <strong>{{ p.nombre }}</strong>
          <NTag v-if="p.recomendado" size="small" type="info" :bordered="false">{{
            t.recomendado
          }}</NTag>
          <NTag size="small" :type="p.instalado ? 'success' : 'default'" :bordered="false">{{
            p.instalado ? textos.instalar.instalados : textos.p11b.sinInstalar.titulo
          }}</NTag>
        </header>
        <p class="herr-tenue">{{ t.programas[p.id] }}</p>
        <template v-if="!p.instalado && p.comando">
          <small class="herr-tenue">{{ t.comando }}</small>
          <BloqueComando :comandos="p.comando" shell="bash" />
        </template>
        <footer>
          <NButton
            type="info"
            size="small"
            ghost
            @click="ejecutar(`web-${p.id}`, () => api().sistema.abrirUrl(p.web))"
            >{{ t.web }}</NButton
          >
          <NButton
            v-if="p.instalado"
            size="small"
            type="primary"
            :loading="ocupado(p.id)"
            @click="ejecutar(p.id, () => api().sandbox.abrirMaquinaVirtual(p.id))"
            >{{ textos.acciones.abrir }}</NButton
          >
        </footer>
      </article>
      <div class="herr-fila">
        <NButton size="small" type="info" ghost :loading="ocupado('leer')" @click="leer">{{
          textos.acciones.actualizar
        }}</NButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.otros {
  margin: var(--wc-esp-4) 0 0;
  padding-top: var(--wc-esp-4);
  border-top: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.3));
  font-size: var(--wc-texto-md);
}
.programa {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.programa header,
.programa footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.programa footer {
  justify-content: flex-end;
}
.programa p {
  margin: 0;
}
</style>
