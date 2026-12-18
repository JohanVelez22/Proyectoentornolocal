<script setup lang="ts">
/**
 * «¿Qué recordatorios tengo?» (17-dic): lo que hay en la Agenda o el Reloj, contestado aquí mismo.
 * No pasa por ningún modelo, así que la agenda nunca sale del equipo.
 */
import {
  AlarmOutline,
  CalendarOutline,
  DocumentTextOutline,
  NotificationsOutline,
  TimerOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, type Component } from 'vue';
import { useRouter } from 'vue-router';
import { palabrasClave, type ConsultaZenPas } from '@pel/core';
import { formatearHora, textos } from '../i18n';
import { useAgenda, useReloj } from '../stores/agenda';
import { pedirHerramienta } from '../utilidades/accionesZenPas';
import { cuandoEs } from '../utilidades/cercanos';

const props = defineProps<{ consulta: ConsultaZenPas }>();
const t = textos.r19.bot;
const router = useRouter();
const agenda = useAgenda();
const reloj = useReloj();
void agenda.iniciar().catch(() => undefined);
void reloj.iniciar().catch(() => undefined);

const MAXIMO = 8;
type Tipo = ConsultaZenPas['tipo'];
interface Fila {
  id: string;
  tipo: Exclude<Tipo, 'agenda'>;
  titulo: string;
  detalle: string;
  orden: number;
}
const ICONOS: Record<Fila['tipo'], Component> = {
  recordatorio: NotificationsOutline,
  evento: CalendarOutline,
  alarma: AlarmOutline,
  nota: DocumentTextOutline,
  temporizador: TimerOutline,
};
const PESTANA: Record<Tipo, { id: string; pestana: string }> = {
  agenda: { id: 'agenda', pestana: 'calendario' },
  recordatorio: { id: 'agenda', pestana: 'recordatorios' },
  evento: { id: 'agenda', pestana: 'calendario' },
  nota: { id: 'agenda', pestana: 'notas' },
  alarma: { id: 'reloj', pestana: 'alarmas' },
  temporizador: { id: 'reloj', pestana: 'temporizador' },
};

const quiere = (x: Fila['tipo']): boolean =>
  props.consulta.tipo === x ||
  (props.consulta.tipo === 'agenda' && (x === 'recordatorio' || x === 'evento'));

/** Hasta cuándo se mira: hoy, mañana (solo ese día) o esta semana. */
const plazo = computed<[number, number]>(() => {
  const ahora = Date.now();
  const dia = (n: number): number => {
    const d = new Date(ahora);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
  };
  const { dias } = props.consulta;
  if (dias === null) return [ahora, Number.POSITIVE_INFINITY];
  if (dias === 1) return [dia(1), dia(2)];
  return [ahora, dia(dias === 0 ? 1 : 8)];
});
const enPlazo = (ms: number): boolean => ms >= plazo.value[0] && ms < plazo.value[1];

const filas = computed<Fila[]>(() => {
  const ahora = Date.now();
  const r: Fila[] = [];
  const a = agenda.estado;
  const k = reloj.estado;
  if (a && quiere('recordatorio'))
    for (const x of a.recordatorios)
      if (x.proximo !== null && enPlazo(x.proximo))
        r.push({
          id: x.id,
          tipo: 'recordatorio',
          titulo: x.titulo,
          detalle: cuandoEs(x.proximo, ahora),
          orden: x.proximo,
        });
  if (a && quiere('evento'))
    for (const x of a.eventos)
      if (enPlazo(x.todoElDia ? x.inicio + 86_399_000 : x.inicio))
        r.push({
          id: x.id,
          tipo: 'evento',
          titulo: x.titulo,
          detalle: cuandoEs(x.inicio, ahora, x.todoElDia),
          orden: x.inicio,
        });
  if (a && quiere('nota'))
    for (const x of a.notas)
      r.push({
        id: x.id,
        tipo: 'nota',
        titulo: x.titulo || x.cuerpo.slice(0, 80),
        detalle: x.titulo ? x.cuerpo.replace(/\s+/g, ' ').slice(0, 90) : '',
        orden: -x.modificado,
      });
  if (k && quiere('alarma'))
    for (const x of k.alarmas)
      r.push({
        id: x.id,
        tipo: 'alarma',
        titulo: formatearHora(x.hora),
        detalle: [x.etiqueta, x.activa ? '' : t.apagada].filter(Boolean).join(' · '),
        orden: x.proxima ?? Number.POSITIVE_INFINITY,
      });
  if (k && quiere('temporizador'))
    for (const x of k.temporizadores)
      r.push({
        id: x.id,
        tipo: 'temporizador',
        titulo: x.etiqueta || textos.reloj.pestanas.temporizador,
        detalle: textos.r17.zenpas.duracion(Math.round(x.duracionMs / 6000) / 10),
        orden: 0,
      });
  const { busca } = props.consulta;
  return r
    .filter((f) => {
      const dice = palabrasClave(`${f.titulo} ${f.detalle}`);
      return busca.every((p) => dice.some((d) => d.startsWith(p) || p.startsWith(d)));
    })
    .sort((x, y) => x.orden - y.orden);
});
const visibles = computed(() => filas.value.slice(0, MAXIMO));
const cargado = computed(() => agenda.estado !== null && reloj.estado !== null);

function abrir(tipo: Tipo): void {
  pedirHerramienta(PESTANA[tipo]);
  void router.push({ name: 'herramientas' });
}
</script>

<template>
  <section class="lista-zp" data-testid="zenpas-lista" :aria-label="t.esto">
    <p v-if="cargado && filas.length === 0" class="vacia">{{ t.nada }}</p>
    <ul v-else>
      <li v-for="f in visibles" :key="f.id">
        <NIcon class="icono" :size="16" aria-hidden="true"
          ><component :is="ICONOS[f.tipo]"
        /></NIcon>
        <button type="button" class="dato" @click="abrir(f.tipo)">
          <span class="titulo">{{ f.titulo }}</span>
          <span v-if="f.detalle" class="detalle">{{ f.detalle }}</span>
        </button>
      </li>
    </ul>
    <p v-if="filas.length > visibles.length" class="vacia">
      {{ t.mas(filas.length - visibles.length) }}
    </p>
    <NButton size="small" type="primary" ghost @click="abrir(consulta.tipo)">{{ t.abrir }}</NButton>
  </section>
</template>

<style scoped>
.lista-zp {
  margin-top: var(--wc-esp-2);
}
ul {
  margin: 0 0 var(--wc-esp-3);
  padding: 0;
  list-style: none;
}
li {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) 0;
}
li + li {
  border-top: 1px solid var(--wc-borde-suave);
}
.icono {
  flex: none;
  margin-top: var(--wc-esp-1);
  color: var(--acento);
}
.dato {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.dato:hover .titulo {
  text-decoration: underline;
}
.dato:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.titulo {
  display: block;
  font-weight: 600;
}
.detalle {
  display: block;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.detalle::first-letter {
  text-transform: uppercase;
}
.vacia {
  margin: 0 0 var(--wc-esp-2);
  color: var(--wc-texto-secundario);
}
</style>
