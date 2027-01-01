<script setup lang="ts">
import { NTag } from 'naive-ui';
import { computed } from 'vue';
import type { TablaVersiones } from '../../shared/api';
import { localeIntl, textos } from '../i18n';
import { conInterruptor, puedeElegirVersion, type FilaVersion as Fila } from '../stores/versiones';
import { rellenar } from '../utilidades/equipo';
import {
  compilacionPhp,
  finSoporteProximo,
  partirRama,
  separarInstaladas,
} from '../utilidades/versionesCompactas';
import FilaVersion from './FilaVersion.vue';

/**
 * Una versión menor (8.4, 22…) en la pestaña "Versiones": cabecera con su soporte y fin de soporte,
 * el último parche en una cuadrícula compacta y, plegados en un desplegable, los parches anteriores.
 */
const props = defineProps<{
  tabla: TablaVersiones;
  rama: TablaVersiones['ramas'][number];
  resaltada: string | null;
  ocupada: boolean;
}>();
const emit = defineEmits<{
  instalar: [version: string];
  desinstalar: [version: string];
  encender: [version: string, valor: boolean];
  predeterminar: [version: string];
  actualizar: [fila: Fila];
  usar: [version: string];
  puerto: [fila: Fila, puerto: number];
  resolver: [fila: Fila];
}>();

const t = textos.versiones;

const tipoSoporte = computed(() => {
  switch (props.rama.soporte) {
    case 'lts':
      return 'success';
    case 'actual':
      return 'info';
    case 'preview':
      return 'warning';
    case 'fin':
      return 'error';
    default:
      return 'default';
  }
});

const cabecera = computed(() => t.cabecera(t.servicios[props.tabla.servicio], props.rama.rama));

/** Sin soporte: marcada así por el catálogo o con la fecha de fin ya pasada. */
const sinSoporte = computed(
  () =>
    props.rama.soporte === 'fin' ||
    (props.rama.finSoporte !== null && Date.parse(props.rama.finSoporte) < Date.now()),
);

const finTexto = computed(() => {
  const f = props.rama.finSoporte;
  if (!f) return null;
  return Date.parse(f) < Date.now() ? t.finSoportePasado(f) : t.finSoporte(f);
});

/**
 * Fin de soporte cercano (QA 0.2.2, R-03): «Fin de soporte dentro de 21 días» en ámbar y no se
 * recomienda para proyectos nuevos. null si no hay fecha, ya pasó o falta más de 90 días.
 */
const finProximo = computed(() => {
  const dias = finSoporteProximo(props.rama.finSoporte);
  if (dias === null) return null;
  const cuando = new Intl.RelativeTimeFormat(localeIntl.value, { numeric: 'auto' }).format(
    dias,
    'day',
  );
  return rellenar(textos.qa022.versiones.finProximo, { cuando });
});
/** Instancia que ya usa otra versión de esta serie (servicios de datos). */
const instanciaDeRama = computed(
  () => props.rama.versiones.find((f) => f.instancia)?.instancia ?? null,
);

const partes = computed(() => partirRama(props.rama.versiones));
/** Lo instalado va arriba, destacado y a todo el ancho; lo disponible, en una cuadrícula compacta. */
const separadas = computed(() => separarInstaladas(partes.value.visibles));
const instaladas = computed(() => separadas.value.instaladas);
const disponibles = computed(() => separadas.value.disponibles);
/** El desplegable nace abierto si la versión resaltada (la de un aviso) está dentro. */
const abrirAnteriores = computed(
  () => !!props.resaltada && partes.value.anteriores.some((f) => f.version === props.resaltada),
);

/** PHP con compilación TS y NTS en la misma serie (7.4): cada tarjeta dice cuál es. */
const conCompilacion = computed(
  () =>
    props.tabla.servicio === 'php' &&
    props.rama.versiones.some((f) => compilacionPhp(f.version) === 'ts'),
);
/** Nota de una serie antigua (sin parches de seguridad y con sus requisitos). */
const notaRama = computed(() => {
  const notas = textos.versionesAntiguas.notas as Record<string, string | undefined>;
  return notas[`${props.tabla.servicio}${props.rama.rama.replace('.', '')}`] ?? null;
});

function argumentos(f: Fila) {
  return {
    compilacion: conCompilacion.value ? compilacionPhp(f.version) : null,
    fila: f,
    servicio: props.tabla.servicio,
    interruptor: props.tabla.interruptor,
    conInterruptor: conInterruptor(props.tabla, f),
    instanciaDeRama: props.tabla.interruptor === 'instancias' ? instanciaDeRama.value : null,
    resaltada: props.resaltada === f.version,
    ocupada: props.ocupada,
    instalable: puedeElegirVersion(props.tabla, f),
  };
}
</script>

