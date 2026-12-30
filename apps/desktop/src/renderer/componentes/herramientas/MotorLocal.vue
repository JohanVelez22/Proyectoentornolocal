<script setup lang="ts">
import { NButton, NProgress, useDialog, NIcon } from 'naive-ui';
import { CloseOutline } from '@vicons/ionicons5';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../api';
import { textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { formatoBytes } from '../../utilidades/metricas';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * Una pieza opcional que se descarga del catálogo (programa, modelo, voz o idioma): nombre,
 * tamaño, estado y los botones de instalar y quitar. Instalar pide antes una confirmación que
 * muestra el tamaño; quitar también. La descarga se puede cancelar y muestra su avance con el
 * evento `instalacion:progreso` del catálogo (de su servicio).
 */
const props = defineProps<{
  nombre: string;
  /** Servicio del catálogo (para el avance de la descarga). */
  servicio: string;
  /** Tamaño de la descarga en bytes (null si no se conoce). */
  bytes: number | null;
  instalado: boolean;
  version?: string | null;
  /** No se puede instalar: no hay huella oficial que comprobar. */
  bloqueado?: boolean;
  /** Se puede instalar solo si lo de arriba está listo (p. ej. una voz sin su programa). */
  deshabilitado?: boolean;
  ocupado?: boolean;
  /** Texto extra bajo el nombre (calidad de la voz, uso del modelo…). */
  detalle?: string;
}>();
const emit = defineEmits<{ instalar: []; quitar: [] }>();

const t = textos.herramientas.motoresLocales;
const dialog = useDialog();

const porcentaje = ref<number | null>(null);
let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('instalacion:progreso', (p) => {
    if (p.servicio !== props.servicio || !props.ocupado) return;
    porcentaje.value =
      p.fase === 'listo' ? null : Math.max(0, Math.min(100, Math.round(p.porcentaje)));
  });
});
onBeforeUnmount(() => baja?.());

const tam = computed(() => (props.bytes === null ? '' : formatoBytes(props.bytes)));

function confirmarInstalar(): void {
  dialog.warning({
    title: rellenar(t.confirmarTitulo, { nombre: props.nombre }),
    content: rellenar(t.confirmarTexto, { tam: tam.value || '?' }),
    positiveText: t.confirmarSi,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => {
      porcentaje.value = 0;
      emit('instalar');
    },
  });
}

function confirmarQuitar(): void {
  dialog.warning({
    title: rellenar(t.quitarTitulo, { nombre: props.nombre }),
    content: t.quitarTexto,
    positiveText: t.quitarSi,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => emit('quitar'),
  });
}

const cancelar = (): void => void api().herramientas.motoresCancelarInstalacion();
</script>

<template>
  <div class="motor" :class="{ instalado }" data-testid="motor-local">
    <div class="motor-datos">
      <strong class="motor-nombre">{{ nombre }}</strong>
      <slot name="detalle">
        <span v-if="detalle" class="herr-tenue">{{ detalle }}</span>
      </slot>
      <span v-if="instalado" class="herr-ok">{{
        version ? rellenar(t.instaladoVersion, { version }) : t.instalado
      }}</span>
      <span v-else-if="bloqueado" class="aviso-local">{{ t.bloqueado }}</span>
      <span v-else-if="tam" class="herr-tenue">{{ tam }}</span>
    </div>
    <div class="motor-acciones">
      <template v-if="ocupado">
        <NProgress
          type="line"
          :percentage="porcentaje ?? 0"
          :show-indicator="false"
          class="motor-barra"
        />
        <span class="herr-tenue">{{
          porcentaje === null ? t.preparando : rellenar(t.descargando, { pct: porcentaje })
        }}</span>
        <NButton size="small" ghost @click="cancelar">{{ t.cancelar }}</NButton>
      </template>
      <template v-else>
        <!-- Otras acciones de la fila (p. ej. «Probar voz»): dentro de la tarjeta, junto a los botones. -->
        <slot name="acciones" />
        <NButton
          v-if="!instalado"
          type="success"
          size="small"
          ghost
          :disabled="bloqueado || deshabilitado"
          data-testid="motor-instalar"
          @click="confirmarInstalar"
        >
          {{ t.instalar }}
        </NButton>
        <NButton v-else size="small" ghost type="error" @click="confirmarQuitar"
          ><template #icon
            ><NIcon><CloseOutline /></NIcon></template
          >{{ t.quitar }}</NButton
        >
      </template>
    </div>
  </div>
</template>

<style scoped>
.motor {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.25));
  border-radius: var(--wc-radio-md);
}
.motor-datos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  flex: 1 1 240px;
  min-width: 0;
  font-size: 13px;
}
.motor-acciones {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.motor-barra {
  width: 140px;
}
.aviso-local {
  margin: 0;
  color: var(--texto-aviso);
  font-size: var(--wc-texto-xs);
}
.titulo {
  margin: var(--wc-esp-6) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
</style>
