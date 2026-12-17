<script setup lang="ts">
import { CameraOutline } from '@vicons/ionicons5';
import TituloSeccion from './TituloSeccion.vue';
import {
  NButton,
  NCard,
  NRadioButton,
  NRadioGroup,
  NSkeleton,
  NSwitch,
  useMessage,
} from 'naive-ui';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { ATAJO_CAPTURA_POR_DEFECTO, type FormatoCaptura } from '@pel/core';
import type { EstadoCapturaUi } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { atajoDePulsacion } from '../utilidades/atajo';

/**
 * Captura de pantalla (D35). El atajo global NO se registra hasta que el usuario lo activa aquí:
 * si otro programa ya lo usa, no se pisa y se avisa. El permiso de grabación de pantalla de
 * macOS se pide la primera vez que se captura.
 */
const t = textos.captura.ajustes;
const { ejecutar } = useAccion();
const message = useMessage();

const estado = ref<EstadoCapturaUi | null>(null);
const errorCarga = ref<string | null>(null);
const grabando = ref(false);
const aviso = ref<string | null>(null);

async function cargar(): Promise<void> {
  try {
    estado.value = await api().captura.leer();
    errorCarga.value = null;
    aviso.value = estado.value.atajoOcupado ? t.ocupadoInicio : null;
  } catch (e) {
    errorCarga.value = mensajeDeError(e);
  }
}

/** Guarda un cambio; si el atajo está ocupado no se guarda nada y se explica. */
async function guardar(cambios: {
  atajo?: string | null;
  formato?: FormatoCaptura;
}): Promise<void> {
  const r = await ejecutar('captura', () => api().captura.guardarConfig(cambios));
  if (!r) return;
  if (!r.atajo.ok) {
    aviso.value = t.ocupado(cambios.atajo ?? '');
    return;
  }
  aviso.value = null;
  if (cambios.atajo !== undefined) {
    message.success(cambios.atajo ? t.activado(cambios.atajo) : t.desactivado);
  } else {
    message.success(t.formatoGuardado);
  }
  await cargar();
}

function alternar(activo: boolean): void {
  grabando.value = false;
  void guardar({ atajo: activo ? ATAJO_CAPTURA_POR_DEFECTO : null });
}

function alPulsar(e: KeyboardEvent): void {
  if (!grabando.value) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.key === 'Escape') {
    grabando.value = false;
    return;
  }
  const atajo = atajoDePulsacion(e);
  if (!atajo) return;
  grabando.value = false;
  void guardar({ atajo });
}

onMounted(() => {
  void cargar();
  window.addEventListener('keydown', alPulsar, true);
});
onBeforeUnmount(() => window.removeEventListener('keydown', alPulsar, true));
</script>

<template>
  <section id="ajustes-captura" class="seccion-ajustes" data-foco="captura">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="CameraOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <span v-if="errorCarga && !estado" class="ayuda error">{{ errorCarga }}</span>
      <NSkeleton v-else-if="!estado" text :width="200" />
      <template v-else>
        <div class="fila-opcion">
          <span class="nombre">{{ t.activar }}</span>
          <NSwitch
            :value="estado.config.atajo !== null"
            :aria-label="t.activar"
            :disabled="!estado.sistema.disponible"
            @update:value="alternar"
          />
        </div>
        <small class="ayuda">{{ t.activarAyuda }}</small>
        <div v-if="estado.config.atajo !== null" class="fila-opcion">
          <span class="nombre">{{ t.atajo }}</span>
          <span class="atajo">
            <kbd>{{ grabando ? t.grabando : estado.config.atajo }}</kbd>
            <NButton size="small" type="info" ghost @click="grabando = !grabando">
              {{ t.grabar }}
            </NButton>
          </span>
        </div>
        <small v-if="grabando" class="ayuda">{{ t.grabandoAyuda }}</small>
        <div class="fila-opcion">
          <span class="nombre">{{ t.formato }}</span>
          <NRadioGroup
            :value="estado.config.formato"
            size="small"
            @update:value="(f: FormatoCaptura) => void guardar({ formato: f })"
          >
            <NRadioButton value="png">PNG</NRadioButton>
            <NRadioButton value="jpg">JPG</NRadioButton>
          </NRadioGroup>
        </div>
        <p v-if="aviso" class="ayuda error" role="alert">{{ aviso }}</p>
        <small v-if="estado.sistema.permiso !== 'no_aplica'" class="ayuda">{{
          t.sinPermiso
        }}</small>
      </template>
    </NCard>
  </section>
</template>

<style scoped>
/* Tarjeta, ayuda y filas de opción: sistema común de Ajustes (Ajustes.vue). */
.fila-opcion + .ayuda {
  margin-top: calc(var(--wc-esp-2) * -1);
  padding-bottom: var(--wc-esp-2);
}
.atajo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
kbd {
  padding: 2px var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--wc-borde);
  background: var(--wc-superficie-hundida);
  font: var(--wc-texto-xs) var(--fuente-mono);
}
</style>
