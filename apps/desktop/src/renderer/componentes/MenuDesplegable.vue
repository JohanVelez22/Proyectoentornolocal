<script setup lang="ts">
/**
 * Envoltorio de `NDropdown` que abre hacia abajo y SIEMPRE cabe en la ventana.
 *
 * `alinearFin` es la alineación preferida (borde derecho, para botones al final de una tarjeta).
 * Al abrir se mide el disparador: si el menú se saldría por un lado, se alinea al otro (17-dic: el
 * menú de la base de datos de un proyecto se cortaba contra el borde izquierdo); si no cabe
 * debajo, su lista se acorta y se desplaza, y solo con casi nada de sitio se abre hacia arriba.
 */
import { NDropdown, type DropdownProps } from 'naive-ui';
import { getCurrentInstance, ref, watch } from 'vue';
import { colocarMenu, type ColocacionMenu } from '../utilidades/colocarMenu';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{ alinearFin?: boolean; show?: boolean; options?: DropdownProps['options'] }>(),
  { alinearFin: false, show: undefined, options: undefined },
);
const emit = defineEmits<{ 'update:show': [abierto: boolean] }>();

const sitio = ref<ColocacionMenu>({
  colocacion: props.alinearFin ? 'bottom-end' : 'bottom-start',
  alto: null,
});
const yo = getCurrentInstance();

/** El botón que abre el menú: la raíz es un fragmento (texto y comentario vacíos) y va detrás. */
function disparador(): Element | null {
  let n: Node | null = (yo?.proxy?.$el as Node | undefined) ?? null;
  while (n && n.nodeType !== 1) n = n.nextSibling;
  return n as Element | null;
}
function medir(): void {
  const el = disparador();
  if (!el) return;
  sitio.value = colocarMenu(
    el.getBoundingClientRect(),
    { ancho: window.innerWidth, alto: window.innerHeight },
    { alFinal: props.alinearFin, opciones: props.options?.length ?? 0 },
  );
}
function alCambiar(abierto: boolean): void {
  if (abierto) medir();
  emit('update:show', abierto);
}
// Los menús que cargan sus opciones se abren desde fuera, con las opciones ya puestas.
watch(
  () => [props.show, props.options?.length] as const,
  ([abierto]) => {
    if (abierto) medir();
  },
);
const propsMenu: NonNullable<DropdownProps['menuProps']> = (padre) =>
  // Solo el menú principal: un submenú va dentro y no se acorta con el mismo tope.
  padre !== undefined || sitio.value.alto === null
    ? {}
    : { style: `max-height: ${sitio.value.alto}px; overflow-y: auto` };
</script>

<template>
  <NDropdown
    v-bind="$attrs"
    :show="show"
    :options="options"
    :placement="sitio.colocacion"
    :flip="false"
    :menu-props="propsMenu"
    @update:show="alCambiar"
  >
    <slot />
  </NDropdown>
</template>
