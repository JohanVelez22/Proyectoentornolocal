<script setup lang="ts">
import { LanguageOutline } from '@vicons/ionicons5';
import { NButton, NIcon, useNotification } from 'naive-ui';
import { computed, h } from 'vue';
import { mensajeDeError } from '../composables/useAccion';
import {
  IDIOMAS,
  diccionarios,
  esIdiomaParcial,
  fuentes,
  idioma,
  textos,
  type Idioma,
} from '../i18n';
import { porcentajeTraducido } from '../utilidades/coberturaIdioma';
import { formatoPorcentaje } from '../utilidades/metricas';
import { rellenar } from '../utilidades/equipo';
import { usePreferencias } from '../stores/preferencias';
import Desplegable from './Desplegable.vue';
import MenuDesplegable from './MenuDesplegable.vue';

/**
 * Idioma de la interfaz (registro IDIOMAS): botón con menú (barra superior), lista (Ajustes) o
 * desplegable (primeros pasos: el idioma ya viene del sistema, así que no ocupa la pantalla).
 * Cada idioma va con su nombre nativo; solo los seis de traducción parcial llevan además el aviso
 * «Traducción parcial» en el idioma activo y, al pasar el cursor, en el propio. (Ya no hay una
 * etiqueta para los que sí están completos.)
 */
defineProps<{ compacto?: boolean; desplegable?: boolean }>();

const t = textos.preferencias;
const preferencias = usePreferencias();
const notification = useNotification();

/** Aviso de un idioma parcial, en el idioma activo; '' en todos los demás. */
const avisoDe = (i: Idioma): string => (esIdiomaParcial(i) ? t.traduccionParcial : '');
/** Porcentaje traducido de cada idioma parcial, calculado una vez (I-02). */
const cobertura = new Map<Idioma, number>();
const porcentaje = (i: Idioma): number => {
  if (!cobertura.has(i)) cobertura.set(i, porcentajeTraducido(diccionarios.es, fuentes[i]));
  return cobertura.get(i)!;
};
/**
 * `title` de un idioma parcial: el aviso en el propio idioma y, en el activo, cuánto está traducido
 * y que lo que falte sale en inglés (QA 0.2.2, I-02).
 */
const avisoPropio = (i: Idioma): string =>
  esIdiomaParcial(i)
    ? `${diccionarios[i].preferencias.traduccionParcial} · ${rellenar(
        textos.qa022.idioma.parcialDetalle,
        { porcentaje: formatoPorcentaje(porcentaje(i)) },
      )}`
    : '';

const opciones = computed(() =>
  IDIOMAS.map((i) => ({
    key: i.id,
    // `lang` hace que el sistema elija la fuente correcta (chino y japonés comparten caracteres).
    props: { lang: i.id, title: avisoPropio(i.id) || undefined },
    label: () => [
      h('span', { class: 'idioma-nombre' }, i.nombreNativo),
      avisoDe(i.id)
        ? h('span', { class: 'idioma-aviso', lang: idioma.value }, avisoDe(i.id))
        : null,
    ],
  })),
);

/** Opciones del desplegable: nombre nativo y, en los parciales, el aviso en el idioma activo. */
const opcionesSelect = computed(() =>
  IDIOMAS.map((i) => ({
    value: i.id,
    label: avisoDe(i.id) ? `${i.nombreNativo} · ${avisoDe(i.id)}` : i.nombreNativo,
  })),
);

