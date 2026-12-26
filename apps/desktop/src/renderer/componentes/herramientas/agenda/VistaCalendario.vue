<script setup lang="ts">
import { ChevronBack, ChevronForward } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, ref } from 'vue';
import type { Evento } from '../../../../shared/api';
import { localeIntl, textos } from '../../../i18n';
import {
  cuadriculaDelMes,
  diasDeSemana,
  eventosDelDia,
  inicioDelDia,
  mismoDia,
  mismoMes,
  primerDiaSemana,
  sumarDias,
  sumarMeses,
  type EventoVista,
} from '../../../utilidades/agenda';
import { rellenar } from '../../../utilidades/equipo';
import { useAgenda } from '../../../stores/agenda';
import Segmentos from '../../Segmentos.vue';
import DialogoEvento from './DialogoEvento.vue';

const t = textos.agenda.calendario;
const agenda = useAgenda();

type Vista = 'mes' | 'semana' | 'dia';
const vista = ref<Vista>('mes');
const foco = ref(inicioDelDia(Date.now()));
const hoy = computed(() => inicioDelDia(Date.now()));
const primer = computed(() => primerDiaSemana(localeIntl.value));

interface Chip extends EventoVista {
  origen: 'propio' | 'google';
  notas: string;
}

const todos = computed<Chip[]>(() => [
  ...(agenda.estado?.eventos ?? []).map((e) => ({ ...e, origen: 'propio' as const })),
  ...agenda.google.map((e) => ({ ...e, origen: 'google' as const })),
]);

const fmt = (o: Intl.DateTimeFormatOptions): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(localeIntl.value, o);
const titulo = computed(() => {
  if (vista.value === 'mes') return fmt({ month: 'long', year: 'numeric' }).format(foco.value);
  if (vista.value === 'dia')
    return fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
      foco.value,
    );
  const s = diasDeSemana(foco.value, primer.value);
  const corto = fmt({ day: 'numeric', month: 'short' });
  return rellenar(t.semanaDel, { inicio: corto.format(s[0]), fin: corto.format(s[6] as number) });
});

const cabeceras = computed(() =>
  diasDeSemana(foco.value, primer.value).map((d) => fmt({ weekday: 'short' }).format(d)),
);
const celdas = computed(() => cuadriculaDelMes(foco.value, primer.value));
const semana = computed(() => diasDeSemana(foco.value, primer.value));

function mover(n: number): void {
  if (vista.value === 'mes') foco.value = sumarMeses(foco.value, n);
  else foco.value = sumarDias(foco.value, vista.value === 'semana' ? 7 * n : n);
}

const horaDe = (e: Chip): string =>
  e.todoElDia ? t.todoElDia : fmt({ hour: '2-digit', minute: '2-digit' }).format(e.inicio);
const rangoDe = (e: Chip): string => {
  if (e.todoElDia) return t.todoElDia;
  const h = fmt({ hour: '2-digit', minute: '2-digit' });
  return e.duracionMin > 0
    ? `${h.format(e.inicio)} – ${h.format(e.inicio + e.duracionMin * 60_000)}`
    : h.format(e.inicio);
};

const MAX_CHIPS = 3;

const dialogo = ref(false);
const editando = ref<Evento | null>(null);

function nuevo(dia = foco.value): void {
  editando.value = null;
  foco.value = dia;
  dialogo.value = true;
}
function abrir(e: Chip): void {
  if (e.origen === 'google') return;
  editando.value = agenda.estado?.eventos.find((x) => x.id === e.id) ?? null;
  if (editando.value) dialogo.value = true;
}
function irADia(d: number): void {
  foco.value = d;
  vista.value = 'dia';
}

const VISTAS: Vista[] = ['mes', 'semana', 'dia'];
</script>

