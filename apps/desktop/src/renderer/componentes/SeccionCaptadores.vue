<script setup lang="ts">
import { NSkeleton } from 'naive-ui';
import type { EstadoCaptador, IdCaptador } from '../../shared/api';
import { textos } from '../i18n';
import AvisoPlegable from './AvisoPlegable.vue';
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import TarjetaCaptador from './TarjetaCaptador.vue';

defineProps<{
  /** null mientras se lee la lista. */
  captadores: EstadoCaptador[] | null;
  /** Captador con una acción en curso, si hay. */
  ocupado: IdCaptador | null;
  error: string | null;
}>();
const emit = defineEmits<{
  usar: [id: IdCaptador];
  apagar: [id: IdCaptador];
  abrir: [captador: EstadoCaptador];
  instalar: [id: IdCaptador];
  /** Volver a leer la lista tras un error. */
  reintentar: [];
}>();

const t = textos.correo;
</script>

<template>
  <section class="captadores" :aria-label="t.seccionCaptadores">
    <h3 class="titulo">{{ t.seccionCaptadores }}</h3>
    <!-- Error con salida (15 dic): reintentar y, si no basta, la pregunta ya escrita para Zen-Pas. -->
    <ErrorConAyuda
      v-if="error"
      :titulo="t.errorLista"
      :mensaje="error"
      :herramienta="textos.nav.correo"
      reintentar
      @reintentar="emit('reintentar')"
    />
    <NSkeleton v-else-if="captadores === null" height="120px" class="esqueleto" />
    <div v-else class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha">
      <TarjetaCaptador
        v-for="c in captadores"
        :key="c.id"
        :captador="c"
        :ocupado="ocupado === c.id"
        @usar="emit('usar', c.id)"
        @apagar="emit('apagar', c.id)"
        @abrir="emit('abrir', c)"
        @instalar="emit('instalar', c.id)"
      />
    </div>
    <!-- Notas largas de seguridad: plegadas, con el título como resumen. -->
    <AvisoPlegable :titulo="textos.avisoPlegable.seguridadBuzones" tipo="info">
      <p class="nota">{{ t.notaDescartados }}</p>
      <p class="nota">{{ t.notaHost }}</p>
    </AvisoPlegable>
  </section>
</template>

<style scoped>
.captadores {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-6);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
}
.esqueleto {
  border-radius: var(--wc-radio-lg);
}
.nota {
  margin: 0 0 6px;
  font-size: var(--wc-texto-sm);
}
.nota:last-child {
  margin-bottom: 0;
}
</style>
