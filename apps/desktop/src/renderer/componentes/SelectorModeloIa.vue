<script setup lang="ts">
import type { SelectGroupOption, SelectOption } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { api } from '../api';
import { textos } from '../i18n';
import Desplegable from './Desplegable.vue';
import {
  leerOpcion,
  usoDelModelo,
  type EstadoModelos,
  valorOpcion,
  type SeleccionModeloIa,
} from '../utilidades/selectorModelo';

/**
 * Selector de modelo de IA (G1c), reutilizable: lo usan Zen-Pas y el Chat. Muestra «Automático»
 * (el primer modelo local disponible), los modelos locales detectados (Ollama y LM Studio), los
 * proveedores configurados y, en el Chat, los combos, marcando con «Nube» los que sacan el texto del
 * equipo y con «visión» los que admiten imágenes. Debajo dice
 * qué se está usando y, si no hay modelo, qué falta con un botón a IA › Local. No decide nada de
 * seguridad: el aviso de la nube y su confirmación siguen en quien lo usa.
 */
const props = defineProps<{
  estado: EstadoModelos | null;
  modelValue: SeleccionModeloIa;
  deshabilitado?: boolean;
  idControl?: string;
}>();
const emit = defineEmits<{
  'update:modelValue': [SeleccionModeloIa];
  buscar: [];
  irALocal: [];
}>();

const t = textos.selectorModelo;
const tc = textos.iaLocal.compat;

/**
 * Etiqueta de cada modelo local según el equipo (Recomendado, Liviano, Equilibrado, Pesado o Difícil
 * en este equipo) y sus capacidades (G2l). Es una orientación: si no se puede calcular, no se muestra.
 */
const marcas = ref<Record<string, { etiqueta: string | null; capacidades: string[] }>>({});
let pedido = 0;
async function cargarMarcas(nombres: string[]): Promise<void> {
  const mio = ++pedido;
  if (nombres.length === 0) {
    marcas.value = {};
    return;
  }
  try {
    const r = await api().ia.compatibilidad(nombres.slice(0, 16));
    if (mio !== pedido) return;
    const m: typeof marcas.value = {};
    for (const x of r.modelos) {
      m[x.nombre] = {
        etiqueta: x.etiqueta ? tc.etiquetas[x.etiqueta] : null,
        capacidades: x.capacidades.map((c) => tc.capacidades[c]),
      };
    }
    marcas.value = m;
  } catch {
    if (mio === pedido) marcas.value = {};
  }
}
const textoMarca = (modelo: string): string => {
  const m = marcas.value[modelo];
  if (!m) return '';
  const partes = [m.etiqueta, ...m.capacidades].filter((x): x is string => !!x);
  return partes.length ? ` · ${partes.join(', ')}` : '';
};
const locales = computed(() => props.estado?.locales ?? []);
watch(
  () => (props.estado?.locales ?? []).map((l) => l.modelo).join('|'),
  () => void cargarMarcas((props.estado?.locales ?? []).map((l) => l.modelo)),
  { immediate: true },
);
const combos = computed(() => props.estado?.combos ?? []);
/** El proveedor (del estado del Chat) dice si admite imágenes; en el de Zen-Pas no existe. */
const conVision = (p: unknown): boolean => (p as { vision?: boolean }).vision === true;
const marcaVision = (p: unknown): string => (conVision(p) ? ` · ${t.vision}` : '');
const nube = computed(() => (props.estado?.proveedores ?? []).filter((p) => p.sale));
const propios = computed(() => (props.estado?.proveedores ?? []).filter((p) => !p.sale));
const uso = computed(() => usoDelModelo(props.modelValue, props.estado));
const textoUso = computed(() => {
  const u = uso.value.usando;
  if (!u) return '';
  const quien = u.modelo ? `${u.nombre} · ${u.modelo}` : u.nombre;
  return t.usando.replace('{modelo}', quien).replace('{donde}', u.local ? t.local : t.nube);
});

function alElegir(valor: string): void {
  emit('update:modelValue', leerOpcion(valor));
}

/** Las opciones del desplegable, en grupos: en este equipo, nube y combos (cada modelo con su nombre exacto). */
const opciones = computed<(SelectOption | SelectGroupOption)[]>(() => {
  const lista: (SelectOption | SelectGroupOption)[] = [{ label: t.automatico, value: 'auto' }];
  const enEquipo: SelectOption[] = [
    ...locales.value.map((l) => ({
      label: `${l.modelo} · ${l.motor === 'ollama' ? 'Ollama' : 'LM Studio'}${textoMarca(l.modelo)}`,
      value: valorOpcion({ tipo: 'local', motor: l.motor, modelo: l.modelo }),
    })),
    ...propios.value.map((p) => ({
      label: `${p.nombre}${p.modelo ? ` · ${p.modelo}` : ''}${marcaVision(p)}`,
      value: valorOpcion({ tipo: 'proveedor', id: p.id }),
    })),
  ];
  if (enEquipo.length) {
    lista.push({ type: 'group', label: t.grupoLocal, key: 'grupo-local', children: enEquipo });
  }
  if (nube.value.length) {
    lista.push({
      type: 'group',
      label: t.grupoNube,
      key: 'grupo-nube',
      children: nube.value.map((p) => ({
        label: `${p.nombre}${p.modelo ? ` · ${p.modelo}` : ''} · ${t.nubeEtiqueta}${marcaVision(p)}`,
        value: valorOpcion({ tipo: 'proveedor', id: p.id }),
      })),
    });
  }
  if (combos.value.length) {
    lista.push({
      type: 'group',
      label: t.grupoCombos,
      key: 'grupo-combos',
      children: combos.value.map((c) => ({
        label: `${c.nombre} · ${t.comboEtiqueta}${c.sale ? ` · ${t.nubeEtiqueta}` : ''}${marcaVision(c)}`,
        value: valorOpcion({ tipo: 'combo', id: c.id }),
      })),
    });
  }
  return lista;
});

defineExpose({ opciones, elegir: alElegir });
</script>

<template>
  <div class="selector-modelo" data-testid="selector-modelo">
    <span :id="idControl ?? 'selector-modelo-ia'" class="etiqueta">{{ t.etiqueta }}</span>
    <Desplegable
      :value="valorOpcion(modelValue)"
      :options="opciones"
      :disabled="deshabilitado"
      :aria-label="t.etiqueta"
      :consistent-menu-width="false"
      size="small"
      class="selector"
      data-testid="selector-modelo-select"
      @update:value="alElegir"
    />
    <p v-if="textoUso" class="uso" role="status" data-testid="selector-modelo-uso">
      {{ textoUso }}
    </p>
    <div
      v-else-if="uso.problema"
      class="problema"
      role="note"
      data-testid="selector-modelo-problema"
    >
      <span>{{ uso.problema === 'ollamaApagado' ? t.ollamaApagado : t.sinModelos }}</span>
      <button
        type="button"
        class="enlace"
        data-testid="selector-modelo-ir"
        @click="emit('irALocal')"
      >
        {{ uso.problema === 'ollamaApagado' ? t.encender : t.instalar }}
      </button>
      <button
        type="button"
        class="enlace"
        data-testid="selector-modelo-buscar"
        @click="emit('buscar')"
      >
        {{ t.buscar }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.selector-modelo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.selector {
  width: 100%;
}
.etiqueta {
  font-size: var(--wc-texto-xs);
}
.uso,
.problema {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.problema {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  align-items: center;
}
.enlace {
  background: none;
  border: 0;
  padding: 0;
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
  font: inherit;
}
</style>
