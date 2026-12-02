<script setup lang="ts">
import { Close, Key, Link, OpenOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed } from 'vue';
import type { MotorSql, RefTabla, TablaEsquema } from '../../shared/api';
import { textos } from '../i18n';
import BotonIcono from './BotonIcono.vue';

/**
 * Panel lateral del diagrama (ronda usuario): la tabla elegida con sus columnas (tipo, clave
 * primaria, clave foránea con su destino, nulos y valor por defecto), sus índices y sus relaciones
 * en los dos sentidos. Pulsar una relación salta a esa tabla en el diagrama. Solo lee el esquema
 * que ya trajo `bd.esquema` (catálogo); no pide nada más.
 */
const props = defineProps<{
  motor: MotorSql;
  tabla: TablaEsquema;
  /** Tablas de la base (para saber si el destino de una relación existe y se puede saltar a él). */
  existe: (r: RefTabla) => boolean;
}>();
const emit = defineEmits<{
  cerrar: [];
  ir: [r: RefTabla];
  esquema: [r: RefTabla];
}>();

const t = textos.esquemaBd;
const p = textos.panelDiagrama;

function etiqueta(r: RefTabla): string {
  return props.motor === 'postgresql' && r.esquema !== 'public'
    ? `${r.esquema}.${r.tabla}`
    : r.tabla;
}
const propia = computed<RefTabla>(() => ({
  esquema: props.tabla.esquema,
  tabla: props.tabla.nombre,
}));
const lista = (c: string[]): string => c.join(', ');

/** Destino de cada columna que es parte de una clave foránea: «clientes.id». */
const destinoFk = computed(() => {
  const m = new Map<string, string>();
  for (const f of props.tabla.clavesForaneas) {
    f.columnas.forEach((c, i) => {
      const col = f.columnasDestino[i] ?? f.columnasDestino[0] ?? '';
      if (!m.has(c)) m.set(c, `${etiqueta(f.destino)}.${col}`);
    });
  }
  return m;
});
</script>

