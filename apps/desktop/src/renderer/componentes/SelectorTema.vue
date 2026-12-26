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
import EstrellaTema from './EstrellaTema.vue';
import MenuDesplegable from './MenuDesplegable.vue';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias, type TemaUi } from '../stores/preferencias';
import { nombreTema } from '../utilidades/nombreTema';

/**
 * Cambio rápido de tema en la barra superior: seguir al sistema, los favoritos (hasta cinco; de
 * entrada, WolfCore claro y oscuro), el que está en uso aunque no lo sea y «Más temas…», que abre la
 * galería de Ajustes › Apariencia. Cada tema lleva su estrella para marcarlo o quitarlo.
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

/** Nombre del tema con su estrella: marcarla no cambia de tema ni cierra el menú. */
const etiquetaConEstrella = (id: IdTema) => () =>
  h('span', { style: 'display:flex;align-items:center;gap:var(--wc-esp-3);width:100%' }, [
    h('span', { style: 'flex:1' }, nombreTema(id)),
    h(EstrellaTema, { tema: id }),
  ]);

const opciones = computed(() => {
  const claro: IdTema = preferencias.temaSistemaClaro;
  const oscuro: IdTema = preferencias.temaSistemaOscuro;
  const fijo = preferencias.tema;
  // En el asistente de primeros pasos el menú es el de siempre (sin estrellas).
  const etiqueta = (id: IdTema) => (props.etiquetado ? nombreTema(id) : etiquetaConEstrella(id));
  const tema = (id: IdTema) => ({ key: id as string, label: etiqueta(id), icon: iconoDe(id) });
  // En el asistente, los dos de WolfCore y los del sistema; en la barra, los favoritos elegidos.
  const base: IdTema[] = props.etiquetado
    ? ['claro', 'oscuro', claro, oscuro]
    : [...preferencias.temasFavoritos];
  // Un tema fijo que no es ninguno de ellos también se ve (marcado) en la lista.
  const ids = [...new Set<IdTema>(fijo === 'sistema' ? base : [...base, fijo])];
  const lista: Record<string, unknown>[] = [
    { key: 'sistema', label: textos.temasUi.modoSistema, icon: iconoDe('sistema') },
    ...ids.map(tema),
  ];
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
    <NButton v-if="etiquetado" ghost class="wc-boton-herramienta etiquetado" data-selector-tema>
      <template #icon>
        <NIcon><component :is="icono(actual)" /></NIcon>
      </template>
      {{ nombreActual }}
      <NIcon class="flecha" aria-hidden="true"><ChevronDownOutline /></NIcon>
    </NButton>
    <NButton
      v-else
      ghost
      size="small"
      class="wc-boton-herramienta wc-boton-cabecera"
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
