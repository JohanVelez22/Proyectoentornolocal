<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core';
import { computed, inject, type Ref } from 'vue';
import { textos } from '../i18n';
import type { NodoDiagrama } from '../utilidades/diagramaEsquema';

/**
 * Una tabla del diagrama: nombre, columnas (las claves primero) con PK y FK. Solo se muestra; no
 * se edita nada. Las medidas coinciden con `alturaNodo` de `diagramaLayout.ts`.
 */
const props = defineProps<{ data: NodoDiagrama }>();

const d = textos.diagramaBd;
const e = textos.esquemaBd;

/** Tabla elegida y sus vecinas (las aporta el diálogo): se resaltan; las demás se atenúan. */
const elegida = inject<Ref<string | null>>(
  'diagramaElegida',
  null as unknown as Ref<string | null>,
);
const vecinas = inject<Ref<ReadonlySet<string>>>(
  'diagramaVecinas',
  null as unknown as Ref<ReadonlySet<string>>,
);
const estado = computed<'normal' | 'elegida' | 'vecina' | 'atenuada'>(() => {
  const id = elegida?.value ?? null;
  if (id === null) return 'normal';
  if (props.data.id === id) return 'elegida';
  return vecinas?.value.has(props.data.id) ? 'vecina' : 'atenuada';
});
</script>

<template>
  <div
    class="nodo-tabla"
    :class="[estado, { vista: data.vista }]"
    role="group"
    :aria-label="d.tabla(data.etiqueta, data.columnas.length + data.ocultas)"
  >
    <Handle id="tabla:t" type="target" :position="Position.Left" class="asa" />
    <Handle id="tabla:s" type="source" :position="Position.Right" class="asa" />
    <header class="cabecera">
      <span class="nombre" :title="data.etiqueta">{{ data.etiqueta }}</span>
      <span v-if="data.vista" class="chip">{{ e.vista }}</span>
    </header>
    <ul class="columnas">
      <li v-for="c in data.columnas" :key="c.nombre" class="columna">
        <!-- Anclas por campo: la relación sale de la columna y llega a la columna. -->
        <Handle :id="`c:${c.nombre}:t`" type="target" :position="Position.Left" class="asa" />
        <Handle :id="`c:${c.nombre}:s`" type="source" :position="Position.Right" class="asa" />
        <span class="marcas">
          <span v-if="c.pk" class="marca pk">{{ e.pk }}</span>
          <span v-if="c.fk" class="marca fk">{{ d.fk }}</span>
        </span>
        <span class="col-nombre" :class="{ nulo: c.nulo }" :title="c.nombre">{{ c.nombre }}</span>
        <span class="col-tipo" :title="c.tipo">{{ c.tipo }}</span>
      </li>
    </ul>
    <p v-if="data.ocultas > 0" class="mas">{{ d.otrasColumnas(data.ocultas) }}</p>
  </div>
</template>

<style scoped>
.nodo-tabla {
  width: 240px;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--dg-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--dg-nodo);
  color: var(--dg-texto);
  font-size: var(--wc-texto-xs);
  line-height: 22px;
}
.nodo-tabla.elegida {
  border-color: var(--acento);
  box-shadow: 0 0 0 2px rgba(var(--acento-rgb), 0.45);
}
.nodo-tabla.vecina {
  border-color: var(--acento);
}
.nodo-tabla.atenuada {
  opacity: 0.45;
}
.nodo-tabla.vista {
  border-style: dashed;
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  box-sizing: border-box;
  height: 34px;
  padding: 0 var(--wc-esp-2);
  background: rgba(var(--acento-rgb), 0.16);
  border-bottom: 1px solid var(--dg-borde);
  font-weight: 600;
}
.nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--fuente-mono);
}
.chip {
  flex: none;
  padding: 0 var(--wc-esp-2);
  border: 1px solid var(--dg-borde);
  border-radius: var(--wc-radio-sm);
  line-height: 18px;
}
.columnas {
  margin: 0;
  padding: 0;
  list-style: none;
}
.columna {
  position: relative;
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) minmax(0, 0.8fr);
  align-items: center;
  gap: var(--wc-esp-1);
  height: 22px;
  padding: 0 var(--wc-esp-2) 0 var(--wc-esp-1);
}
.marcas {
  display: flex;
  gap: 2px;
}
.marca {
  padding: 0 2px;
  border-radius: 3px;
  font-size: var(--wc-texto-xs);
  font-weight: 700;
  line-height: 16px;
}
.marca.pk {
  background: var(--texto-aviso);
  color: var(--dg-nodo);
}
.marca.fk {
  background: var(--acento);
  color: var(--sobre-acento);
}
.col-nombre,
.col-tipo {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.col-nombre {
  font-family: var(--fuente-mono);
}
.col-nombre.nulo {
  font-style: italic;
}
.col-tipo {
  opacity: 0.7;
  text-align: right;
}
.mas {
  margin: 0;
  padding: 0 var(--wc-esp-2);
  height: 22px;
  opacity: 0.7;
  font-style: italic;
}
.asa {
  width: 6px;
  height: 6px;
  opacity: 0;
  pointer-events: none;
}
</style>
