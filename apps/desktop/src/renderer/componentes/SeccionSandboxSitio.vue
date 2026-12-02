<script lang="ts">
import type { DisponibilidadSandbox as Disponibilidad } from '../../shared/api';
import { api as apiModulo } from '../api';

/** Una sola consulta por sesión para todas las tarjetas (si falla, se vuelve a intentar). */
let consulta: Promise<Disponibilidad> | null = null;
function disponibilidad(): Promise<Disponibilidad> {
  consulta ??= apiModulo()
    .sandbox.disponibilidad()
    .catch((): Disponibilidad => {
      consulta = null;
      return { disponible: false, motivo: 'no-activada' };
    });
  return consulta;
}
</script>

<script setup lang="ts">
import { ChevronDown, CubeOutline, Warning } from '@vicons/ionicons5';
import { NButton, NIcon, NSwitch, useDialog } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { DisponibilidadSandbox, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/**
 * «Abrir en Windows Sandbox» (G5c): la carpeta del proyecto en SOLO LECTURA dentro de una máquina
 * desechable, sin otras carpetas y con la red apagada salvo que se active (con aviso). Si Windows
 * Sandbox no existe en el equipo se explica por qué; nunca se ofrece activarlo.
 */
const props = defineProps<{ sitio: Sitio }>();

const t = textos.sandbox;
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const estado = ref<DisponibilidadSandbox | null>(null);
onMounted(() => void disponibilidad().then((d) => (estado.value = d)));

const abierto = ref(false);
const idPanel = computed(() => `sandbox-${props.sitio.id}`);
const red = ref(false);
const vista = ref<string | null>(null);
watch(red, () => (vista.value = null));

const resumen = computed(() =>
  estado.value === null ? '' : estado.value.disponible ? t.resumen : t.noDisponible,
);
const motivo = computed(() => {
  const m = estado.value?.motivo;
  return m ? t.motivos[m] : '';
});

function verConfiguracion(): void {
  if (vista.value !== null) {
    vista.value = null;
    return;
  }
  void ejecutar('vista', async () => {
    vista.value = await api().sandbox.vistaPrevia(props.sitio.id, red.value);
  });
}

function abrir(): void {
  const conRed = red.value;
  dialog.warning({
    title: t.confirmarTitulo,
    content: `${t.confirmarTexto(props.sitio.nombre || props.sitio.dominio)} ${conRed ? t.confirmarConRed : t.confirmarSinRed}`,
    positiveText: t.abrir,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => {
      void ejecutar('abrir', () => api().sandbox.abrir(props.sitio.id, conRed, true), {
        exito: t.abriendo,
      });
    },
  });
}
</script>

<template>
  <div class="sandbox">
    <div class="cabeza">
      <span class="etiqueta">{{ t.etiqueta }}</span>
      <div class="detalle">
        <span class="tenue">{{ resumen }}</span>
        <NButton
          v-if="estado"
          text
          size="tiny"
          type="primary"
          class="desplegar"
          :aria-expanded="abierto"
          :aria-controls="idPanel"
          @click="abierto = !abierto"
        >
          {{ abierto ? t.ocultar : t.mostrar }}
          <NIcon class="chevron" :class="{ girado: abierto }" aria-hidden="true"
            ><ChevronDown
          /></NIcon>
        </NButton>
      </div>
    </div>

    <div v-if="abierto && estado" :id="idPanel" class="panel">
      <template v-if="estado.disponible">
        <small class="tenue">{{ t.explicacion }} {{ t.dondeEsta }}</small>
        <label class="fila">
          <NSwitch v-model:value="red" size="small" :aria-label="t.red" />
          <span class="nombre">{{ t.red }}</span>
        </label>
        <small v-if="red" class="aviso" role="note" data-testid="sandbox-aviso-red">
          <NIcon aria-hidden="true"><Warning /></NIcon> {{ t.avisoRed }}
        </small>
        <pre v-if="vista !== null" class="wsb" data-testid="sandbox-vista">{{ vista }}</pre>
        <div class="acciones">
          <NButton
            size="small"
            type="primary"
            :loading="ocupado('abrir')"
            data-testid="sandbox-abrir"
            @click="abrir"
          >
            <template #icon
              ><NIcon><CubeOutline /></NIcon
            ></template>
            {{ t.abrir }}
          </NButton>
          <NButton size="small" secondary :loading="ocupado('vista')" @click="verConfiguracion">
            {{ vista === null ? t.verConfiguracion : t.ocultarConfiguracion }}
          </NButton>
        </div>
      </template>
      <small v-else class="tenue" role="note" data-testid="sandbox-motivo">{{ motivo }}</small>
    </div>
  </div>
</template>

<style scoped>
.sandbox {
  font-size: var(--wc-texto-sm);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
}
.etiqueta {
  font-weight: 500;
  color: var(--wc-texto-secundario);
  flex: none;
}
.detalle {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  min-width: 0;
  flex: 1;
}
.tenue {
  color: var(--wc-texto-secundario);
}
.desplegar {
  font-size: var(--wc-texto-xs);
}
.chevron {
  margin-left: var(--wc-esp-1);
  transition: transform 0.15s ease;
}
.chevron.girado {
  transform: rotate(180deg);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  /* El mismo fondo que los paneles de PHP y Nginx de la tarjeta. */
  background: rgba(128, 128, 128, 0.06);
}
.fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.nombre {
  font-weight: 500;
  cursor: pointer;
}
.aviso {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  color: var(--texto-aviso);
  font-weight: 500;
}
.aviso .n-icon {
  flex: none;
  margin-top: 2px;
}
.wsb {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  max-height: 220px;
  overflow: auto;
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre;
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-1);
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>
