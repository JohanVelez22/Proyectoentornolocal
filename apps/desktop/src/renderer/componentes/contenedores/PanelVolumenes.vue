<script setup lang="ts">
import { NAlert } from 'naive-ui';
import { onMounted } from 'vue';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { useContenedores } from '../../stores/contenedores';

/** Volúmenes del motor: solo lista (WolfCore Dev no los borra). */
const t = textos.contenedores.volumenes;
const tienda = useContenedores();
const { ejecutar } = useAccion();

onMounted(() => void ejecutar('volumenes', () => tienda.cargarVolumenes()));
</script>

<template>
  <div class="volumenes">
    <NAlert type="info">{{ t.aviso }}</NAlert>
    <p v-if="tienda.volumenes.length === 0" class="tenue">{{ t.vacio }}</p>
    <div v-else class="tabla">
      <table class="wc-tabla">
        <thead>
          <tr>
            <th>{{ t.columnaNombre }}</th>
            <th>{{ t.columnaDriver }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in tienda.volumenes" :key="v.nombre">
            <td class="nombre">{{ v.nombre }}</td>
            <td>{{ v.driver }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.volumenes {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.tabla {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
th {
  text-align: left;
  padding: var(--wc-esp-2);
  font-weight: 600;
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
}
td {
  padding: var(--wc-esp-2);
  border-bottom: 1px solid var(--n-border-color, rgba(var(--wc-tinte-rgb), 0.2));
}
.nombre {
  word-break: break-all;
}
.tenue {
  opacity: 0.72;
  margin: 0;
}
</style>
