<script setup lang="ts">
/**
 * «El proyecto pide Python 3.12, que no está instalado» con su «Instalar» al lado: busca en el
 * catálogo la versión más nueva que cumple lo pedido (solo con huella oficial), la instala con
 * su avance y avisa al terminar para que la tarjeta vuelva a mirar. Sin una versión con huella,
 * lleva a Servicios › Versiones de ese lenguaje.
 */
import { Warning } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import type { RuntimeFaltante } from '@pel/core';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api';
import { textos } from '../i18n';
import { useServicios } from '../stores/servicios';
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import { nombreServicio } from '../utilidades/aperturaSitio';
import { mensajeDeError } from '../utilidades/errores';
import { destinoVersion } from '../utilidades/foco';

const props = defineProps<{ faltante: RuntimeFaltante }>();
const emit = defineEmits<{ instalado: [] }>();

const t = textos.r19.abre;
const router = useRouter();
const servicios = useServicios();

const nombre = computed(() => nombreServicio(props.faltante.tipo));
const texto = computed(() =>
  props.faltante.usa
    ? t.faltaUsa(nombre.value, props.faltante.pide, props.faltante.usa)
    : t.faltaVersion(nombre.value, props.faltante.pide),
);

const version = ref<string | null>(null);
const instalando = ref(false);
const sinVersion = ref(false);
const error = ref<string | null>(null);

const porcentaje = computed(() => {
  if (!instalando.value || !version.value) return null;
  const p = servicios
    .progresoDe(props.faltante.tipo)
    .find((x) => x.version === version.value && x.fase !== 'listo' && x.fase !== 'error');
  return p ? Math.round(p.porcentaje) : null;
});

async function instalar(): Promise<void> {
  if (instalando.value) return;
  instalando.value = true;
  error.value = null;
  sinVersion.value = false;
  try {
    version.value = await api().runtimes.paraInstalar(props.faltante.tipo, props.faltante.pide);
    if (!version.value) {
      sinVersion.value = true;
      return;
    }
    await api().instalador.instalar({ servicio: props.faltante.tipo, version: version.value });
    await servicios.cargarInstalados(props.faltante.tipo).catch(() => undefined);
    emit('instalado');
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    instalando.value = false;
  }
}

function elegirOtra(): void {
  void router.push(destinoVersion(props.faltante.tipo, null));
}
</script>

<template>
  <li class="faltante" :data-falta="faltante.tipo">
    <NIcon class="icono" aria-hidden="true"><Warning /></NIcon>
    <span class="texto">
      {{ texto }}
      <span v-if="sinVersion" class="detalle">{{ t.sinVersion(nombre, faltante.pide) }}</span>
      <span v-if="error" class="detalle fallo" role="alert">{{ error }}</span>
    </span>
    <BotonPedirAyuda
      v-if="error && !instalando"
      class="boton"
      data-ayuda-runtime
      :error="error"
      :herramienta="`${textos.nav.proyectos} · ${texto}`"
      size="tiny"
    />
    <NButton v-if="sinVersion" size="tiny" type="info" ghost class="boton" @click="elegirOtra">{{
      textos.nav.servicios
    }}</NButton>
    <NButton
      v-else
      size="tiny"
      type="success"
      ghost
      class="boton"
      data-instalar-runtime
      :loading="instalando"
      :disabled="instalando"
      @click="instalar"
    >
      {{
        instalando
          ? porcentaje !== null
            ? `${t.instalando} ${porcentaje} %`
            : t.instalando
          : `${t.instalar} ${nombre}`
      }}
    </NButton>
  </li>
</template>

<style scoped>
.faltante {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  list-style: none;
}
.icono {
  flex: none;
  color: var(--wc-etiqueta-aviso);
}
/* El botón va justo después del aviso (no al otro extremo de la tarjeta). */
.texto {
  flex: 0 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.detalle {
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.fallo {
  color: var(--wc-etiqueta-error);
  opacity: 1;
}
.boton {
  flex: none;
}
/* Aire entre el aviso y su botón: no se leen pegados. */
.texto + .boton {
  margin-inline-start: var(--wc-esp-2);
}
</style>