async function elegir(i: Idioma): Promise<void> {
  if (i === idioma.value) return;
  try {
    await preferencias.cambiarIdioma(i);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}
</script>

<template>
  <MenuDesplegable
    v-if="compacto"
    alinear-fin
    trigger="click"
    :options="opciones"
    :value="idioma"
    @select="(k: Idioma) => elegir(k)"
  >
    <NButton
      quaternary
      class="wc-boton-neutro"
      size="small"
      :aria-label="textos.barra.idioma"
      :title="textos.barra.idioma"
    >
      <template #icon>
        <NIcon><LanguageOutline /></NIcon>
      </template>
      <span class="codigo">{{ idioma.toUpperCase() }}</span>
    </NButton>
  </MenuDesplegable>
  <Desplegable
    v-else-if="desplegable"
    :value="idioma"
    :options="opcionesSelect"
    :aria-label="t.idioma"
    data-testid="idioma-desplegable"
    @update:value="(k: Idioma) => elegir(k)"
  />
  <div v-else class="lista" role="radiogroup" :aria-label="t.idioma">
    <button
      v-for="i in IDIOMAS"
      :key="i.id"
      type="button"
      role="radio"
      class="opcion"
      :class="{ activo: i.id === idioma }"
      :aria-checked="i.id === idioma"
      :lang="i.id"
      :title="avisoPropio(i.id) || undefined"
      :data-testid="`idioma-${i.id}`"
      @click="elegir(i.id)"
    >
      <span class="nombre">{{ i.nombreNativo }}</span>
      <span v-if="avisoDe(i.id)" class="aviso" :lang="idioma">{{ avisoDe(i.id) }}</span>
    </button>
  </div>
</template>

<style scoped>
.codigo {
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
  gap: var(--wc-esp-2);
  width: 100%;
}

.opcion {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 0;
  /* Misma altura con o sin «Traducción parcial»: la cuadrícula no alterna tarjetas de dos alturas. */
  min-height: 56px;
  padding: var(--wc-esp-1) var(--wc-esp-3);
  text-align: start;
  color: inherit;
  font: inherit;
  background: transparent;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  cursor: pointer;
}

.opcion:hover {
  background: rgba(var(--acento-rgb, 99, 102, 241), 0.08);
}

.opcion.activo {
  border-color: var(--acento);
  background: rgba(var(--acento-rgb, 99, 102, 241), 0.14);
}

.opcion:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}

.nombre {
  font-weight: 500;
  line-height: var(--wc-interlineado-compacto);
}
.opcion.activo .nombre {
  font-weight: 600;
}

.opcion[lang='ja'] .nombre {
  font-family: 'Yu Gothic UI', 'Yu Gothic', sans-serif;
}
.opcion[lang='zh'] .nombre {
  font-family: 'Microsoft YaHei', sans-serif;
}
.opcion[lang='ko'] .nombre {
  font-family: 'Malgun Gothic', sans-serif;
}
.opcion[lang='hi'] .nombre {
  font-family: 'Nirmala UI', sans-serif;
}
.opcion[lang='th'] .nombre {
  font-family: 'Leelawadee UI', sans-serif;
}

.aviso {
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado-compacto);
  color: var(--wc-texto-secundario);
}
</style>

<style>
/* Las etiquetas del menú las pinta Naive fuera de este componente: sin `scoped`. */
.idioma-nombre {
  font-weight: 600;
}

/* La opción de Naive tiene altura fija: con el aviso debajo del nombre hay que dejarla crecer. */
.n-dropdown-option:has(.idioma-aviso) .n-dropdown-option-body {
  height: auto;
  padding-block: var(--wc-esp-1);
  line-height: var(--wc-interlineado-compacto);
}

/* Cada nombre nativo con una fuente propia de su escritura, incluso fuera de su idioma. */
.n-dropdown-option[lang='ja'] .idioma-nombre {
  font-family: 'Yu Gothic UI', 'Yu Gothic', sans-serif;
}
.n-dropdown-option[lang='zh'] .idioma-nombre {
  font-family: 'Microsoft YaHei', sans-serif;
}
.n-dropdown-option[lang='ko'] .idioma-nombre {
  font-family: 'Malgun Gothic', sans-serif;
}
.n-dropdown-option[lang='hi'] .idioma-nombre {
  font-family: 'Nirmala UI', sans-serif;
}
.n-dropdown-option[lang='th'] .idioma-nombre {
  font-family: 'Leelawadee UI', sans-serif;
}

.idioma-aviso {
  display: block;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado-compacto);
  color: var(--wc-texto-secundario);
}
</style>