<template>
  <section class="rama" :aria-labelledby="`rama-${rama.rama}`">
    <header class="cabeza">
      <h3 :id="`rama-${rama.rama}`">{{ cabecera }}</h3>
      <NTag v-if="rama.soporte" size="small" :bordered="false" :type="tipoSoporte">
        {{ t.soporte[rama.soporte] }}
      </NTag>
      <NTag
        v-if="sinSoporte && rama.soporte !== 'fin'"
        size="small"
        :bordered="false"
        type="error"
        data-testid="rama-sin-soporte"
        >{{ t.soporte.fin }}</NTag
      >
      <NTag
        v-if="finProximo && !sinSoporte"
        size="small"
        :bordered="false"
        type="warning"
        data-testid="rama-fin-proximo"
        >{{ finProximo }}</NTag
      >
      <small v-if="finTexto">{{ finTexto }}</small>
    </header>
    <p
      v-if="finProximo && !sinSoporte"
      class="nota-rama"
      role="note"
      data-testid="nota-fin-proximo"
    >
      {{ textos.qa022.versiones.noRecomendada }}
    </p>
    <p v-if="notaRama" class="nota-rama" role="note" data-testid="nota-rama">{{ notaRama }}</p>
    <div v-if="instaladas.length" class="instaladas" role="list" :aria-label="t.marcas.instalada">
      <FilaVersion
        v-for="f in instaladas"
        :key="f.version"
        v-bind="argumentos(f)"
        @instalar="emit('instalar', f.version)"
        @desinstalar="emit('desinstalar', f.version)"
        @encender="(v) => emit('encender', f.version, v)"
        @predeterminar="emit('predeterminar', f.version)"
        @actualizar="emit('actualizar', f)"
        @usar="emit('usar', f.version)"
        @puerto="(p) => emit('puerto', f, p)"
        @resolver="emit('resolver', f)"
      />
    </div>
    <div v-if="disponibles.length" class="cuadricula" role="list" :aria-label="cabecera">
      <FilaVersion
        v-for="f in disponibles"
        :key="f.version"
        v-bind="argumentos(f)"
        @instalar="emit('instalar', f.version)"
        @desinstalar="emit('desinstalar', f.version)"
        @encender="(v) => emit('encender', f.version, v)"
        @predeterminar="emit('predeterminar', f.version)"
        @actualizar="emit('actualizar', f)"
        @usar="emit('usar', f.version)"
        @puerto="(p) => emit('puerto', f, p)"
        @resolver="emit('resolver', f)"
      />
    </div>
    <details v-if="partes.anteriores.length" class="anteriores" :open="abrirAnteriores">
      <summary>{{ t.anteriores(partes.anteriores.length) }}</summary>
      <div class="cuadricula" role="list" :aria-label="t.anteriores(partes.anteriores.length)">
        <FilaVersion
          v-for="f in partes.anteriores"
          :key="f.version"
          v-bind="argumentos(f)"
          @instalar="emit('instalar', f.version)"
          @desinstalar="emit('desinstalar', f.version)"
          @encender="(v) => emit('encender', f.version, v)"
          @predeterminar="emit('predeterminar', f.version)"
          @actualizar="emit('actualizar', f)"
          @usar="emit('usar', f.version)"
          @puerto="(p) => emit('puerto', f, p)"
          @resolver="emit('resolver', f)"
        />
      </div>
    </details>
  </section>
</template>

<style scoped>
.rama {
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  border-radius: 12px;
  padding: 10px var(--wc-esp-3);
}
.rama {
  min-width: 0;
}
.cabeza {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-bottom: 6px;
}
.nota-rama {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.cabeza h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}
.cabeza small {
  font-size: 12px;
  opacity: 0.72;
}
/* Lo instalado: una fila por versión, a todo el ancho y con sus acciones alineadas a la derecha. */
.instaladas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
/* Lo disponible: tarjetas compactas (versión, firma e Instalar en una línea) que se reparten el ancho. */
.cuadricula {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--wc-esp-2);
  align-items: stretch;
}
.anteriores {
  margin-top: var(--wc-esp-2);
}
.anteriores > summary {
  width: fit-content;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 12.5px;
  color: var(--texto-enlace);
  cursor: pointer;
}
.anteriores > summary:hover {
  background: rgba(var(--acento-rgb), 0.1);
}
.anteriores > summary:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
.anteriores[open] > summary {
  margin-bottom: var(--wc-esp-2);
}
</style>
