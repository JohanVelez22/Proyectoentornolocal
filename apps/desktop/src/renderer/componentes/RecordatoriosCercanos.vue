<script setup lang="ts">
/**
 * «Lo que viene» (17-dic): los recordatorios y eventos de hoy y de mañana, cada uno con «Recordar
 * más tarde» y «No mostrar hasta la hora». Sale al abrir el programa y cuando el programador vuelve
 * a avisar; al llegar la hora, la fila desaparece sola y toma el relevo la alarma.
 */
import { CalendarOutline, NotificationsOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { ref } from 'vue';
import { api } from '../api';
import { textos } from '../i18n';
import { cuandoEs, type FilaCercana } from '../utilidades/cercanos';

defineProps<{ filas: readonly FilaCercana[]; ahora: number }>();
const emit = defineEmits<{ ver: [FilaCercana] }>();
const t = textos.r19.cercanos;

const ocupada = ref<string | null>(null);
async function callar(id: string, modo: 'tarde' | 'hora'): Promise<void> {
  if (ocupada.value) return;
  ocupada.value = id;
  try {
    await api().agenda.callar(id, modo);
  } catch {
    // Ya no existe: al recargar la agenda la fila se va.
  } finally {
    ocupada.value = null;
  }
}
</script>

<template>
  <ul class="cercanos" data-testid="recordatorios-cercanos">
    <li v-for="f in filas" :key="f.id" class="fila" :data-id="f.id">
      <NIcon class="icono" :size="18" aria-hidden="true">
        <CalendarOutline v-if="f.evento" /><NotificationsOutline v-else />
      </NIcon>
      <div class="cuerpo">
        <button type="button" class="titulo" :title="t.ver" @click="emit('ver', f)">
          {{ f.titulo }}
        </button>
        <p v-if="f.motivo" class="motivo">{{ f.motivo }}</p>
        <p class="cuando">{{ cuandoEs(f.cuando, ahora, f.todoElDia) }}</p>
        <div class="acciones">
          <NButton
            size="tiny"
            type="primary"
            ghost
            :loading="ocupada === f.id"
            data-testid="cercano-tarde"
            @click="callar(f.id, 'tarde')"
            >{{ t.tarde }}</NButton
          >
          <NButton
            size="tiny"
            type="info"
            ghost
            data-testid="cercano-hora"
            @click="callar(f.id, 'hora')"
            >{{ t.hora }}</NButton
          >
        </div>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.cercanos {
  display: flex;
  flex-direction: column;
  max-height: min(48vh, 380px);
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}
.fila {
  display: flex;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) 0;
}
.fila:first-child {
  padding-top: 0;
}
.fila + .fila {
  border-top: 1px solid var(--wc-borde-suave);
}
.icono {
  flex: none;
  margin-top: 1px;
  color: var(--acento);
}
.cuerpo {
  flex: 1;
  min-width: 0;
}
.cuerpo p {
  margin: 0;
  overflow-wrap: anywhere;
}
.titulo {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 600;
  text-align: start;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.titulo:hover {
  text-decoration: underline;
}
.titulo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.motivo,
.cuando {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.cuando::first-letter {
  text-transform: uppercase;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
</style>
