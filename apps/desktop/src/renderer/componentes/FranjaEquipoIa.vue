<script setup lang="ts">
import { AlbumsOutline, HardwareChipOutline, ServerOutline, TvOutline } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { computed } from 'vue';
import type { ResumenEquipoExplorador } from '../../shared/api';
import { textos } from '../i18n';
import { formatearTamano } from '../utilidades/bd';
import { etiquetaTipoDisco, rellenar } from '../utilidades/equipo';

/**
 * «Su equipo» (IA › Local): CPU, RAM, GPU y disco de los modelos en cuatro fichas. Es común a Ollama
 * y a LM Studio: la pinta la vista arriba de las dos subpestañas, y los exploradores de modelos
 * usan el mismo resumen para decir qué cabe.
 */
const props = defineProps<{ equipo: ResumenEquipoExplorador }>();

const t = textos.exploradorIa.explorador;
const te = textos.herramientas.entorno.equipo;
const sinDato = textos.inicioExtra.sinDato;

/** Nombre de la GPU; la VRAM (o «integrada») va en la línea de abajo. */
const valorGpu = computed(() => props.equipo.gpu?.nombre ?? te.sinGpu);
const detalleGpu = computed(() => {
  const g = props.equipo.gpu;
  if (!g) return '';
  return g.vramBytes ? rellenar(te.vram, { v: formatearTamano(g.vramBytes) }) : '';
});
const valorCpu = computed(() => props.equipo.cpu?.modelo ?? sinDato);
const detalleCpu = computed(() => {
  const c = props.equipo.cpu;
  if (!c?.nucleos || !c.hilos) return '';
  return rellenar(te.nucleosHilos, { n: String(c.nucleos), h: String(c.hilos) });
});
const valorDisco = computed(() => {
  const d = props.equipo.disco;
  const tipo = d ? etiquetaTipoDisco(d.tipo, te) : null;
  return [d?.unidad, tipo].filter((x): x is string => !!x).join(' · ') || sinDato;
});
const detalleDisco = computed(() => {
  const l = props.equipo.libreBytes;
  return l === null || l === undefined
    ? sinDato
    : rellenar(t.discoLibre, { libre: formatearTamano(l) });
});
</script>

<template>
  <section class="equipo" data-testid="explorador-equipo" :aria-label="t.equipo">
    <h3 class="equipo-titulo">{{ t.equipo }}</h3>
    <ul class="equipo-fichas">
      <li class="ficha wc-tarjeta-tema wc-tarjeta-tema--fija">
        <span class="ficha-icono" aria-hidden="true"
          ><NIcon :component="HardwareChipOutline"
        /></span>
        <div class="ficha-texto">
          <span class="ficha-etiqueta">{{ te.cpu }}</span>
          <strong class="ficha-valor" data-testid="equipo-cpu">{{ valorCpu }}</strong>
          <span v-if="detalleCpu" class="ficha-detalle">{{ detalleCpu }}</span>
        </div>
      </li>
      <li class="ficha wc-tarjeta-tema wc-tarjeta-tema--fija">
        <span class="ficha-icono" aria-hidden="true"><NIcon :component="AlbumsOutline" /></span>
        <div class="ficha-texto">
          <span class="ficha-etiqueta">{{ te.ram }}</span>
          <strong class="ficha-valor" data-testid="equipo-ram">
            {{ equipo.ramBytes ? formatearTamano(equipo.ramBytes) : sinDato }}
          </strong>
        </div>
      </li>
      <li class="ficha wc-tarjeta-tema wc-tarjeta-tema--fija">
        <span class="ficha-icono" aria-hidden="true"><NIcon :component="TvOutline" /></span>
        <div class="ficha-texto">
          <span class="ficha-etiqueta">{{ te.gpu }}</span>
          <strong class="ficha-valor" data-testid="equipo-gpu">{{ valorGpu }}</strong>
          <span v-if="detalleGpu" class="ficha-detalle">{{ detalleGpu }}</span>
        </div>
      </li>
      <li class="ficha wc-tarjeta-tema wc-tarjeta-tema--fija">
        <span class="ficha-icono" aria-hidden="true"><NIcon :component="ServerOutline" /></span>
        <div class="ficha-texto">
          <span class="ficha-etiqueta">{{ t.discoModelos }}</span>
          <strong class="ficha-valor" data-testid="equipo-disco">{{ valorDisco }}</strong>
          <span class="ficha-detalle" data-testid="equipo-libre">{{ detalleDisco }}</span>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.equipo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.equipo-titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
}
/* Fichas del equipo: mismas tarjetas con tema que Rendimiento y Servicios, en una fila que se
   reparte y baja de línea sin cortar el texto. */
.equipo-fichas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.ficha {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
}
.ficha-icono {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.14);
  color: var(--texto-enlace);
  font-size: 20px;
}
.ficha-texto {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}
.ficha-etiqueta {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.ficha-valor {
  font-size: var(--wc-texto-md);
  font-weight: 650;
  line-height: var(--wc-interlineado-compacto);
  overflow-wrap: anywhere;
}
.ficha-detalle {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
</style>
