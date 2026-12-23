<script setup lang="ts">
/**
 * Envoltorio de `NSelect` que siempre abre el menú hacia abajo y, como los desplegables de
 * WolfCore System (ronda usuario), **busca al escribir**:
 * - el valor elegido se sigue viendo y basta con teclear para filtrar, sin borrarlo antes;
 * - no distingue mayúsculas ni tildes;
 * - primero salen las opciones que EMPIEZAN por lo escrito (o alguna de sus palabras): con «p»,
 *   Python va antes que Apache;
 * - si nada coincide, lo dice: «No se encontraron resultados para «x»».
 * Quien no quiera búsqueda pasa `:filterable="false"`; un `filter` o un `#empty` propios mandan.
 *
 * El menú abre hacia abajo con la altura que quepa (`height` del menú interno). Si abajo no
 * caben ni unas pocas opciones (un campo al pie de la ventana, como «Archivos en los que fijarse»)
 * y arriba hay más sitio, abre hacia arriba: antes se quedaba en tres opciones y media.
 */
import { NSelect, type SelectGroupOption, type SelectOption, type SelectProps } from 'naive-ui';
import { computed, ref, useSlots } from 'vue';
import { textos } from '../i18n';
import { coincideBusqueda, ordenarPorBusqueda } from '../utilidades/busquedaDesplegable';

defineOptions({ inheritAttrs: false });

/**
 * `options` y `filterable` son props (no `$attrs`): `$attrs` no es reactivo para un `computed`, y
 * unas opciones que llegan después (los modelos del Lobo) se quedaban en la lista inicial.
 * `filterable` sin pasar queda `undefined` (no `false`): así «buscar» es lo predeterminado.
 */
const props = withDefaults(
  defineProps<{ options?: (SelectOption | SelectGroupOption)[]; filterable?: boolean }>(),
  { options: undefined, filterable: undefined },
);
const slots = useSlots();

/** Altura máxima habitual del menú de Naive (px). */
const ALTURA_MAXIMA = 272;
/** Menos que esto no se acorta: el menú seguiría siendo inútil. */
const ALTURA_MINIMA = 96;
/** Margen con el borde de la ventana (px). */
const MARGEN = 12;

const campo = ref<InstanceType<typeof NSelect> | null>(null);
const altura = ref(ALTURA_MAXIMA);
/** Abajo salvo que no quepa y arriba sí. */
const colocacion = ref<'bottom-start' | 'top-start'>('bottom-start');
/** Con menos sitio que esto abajo, se mira si arriba cabe más. */
const COMODA = 200;
/** Lo que la persona está escribiendo en el campo (vacío con el menú cerrado). */
const patron = ref('');

function medir(): void {
  const el = campo.value?.$el as HTMLElement | undefined;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const abajo = window.innerHeight - r.bottom - MARGEN;
  const arriba = r.top - MARGEN;
  const sube = abajo < COMODA && arriba > abajo;
  colocacion.value = sube ? 'top-start' : 'bottom-start';
  const libre = sube ? arriba : abajo;
  altura.value = Math.max(ALTURA_MINIMA, Math.min(ALTURA_MAXIMA, Math.floor(libre)));
}

function alAbrir(abierto: boolean): void {
  if (abierto) medir();
  else patron.value = '';
}

const sobreescrituras = computed<NonNullable<SelectProps['themeOverrides']>>(() => ({
  peers: { InternalSelectMenu: { height: `${altura.value}px` } },
}));

/** Con búsqueda salvo que se pida lo contrario (`:filterable="false"`). */
const buscable = computed(() => props.filterable !== false);

/** Las opciones de quien lo usa, con las que empiezan por lo escrito delante. */
const opciones = computed(() => {
  const o = props.options;
  return o && buscable.value ? ordenarPorBusqueda(o as SelectOption[], patron.value) : o;
});

const filtrar = (p: string, o: SelectOption): boolean => coincideBusqueda(p, o);
</script>

<template>
  <NSelect
    ref="campo"
    :filterable="buscable"
    :filter="filtrar"
    v-bind="$attrs"
    :options="opciones"
    :placement="colocacion"
    :theme-overrides="sobreescrituras"
    @update:show="alAbrir"
    @search="(p: string) => (patron = p)"
  >
    <template v-for="(_, nombre) in slots" :key="nombre" #[nombre]="datos">
      <slot :name="nombre" v-bind="datos ?? {}" />
    </template>
    <template v-if="!slots['empty'] && patron" #empty>
      <span class="sin-resultados" role="status">{{
        textos.app.desplegableSinResultados(patron)
      }}</span>
    </template>
  </NSelect>
</template>

<style scoped>
.sin-resultados {
  display: block;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
</style>
