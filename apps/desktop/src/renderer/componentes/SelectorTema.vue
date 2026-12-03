<script setup lang="ts">
import {
  ChevronDownOutline,
  ColorPaletteOutline,
  ContrastOutline,
  MoonOutline,
  SunnyOutline,
} from '@vicons/ionicons5';
import { temaEsOscuro, type IdTema } from '@pel/core';
import { NButton, NIcon, useNotification, useOsTheme } from 'naive-ui';
import { computed, h, type Component } from 'vue';
import { useRouter } from 'vue-router';
import MenuDesplegable from './MenuDesplegable.vue';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias, type TemaUi } from '../stores/preferencias';
import { nombreTema } from '../utilidades/nombreTema';

/**
 * Cambio rápido de tema en la barra superior: seguir al sistema, el tema claro o el oscuro que el
 * usuario eligió para cada modo, y «Más temas…», que abre la galería de Ajustes › Apariencia.
 */
/**
 * `compacto` se conserva por compatibilidad con la barra superior (siempre es el botón).
 * `etiquetado`: botón con el nombre del tema actual (el asistente de primeros pasos), sin «Más
 * temas…», que llevaría a Ajustes por detrás del asistente.
 */
const props = defineProps<{ compacto?: boolean; etiquetado?: boolean }>();

const t = textos.preferencias;
const preferencias = usePreferencias();
const notification = useNotification();
const osTheme = useOsTheme();
const router = useRouter();

const icono = (k: TemaUi): Component =>
  k === 'sistema' ? ContrastOutline : temaEsOscuro(k) ? MoonOutline : SunnyOutline;
const iconoDe = (k: TemaUi) => () => h(NIcon, null, { default: () => h(icono(k)) });

const opciones = computed(() => {
  const claro: IdTema = preferencias.temaSistemaClaro;
  const oscuro: IdTema = preferencias.temaSistemaOscuro;
  const fijo = preferencias.tema;
  const lista = [
    { key: 'sistema', label: textos.temasUi.modoSistema, icon: iconoDe('sistema') },
    { key: claro, label: nombreTema(claro), icon: iconoDe(claro) },
    { key: oscuro, label: nombreTema(oscuro), icon: iconoDe(oscuro) },
  ];
  // Un tema fijo que no es ninguno de los dos también se ve (marcado) en la lista.
  if (fijo !== 'sistema' && fijo !== claro && fijo !== oscuro) {
    lista.push({ key: fijo, label: nombreTema(fijo), icon: iconoDe(fijo) });
  }
  if (props.etiquetado) return lista;
  return [
    ...lista,
    { type: 'divider', key: 'separador' },
    {
      key: 'mas',
      label: textos.temasUi.masTemas,
      icon: () => h(NIcon, null, { default: () => h(ColorPaletteOutline) }),
    },
  ];
});

const actual = computed<TemaUi>(() =>
  preferencias.tema === 'sistema' ? 'sistema' : preferencias.temaActivo(osTheme.value === 'dark'),
);

const nombreActual = computed(() =>
  actual.value === 'sistema' ? textos.temasUi.modoSistema : nombreTema(actual.value),
);

async function elegir(k: string): Promise<void> {
  if (k === 'mas') {
    await router.push({ name: 'ajustes', query: { foco: 'apariencia' } });
    return;
  }
  try {
    await preferencias.cambiarTema(k as TemaUi);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}
</script>

<template>
  <!-- En el asistente (un diálogo) el menú va al body: dentro del diálogo quedaba recortado. -->
  <MenuDesplegable
    trigger="click"
    :options="opciones"
    :value="actual"
    :to="etiquetado ? 'body' : undefined"
    @select="elegir"
  >
    <NButton v-if="etiquetado" secondary class="etiquetado" data-selector-tema>
      <template #icon>
        <NIcon><component :is="icono(actual)" /></NIcon>
      </template>
      {{ nombreActual }}
      <NIcon class="flecha" aria-hidden="true"><ChevronDownOutline /></NIcon>
    </NButton>
    <NButton
      v-else
      quaternary
      circle
      size="small"
      :aria-label="textos.barra.tema"
      :title="textos.barra.tema"
      data-selector-tema
    >
      <template #icon>
        <NIcon><component :is="icono(actual)" /></NIcon>
      </template>
    </NButton>
  </MenuDesplegable>
</template>

<style scoped>
/* Ancho de su contenido, alineado a la izquierda como el resto de campos del asistente. */
.etiquetado {
  align-self: flex-start;
}
.flecha {
  margin-left: var(--wc-esp-2);
}
</style>