<template>
  <div class="herr">
    <div class="barra">
      <div class="herr-fila">
        <NButton
          class="wc-boton-herramienta"
          ghost
          circle
          :aria-label="t.anterior"
          @click="mover(-1)"
        >
          <template #icon><NIcon :component="ChevronBack" /></template>
        </NButton>
        <NButton type="info" ghost @click="foco = hoy">{{ t.hoy }}</NButton>
        <NButton
          class="wc-boton-herramienta"
          ghost
          circle
          :aria-label="t.siguiente"
          @click="mover(1)"
        >
          <template #icon><NIcon :component="ChevronForward" /></template>
        </NButton>
      </div>
      <strong class="titulo" aria-live="polite">{{ titulo }}</strong>
      <div class="herr-fila">
        <Segmentos
          v-model="vista"
          :opciones="VISTAS.map((v) => ({ valor: v, etiqueta: t[v] }))"
          :etiqueta="t.vistaAria"
        />
        <NButton type="success" ghost @click="nuevo()">{{ t.nuevoEvento }}</NButton>
      </div>
    </div>

    <div v-if="vista === 'mes'" class="mes" role="grid">
      <div v-for="(c, i) in cabeceras" :key="i" class="cab" role="columnheader">{{ c }}</div>
      <div
        v-for="d in celdas"
        :key="d"
        class="celda"
        :class="{ fuera: !mismoMes(d, foco), hoy: mismoDia(d, hoy) }"
        role="gridcell"
      >
        <button class="num" type="button" @click="irADia(d)">{{ new Date(d).getDate() }}</button>
        <button
          v-for="e in eventosDelDia(todos, d).slice(0, MAX_CHIPS)"
          :key="e.id + e.origen"
          type="button"
          class="chip"
          :class="e.origen"
          :title="e.titulo"
          @click="abrir(e)"
        >
          <span class="hora">{{ horaDe(e) }}</span> {{ e.titulo }}
        </button>
        <button
          v-if="eventosDelDia(todos, d).length > MAX_CHIPS"
          type="button"
          class="mas"
          @click="irADia(d)"
        >
          {{ rellenar(t.masEventos, { n: eventosDelDia(todos, d).length - MAX_CHIPS }) }}
        </button>
      </div>
    </div>

    <div v-else-if="vista === 'semana'" class="semana">
      <div v-for="d in semana" :key="d" class="col" :class="{ hoy: mismoDia(d, hoy) }">
        <button class="cab-dia" type="button" @click="irADia(d)">
          {{ fmt({ weekday: 'short', day: 'numeric' }).format(d) }}
        </button>
        <button
          v-for="e in eventosDelDia(todos, d)"
          :key="e.id + e.origen"
          type="button"
          class="chip grande"
          :class="e.origen"
          @click="abrir(e)"
        >
          <span class="hora">{{ rangoDe(e) }}</span>
          <span>{{ e.titulo }}</span>
        </button>
      </div>
    </div>

    <div v-else class="dia">
      <p v-if="eventosDelDia(todos, foco).length === 0" class="herr-tenue">{{ t.sinEventosDia }}</p>
      <div
        v-for="e in eventosDelDia(todos, foco)"
        :key="e.id + e.origen"
        class="fila-dia"
        :class="e.origen"
      >
        <div class="rango">{{ rangoDe(e) }}</div>
        <div class="cuerpo">
          <button v-if="e.origen === 'propio'" type="button" class="enlace" @click="abrir(e)">
            {{ e.titulo }}
          </button>
          <strong v-else>{{ e.titulo }}</strong>
          <p v-if="e.notas" class="herr-tenue notas">{{ e.notas }}</p>
          <p v-if="e.origen === 'google'" class="herr-tenue">{{ t.deGoogle }}</p>
        </div>
      </div>
    </div>

    <div class="leyenda herr-tenue">
      <span class="punto propio"></span>{{ t.leyendaPropios }} <span class="punto google"></span
      >{{ t.leyendaGoogle }}
    </div>

    <DialogoEvento v-model:show="dialogo" :evento="editando" :dia="foco" />
  </div>
</template>

<style scoped>
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.titulo {
  font-size: var(--wc-texto-lg);
}
.titulo::first-letter {
  text-transform: uppercase;
}
/*
 * Rejilla del mes con bordes de 1 px iguales (QA 0.2.2, H-19): con «gap: 1px» sobre un fondo de
 * borde, el ancho del cajón (no múltiplo de 7) dejaba líneas dobles o borrosas. Ahora cada celda
 * pinta su borde derecho e inferior; la última columna no lleva derecho y la última fila cierra
 * por abajo.
 */
.mes {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  border: 1px solid var(--wc-borde);
  border-bottom: 0;
  border-radius: var(--wc-radio-md);
  overflow: hidden;
}
.mes > * {
  border-right: 1px solid var(--wc-borde);
  border-bottom: 1px solid var(--wc-borde);
}
.mes > :nth-child(7n) {
  border-right: 0;
}
.cab {
  padding: var(--wc-esp-2);
  background: var(--wc-superficie-hundida);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-align: center;
  text-transform: capitalize;
}
.celda {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  min-height: 96px;
  padding: var(--wc-esp-1);
  background: var(--wc-superficie-tarjeta);
}
.celda.fuera {
  background: var(--wc-superficie-hundida);
}
.celda.fuera .num {
  opacity: 0.75;
}
.num {
  align-self: flex-end;
  min-width: 24px;
  padding: var(--wc-esp-1);
  border: 0;
  border-radius: var(--wc-radio-completo);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-xs);
  cursor: pointer;
}
.celda.hoy .num {
  background: var(--acento);
  color: var(--wc-superficie-tarjeta);
  font-weight: 600;
}
.chip {
  display: block;
  width: 100%;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 0;
  border-left: 3px solid var(--acento);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--acento-rgb), 0.12);
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-xs);
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
.chip.google,
.punto.google {
  border-left-color: var(--wc-etiqueta-ok);
  background: color-mix(in srgb, var(--wc-etiqueta-ok) 14%, transparent);
  cursor: default;
}
.chip.grande {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  white-space: normal;
}
.hora {
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
}
.mas {
  border: 0;
  background: transparent;
  color: var(--wc-texto-secundario);
  font: inherit;
  font-size: var(--wc-texto-xs);
  text-align: left;
  cursor: pointer;
}
.num:focus-visible,
.chip:focus-visible,
.mas:focus-visible,
.cab-dia:focus-visible,
.enlace:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 1px;
}
.semana {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--wc-esp-2);
}
.col {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-height: 160px;
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.col.hoy {
  border-color: var(--acento);
}
.cab-dia {
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  text-align: left;
  text-transform: capitalize;
  cursor: pointer;
}
.dia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.fila-dia {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-left: 3px solid var(--acento);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.fila-dia.google {
  border-left-color: var(--wc-etiqueta-ok);
}
.rango {
  font-size: var(--wc-texto-sm);
  font-variant-numeric: tabular-nums;
  color: var(--wc-texto-secundario);
}
.cuerpo p {
  margin: var(--wc-esp-1) 0 0;
}
.notas {
  white-space: pre-wrap;
}
.enlace {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--acento);
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.leyenda {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-4);
}
.punto {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: var(--wc-esp-1);
  border-radius: var(--wc-radio-completo);
  background: var(--acento);
}
.punto.google {
  background: var(--wc-etiqueta-ok);
}
@media (max-width: 760px) {
  .semana {
    grid-template-columns: 1fr;
  }
}
</style>
