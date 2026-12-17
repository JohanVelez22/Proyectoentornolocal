<script setup lang="ts">
import {
  ChevronDownOutline,
  ColorPaletteOutline,
  ContrastOutline,
  MoonOutline,
  Star,
  StarOutline,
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
 * Cambio rápido de tema en la barra superior: seguir al sistema, WolfCore claro y WolfCore oscuro
 * (siempre), los favoritos, los que el usuario eligió para cada modo y «Más temas…», que abre la
 * galería de Ajustes › Apariencia. P4b: cada tema lleva una estrella para marcarlo (hasta 6).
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

const tf = textos.p4.temas;

async function alternarFavorito(id: IdTema): Promise<void> {
  try {
    await preferencias.alternarFavorito(id);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}

/** Nombre del tema con su estrella: marcarla no cambia de tema ni cierra el menú. */
function etiquetaConEstrella(id: IdTema) {
  return () => {
    const marcado = preferencias.temasFavoritos.includes(id);
    const lleno = !marcado && preferencias.favoritosLlenos;
    const rotulo = marcado ? tf.quitar : lleno ? tf.lleno : tf.marcar;
    const alternar = (e: Event): void => {
      e.stopPropagation();
      e.preventDefault();
      if (!lleno) void alternarFavorito(id);
    };
    return h('span', { style: 'display:flex;align-items:center;gap:var(--wc-esp-3);width:100%' }, [
      h('span', { style: 'flex:1' }, nombreTema(id)),
      h(
        'span',
        {
          role: 'button',
          tabindex: 0,
          'aria-pressed': marcado,
          'aria-disabled': lleno,
          'aria-label': `${rotulo}: ${nombreTema(id)}`,
          title: rotulo,
          'data-testid': `tema-favorito-${id}`,
          style: `display:inline-flex;padding:var(--wc-esp-1);border-radius:var(--wc-radio-sm);cursor:${lleno ? 'default' : 'pointer'};opacity:${lleno ? 0.4 : 1};color:${marcado ? 'var(--acento)' : 'inherit'}`,
          onClick: alternar,
          onKeydown: (e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') alternar(e);
          },
        },
        [h(NIcon, { size: 16 }, { default: () => h(marcado ? Star : StarOutline) })],
      ),
    ]);
  };
}

const opciones = computed(() => {
  const claro: IdTema = preferencias.temaSistemaClaro;
  const oscuro: IdTema = preferencias.temaSistemaOscuro;
  const fijo = preferencias.tema;
  // En el asistente de primeros pasos el menú es el de siempre (sin estrellas).
  const etiqueta = (id: IdTema) => (props.etiquetado ? nombreTema(id) : etiquetaConEstrella(id));
  const tema = (id: IdTema) => ({ key: id as string, label: etiqueta(id), icon: iconoDe(id) });
  // Los dos de WolfCore están siempre, aunque se hayan elegido otros para el modo claro y el oscuro.
  // Después, los favoritos en el orden en que se marcaron y los demás, sin repetir.
  const favoritos: IdTema[] = props.etiquetado ? [] : [...preferencias.temasFavoritos];
  const resto: IdTema[] = [claro, oscuro];
  // Un tema fijo que no es ninguno de los dos también se ve (marcado) en la lista.
  if (fijo !== 'sistema') resto.push(fijo);
  const ids = [...new Set<IdTema>(['claro', 'oscuro', ...favoritos, ...resto])];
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
    <NButton v-if="etiquetado" ghost class="etiquetado" data-selector-tema>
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