<template>
  <aside class="panel" :aria-label="etiqueta(propia)" data-testid="panel-tabla-diagrama">
    <header class="cabeza">
      <h3 class="nombre" :title="etiqueta(propia)">{{ etiqueta(propia) }}</h3>
      <span v-if="tabla.tipo === 'vista'" class="chip">{{ t.vista }}</span>
      <BotonIcono :icono="Close" :etiqueta="p.cerrar" @click="emit('cerrar')" />
    </header>

    <div class="cuerpo">
      <section>
        <h4>{{ t.columnas }} · {{ tabla.columnas.length }}</h4>
        <ul class="columnas">
          <li v-for="c in tabla.columnas" :key="c.nombre" class="columna">
            <div class="linea">
              <span class="iconos">
                <NIcon
                  v-if="c.primaria"
                  :size="14"
                  class="pk"
                  role="img"
                  :aria-label="p.clavePrimaria"
                  :title="p.clavePrimaria"
                  ><Key
                /></NIcon>
                <NIcon
                  v-if="destinoFk.has(c.nombre)"
                  :size="14"
                  class="fk"
                  role="img"
                  :aria-label="p.claveForanea(destinoFk.get(c.nombre) ?? '')"
                  :title="p.claveForanea(destinoFk.get(c.nombre) ?? '')"
                  ><Link
                /></NIcon>
              </span>
              <span class="mono col" :title="c.nombre">{{ c.nombre }}</span>
              <span class="mono tipo" :title="c.tipo">{{ c.tipo }}</span>
            </div>
            <div class="detalle">
              <span>{{ c.nulo ? p.admiteNulo : p.noNulo }}</span>
              <span v-if="c.porDefecto !== null" class="mono" :title="c.porDefecto">
                · {{ p.porDefecto(c.porDefecto) }}</span
              >
              <span v-if="destinoFk.has(c.nombre)" class="mono destino">
                → {{ destinoFk.get(c.nombre) }}</span
              >
            </div>
          </li>
        </ul>
      </section>

      <section>
        <h4>{{ t.indices }}</h4>
        <p v-if="!tabla.indices.length" class="vacio">{{ t.sinIndices }}</p>
        <ul v-else class="simple">
          <li v-for="i in tabla.indices" :key="i.nombre">
            <span class="mono">{{ i.nombre }}</span>
            <span v-if="i.primario" class="chip">{{ t.pk }}</span>
            <span v-else-if="i.unico" class="chip">{{ t.unico }}</span>
            <span class="mono tenue">({{ lista(i.columnas) }})</span>
          </li>
        </ul>
      </section>

      <section>
        <h4>{{ p.referenciaA }}</h4>
        <p v-if="!tabla.clavesForaneas.length" class="vacio">{{ p.ninguna }}</p>
        <ul v-else class="simple">
          <li v-for="f in tabla.clavesForaneas" :key="f.nombre">
            <span class="mono">{{ lista(f.columnas) }}</span>
            <span class="tenue">→</span>
            <button
              v-if="existe(f.destino)"
              type="button"
              class="salto mono"
              :aria-label="t.irA(etiqueta(f.destino))"
              @click="emit('ir', f.destino)"
            >
              {{ etiqueta(f.destino) }}
            </button>
            <span v-else class="mono">{{ etiqueta(f.destino) }}</span>
            <span class="mono tenue">({{ lista(f.columnasDestino) }})</span>
          </li>
        </ul>
      </section>

      <section>
        <h4>{{ p.laReferencian }}</h4>
        <p v-if="!tabla.clavesEntrantes.length" class="vacio">{{ p.ninguna }}</p>
        <ul v-else class="simple">
          <li
            v-for="f in tabla.clavesEntrantes"
            :key="`${f.origen.esquema}.${f.origen.tabla}.${f.nombre}`"
          >
            <button
              v-if="existe(f.origen)"
              type="button"
              class="salto mono"
              :aria-label="t.irA(etiqueta(f.origen))"
              @click="emit('ir', f.origen)"
            >
              {{ etiqueta(f.origen) }}
            </button>
            <span v-else class="mono">{{ etiqueta(f.origen) }}</span>
            <span class="mono tenue">({{ lista(f.columnasOrigen) }})</span>
            <span class="tenue">→</span>
            <span class="mono">{{ lista(f.columnas) }}</span>
          </li>
        </ul>
      </section>
    </div>

    <footer class="pie">
      <NButton size="small" secondary block @click="emit('esquema', propia)">
        <template #icon
          ><NIcon><OpenOutline /></NIcon
        ></template>
        {{ p.verEnEsquema }}
      </NButton>
    </footer>
  </aside>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  border: 1px solid var(--dg-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--dg-nodo);
  color: var(--dg-texto);
  font-size: var(--wc-texto-xs);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-1) var(--wc-esp-1) var(--wc-esp-3);
  border-bottom: 1px solid var(--dg-borde);
  background: rgba(var(--acento-rgb), 0.16);
}
.nombre {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.cuerpo {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: var(--wc-esp-2) var(--wc-esp-3);
}
section + section {
  margin-top: var(--wc-esp-3);
}
h4 {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.75;
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.columna {
  padding: var(--wc-esp-1) 0;
  border-bottom: 1px solid rgba(128, 128, 128, 0.18);
}
.columna:last-child {
  border-bottom: none;
}
.linea {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-1);
}
.iconos {
  display: inline-flex;
  gap: var(--wc-esp-1);
}
.pk {
  color: var(--texto-aviso);
}
.fk {
  color: var(--acento);
}
.col {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.tipo {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.75;
}
.detalle {
  padding-left: var(--wc-esp-8);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.75;
}
.destino {
  color: var(--acento);
  opacity: 1;
}
.simple li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: 0;
}
.mono {
  font-family: var(--fuente-mono);
}
.tenue {
  opacity: 0.7;
}
.vacio {
  margin: 0;
  opacity: 0.7;
  font-style: italic;
}
.chip {
  flex: none;
  padding: 0 var(--wc-esp-1);
  border: 1px solid var(--dg-borde);
  border-radius: var(--wc-radio-sm);
  line-height: 16px;
}
.salto {
  padding: 0;
  border: none;
  background: none;
  color: var(--acento);
  font-size: inherit;
  text-decoration: underline;
  cursor: pointer;
}
.salto:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
.pie {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-top: 1px solid var(--dg-borde);
}
</style>
