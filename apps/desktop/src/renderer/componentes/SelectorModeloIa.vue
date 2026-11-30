<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { api } from '../api';
import { textos } from '../i18n';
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

function alElegir(e: Event): void {
  emit('update:modelValue', leerOpcion((e.target as HTMLSelectElement).value));
}
</script>

<template>
  <div class="selector-modelo" data-testid="selector-modelo">
    <label :for="idControl ?? 'selector-modelo-ia'">{{ t.etiqueta }}</label>
    <select
      :id="idControl ?? 'selector-modelo-ia'"
      :value="valorOpcion(modelValue)"
      :disabled="deshabilitado"
      data-testid="selector-modelo-select"
      @change="alElegir"
    >
      <option value="auto">{{ t.automatico }}</option>
      <optgroup v-if="locales.length || propios.length" :label="t.grupoLocal">
        <option
          v-for="l in locales"
          :key="`${l.motor}:${l.modelo}`"
          :value="valorOpcion({ tipo: 'local', motor: l.motor, modelo: l.modelo })"
        >
          {{ l.modelo }} · {{ l.motor === 'ollama' ? 'Ollama' : 'LM Studio'
          }}{{ textoMarca(l.modelo) }}
        </option>
        <option
          v-for="p in propios"
          :key="p.id"
          :value="valorOpcion({ tipo: 'proveedor', id: p.id })"
        >
          {{ p.nombre }}{{ p.modelo ? ` · ${p.modelo}` : '' }}{{ marcaVision(p) }}
        </option>
      </optgroup>
      <optgroup v-if="nube.length" :label="t.grupoNube">
        <option v-for="p in nube" :key="p.id" :value="valorOpcion({ tipo: 'proveedor', id: p.id })">
          {{ p.nombre }}{{ p.modelo ? ` · ${p.modelo}` : '' }} · {{ t.nubeEtiqueta
          }}{{ marcaVision(p) }}
        </option>
      </optgroup>
      <optgroup v-if="combos.length" :label="t.grupoCombos">
        <option v-for="c in combos" :key="c.id" :value="valorOpcion({ tipo: 'combo', id: c.id })">
          {{ c.nombre }} · {{ t.comboEtiqueta }}{{ c.sale ? ` · ${t.nubeEtiqueta}` : ''
          }}{{ marcaVision(c) }}
        </option>
      </optgroup>
    </select>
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
.selector-modelo select {
  width: 100%;
  min-height: 32px;
  font: inherit;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid rgba(128, 128, 128, 0.5);
  border-radius: var(--wc-radio-sm);
  /* Con los colores del tema (la lista nativa no los hereda sola en el tema oscuro): los pone quien lo usa. */
  background-color: var(--lobo-fondo, Canvas);
  color: var(--lobo-texto, CanvasText);
}
.selector-modelo option,
.selector-modelo optgroup {
  background-color: var(--lobo-fondo, Canvas);
  color: var(--lobo-texto, CanvasText);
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
