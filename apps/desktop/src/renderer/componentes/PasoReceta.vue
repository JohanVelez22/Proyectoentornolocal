<script setup lang="ts">
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import {
  CheckmarkCircle,
  ChevronDown,
  ChevronUp,
  CloseCircle,
  EllipseOutline,
  RemoveCircleOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NSpin } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { textos } from '../i18n';
import { etiquetaPaso, sePuedeDesactivar, type PasoConEstado } from '../utilidades/proyectos';
import PanelProgreso from './PanelProgreso.vue';

/** Un paso de la receta con su estado, su mensaje de error y su registro desplegable. */
const props = defineProps<{
  paso: PasoConEstado;
  /** Muestra Reintentar y Omitir si el paso falló (y no hay otra corrida en curso). */
  acciones?: boolean;
  ocupado?: boolean;
  /** false: no se ofrece Omitir (p. ej. la base de un proyecto nuevo). */
  omitible?: boolean;
}>();
const emit = defineEmits<{ reintentar: [pasoId: string]; omitir: [pasoId: string] }>();

const t = textos.proyectos;
const abierto = ref(false);
const etiqueta = computed(() => etiquetaPaso(props.paso));
/** Para pedir ayuda: lo que dijo el paso y el final de su registro, que es donde está la causa. */
const detalleError = computed(() =>
  [props.paso.mensaje ?? '', ...props.paso.log.slice(-6)].filter(Boolean).join(' · '),
);
const lineas = computed(() => props.paso.log.map((texto, n) => ({ n, texto })));

// El registro se abre solo cuando el paso empieza a correr o falla.
watch(
  () => props.paso.estado,
  (e) => {
    if (e === 'error') abierto.value = true;
    else if (e === 'listo' || e === 'omitido') abierto.value = false;
  },
  { immediate: true },
);
</script>

<template>
  <li class="paso" :class="`e-${paso.estado}`">
    <div class="fila">
      <span class="icono" :title="t.estadoPaso[paso.estado]">
        <NSpin v-if="paso.estado === 'corriendo'" :size="14" />
        <NIcon v-else-if="paso.estado === 'listo'" class="ok"><CheckmarkCircle /></NIcon>
        <NIcon v-else-if="paso.estado === 'error'" class="mal"><CloseCircle /></NIcon>
        <NIcon v-else-if="paso.estado === 'omitido'" class="tenue"><RemoveCircleOutline /></NIcon>
        <NIcon v-else class="tenue"><EllipseOutline /></NIcon>
      </span>
      <div class="texto">
        <span class="titulo">{{ etiqueta }}</span>
        <span class="estado">{{ t.estadoPaso[paso.estado] }}</span>
      </div>
      <div class="botones">
        <template v-if="acciones && paso.estado === 'error'">
          <NButton
            size="tiny"
            type="primary"
            :disabled="ocupado"
            @click="emit('reintentar', paso.id)"
          >
            {{ t.asistente.reintentar }}
          </NButton>
          <NButton
            v-if="omitible !== false && sePuedeDesactivar(paso)"
            size="tiny"
            ghost
            :disabled="ocupado"
            @click="emit('omitir', paso.id)"
          >
            {{ t.asistente.omitir }}
          </NButton>
        </template>
        <BotonPedirAyuda
          v-if="paso.estado === 'error'"
          :error="detalleError"
          :herramienta="etiqueta"
        />
        <NButton
          v-if="paso.log.length"
          size="tiny"
          quaternary
          class="wc-boton-neutro"
          :aria-expanded="abierto"
          @click="abierto = !abierto"
        >
          <template #icon>
            <NIcon><ChevronUp v-if="abierto" /><ChevronDown v-else /></NIcon>
          </template>
          {{ abierto ? t.asistente.ocultarRegistro : t.asistente.verRegistro }}
        </NButton>
      </div>
    </div>
    <p v-if="paso.estado === 'error' && paso.mensaje" class="mensaje">{{ paso.mensaje }}</p>
    <PanelProgreso
      v-if="abierto && paso.log.length"
      class="registro"
      :lineas="lineas"
      :limite="500"
      :etiqueta="etiqueta"
      :alto="180"
    />
  </li>
</template>

<style scoped>
.paso {
  list-style: none;
  padding: var(--wc-esp-2) 10px;
  border-radius: 8px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.16);
  background: rgba(var(--wc-tinte-rgb), 0.035);
}
.paso.e-error {
  border-color: rgba(220, 38, 38, 0.4);
}
.paso.e-corriendo {
  border-color: rgba(100, 112, 224, 0.45);
}
.fila {
  display: flex;
  align-items: center;
  gap: 10px;
}
.icono {
  display: inline-flex;
  width: 18px;
  justify-content: center;
  font-size: 17px;
  flex: none;
}
.ok {
  color: var(--texto-ok);
}
.mal {
  color: var(--texto-error);
}
.tenue {
  opacity: 0.72;
}
.texto {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.titulo {
  font-size: 13px;
}
.e-omitido .titulo {
  opacity: 0.72;
  text-decoration: line-through;
}
.estado {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.botones {
  display: flex;
  gap: 6px;
  flex: none;
}
.mensaje {
  margin: 6px 0 0 28px;
  font-size: 12px;
  color: var(--texto-error);
  white-space: pre-wrap;
  word-break: break-word;
}
.registro {
  margin: var(--wc-esp-2) 0 0 28px;
}
</style>
