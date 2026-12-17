<script setup lang="ts">
import { ChevronDown, Flash } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInputNumber, NSwitch } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { usaPhp } from '../utilidades/sitios';

/**
 * Arranque bajo demanda del proyecto (G3c): «Encender al abrir el proyecto» y «Apagar tras N
 * minutos sin uso». Solo se apaga lo que se encendió así; lo que el usuario enciende o detiene
 * a mano, y los servicios externos, no se tocan.
 */
const props = defineProps<{ sitio: Sitio }>();

const t = textos.bajoDemanda;
const MIN = 5;
const MAX = 1440;
const POR_DEFECTO = 30;
const { ejecutar, ocupado } = useAccion();

const abierto = ref(false);
const idPanel = computed(() => `bajo-demanda-${props.sitio.id}`);
const alAbrir = ref(false);
const apagar = ref(false);
const minutos = ref(POR_DEFECTO);

function desdeSitio(): void {
  const b = props.sitio.bajoDemanda;
  alAbrir.value = b?.alAbrir ?? false;
  apagar.value = (b?.apagarTrasMin ?? null) !== null;
  minutos.value = b?.apagarTrasMin ?? POR_DEFECTO;
}
desdeSitio();
// Solo cuando cambia lo guardado (no cada vez que llega otro objeto del sitio con lo mismo).
watch(() => JSON.stringify(props.sitio.bajoDemanda ?? null), desdeSitio);

const datos = computed(() => ({
  alAbrir: alAbrir.value,
  apagarTrasMin: alAbrir.value && apagar.value ? minutos.value : null,
}));
const cambiado = computed(() => {
  const b = props.sitio.bajoDemanda;
  return (
    JSON.stringify(datos.value) !==
    JSON.stringify({ alAbrir: b?.alAbrir ?? false, apagarTrasMin: b?.apagarTrasMin ?? null })
  );
});
const resumen = computed(() => {
  const b = props.sitio.bajoDemanda;
  if (!b?.alAbrir) return t.aMano;
  return b.apagarTrasMin === null ? t.alAbrirResumen : t.conApagado(b.apagarTrasMin);
});
const que = computed(() =>
  usaPhp(props.sitio.tipo) && props.sitio.php ? t.queConPhp(props.sitio.php) : t.queSinPhp,
);
/**
 * Mismo criterio que el núcleo (`accesoMedible`): con un vhost manual aplicado o `access_log off`
 * no se sabe si el sitio recibe peticiones, así que Nginx y PHP no se apagan solos.
 */
const sinRegistro = computed(() => {
  const s = props.sitio;
  const manual =
    typeof s.vhostManual === 'string' &&
    s.vhostManual.trim() !== '' &&
    s.vhostDesactivado !== 'manual';
  const reglas = s.vhostDesactivado === 'reglas' ? '' : s.reglasExtra;
  return manual || /\baccess_log\s+off\b/i.test(reglas ?? '');
});

function guardar(): void {
  void ejecutar('guardar', () => api().sitios.bajoDemanda(props.sitio.id, { ...datos.value }), {
    exito: t.guardado,
  });
}
</script>

<template>
  <div class="bajo-demanda">
    <div class="cabeza">
      <span class="etiqueta">{{ t.etiqueta }}</span>
      <div class="detalle">
        <span class="tenue">{{ resumen }}</span>
        <NButton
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

    <div v-if="abierto" :id="idPanel" class="panel">
      <label class="fila">
        <NSwitch v-model:value="alAbrir" size="small" :aria-label="t.alAbrir" />
        <span class="nombre">{{ t.alAbrir }}</span>
      </label>
      <small class="tenue">{{ que }}</small>

      <div class="fila apagar" :class="{ inactiva: !alAbrir }">
        <NCheckbox v-model:checked="apagar" :disabled="!alAbrir">{{ t.apagarTras }}</NCheckbox>
        <NInputNumber
          v-model:value="minutos"
          size="small"
          class="minutos"
          :min="MIN"
          :max="MAX"
          :step="5"
          :disabled="!alAbrir || !apagar"
          :aria-label="t.minutos"
          @update:value="(v: number | null) => (minutos = v ?? POR_DEFECTO)"
        />
        <span>{{ t.minutosSinUso }}</span>
      </div>
      <small class="tenue">{{ t.ayudaApagar }} {{ t.notaBases }}</small>
      <small v-if="sinRegistro" class="aviso" role="note" data-testid="bajo-demanda-sin-registro">
        {{ t.sinRegistro }}
      </small>

      <div class="acciones">
        <NButton
          size="small"
          type="primary"
          :loading="ocupado('guardar')"
          :disabled="!cambiado"
          data-testid="bajo-demanda-guardar"
          @click="guardar"
        >
          <template #icon
            ><NIcon><Flash /></NIcon
          ></template>
          {{ t.guardar }}
        </NButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bajo-demanda {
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
  background: rgba(var(--wc-tinte-rgb), 0.06);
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
.apagar {
  margin-top: var(--wc-esp-1);
}
.aviso {
  color: var(--texto-aviso);
  font-weight: 500;
}
.apagar.inactiva {
  color: var(--wc-texto-secundario);
}
.minutos {
  width: calc(var(--wc-esp-8) * 4);
}
.acciones {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-1);
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>
