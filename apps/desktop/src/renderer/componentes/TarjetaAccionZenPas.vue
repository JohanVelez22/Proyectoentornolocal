<script setup lang="ts">
/**
 * Lo que Zen-Pas propone hacer. Nada ocurre hasta pulsar el botón; después la tarjeta se queda en
 * esmeralda con la ruta de lo que hizo y un enlace que lleva justo ahí.
 */
import {
  AlarmOutline,
  BuildOutline,
  CalendarOutline,
  Checkmark,
  DocumentTextOutline,
  NotificationsOutline,
  ServerOutline,
  TimerOutline,
} from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { computed, type Component } from 'vue';
import { useRouter } from 'vue-router';
import type { AccionZenPas } from '@pel/core';
import { formatearFecha, textos } from '../i18n';
import { useServicios } from '../stores/servicios';
import type { PropuestaZenPas } from '../stores/lobo';
import { destinoDe, pedirHerramienta } from '../utilidades/accionesZenPas';
import { destinoInstalar, destinoServicio } from '../utilidades/foco';

const props = defineProps<{ propuesta: PropuestaZenPas }>();
defineEmits<{ hacer: []; descartar: [] }>();

const t = textos.r17.zenpas;
const router = useRouter();
const servicios = useServicios();

const ICONOS: Record<AccionZenPas['tipo'], Component> = {
  recordatorio: NotificationsOutline,
  evento: CalendarOutline,
  alarma: AlarmOutline,
  temporizador: TimerOutline,
  nota: DocumentTextOutline,
  herramienta: BuildOutline,
  servicio: ServerOutline,
};
const a = computed(() => props.propuesta.accion);
const destino = computed(() => destinoDe(a.value));
const fecha = (ms: number): string => formatearFecha(ms, { dateStyle: 'full', timeStyle: 'short' });

/** El servicio del que habla, si existe en este equipo. */
const servicio = computed(() =>
  a.value.tipo === 'servicio' ? (servicios.porId[a.value.id] ?? null) : null,
);
const falta = computed(
  () =>
    a.value.tipo === 'servicio' && servicio.value === null && props.propuesta.estado !== 'hecho',
);

const titulo = computed(() => {
  const x = a.value;
  switch (x.tipo) {
    case 'recordatorio':
    case 'evento':
      return x.titulo;
    case 'alarma':
      return x.etiqueta ? `${x.hora} · ${x.etiqueta}` : x.hora;
    case 'temporizador': {
      const d = t.duracion(Math.round(x.minutos * 100) / 100);
      return x.etiqueta ? `${d} · ${x.etiqueta}` : d;
    }
    case 'nota':
      return x.titulo || x.cuerpo.slice(0, 60);
    case 'herramienta':
      return destino.value.ruta.split(' › ').at(-1) ?? x.id;
    default:
      return `${t.operaciones[x.operacion]} ${servicio.value?.nombre ?? x.id}`;
  }
});
const detalle = computed(() => {
  const x = a.value;
  if (x.tipo === 'recordatorio') {
    const repite = x.repetir === 'ninguna' ? '' : ` · ${t.repite[x.repetir]}`;
    return `${fecha(x.cuando)}${repite}`;
  }
  if (x.tipo === 'evento') return `${fecha(x.inicio)} · ${t.duracion(x.duracionMin)}`;
  if (x.tipo === 'alarma') return t.proximaVez;
  if (x.tipo === 'nota' && x.cuerpo !== x.titulo) return x.cuerpo;
  return '';
});
const boton = computed(() =>
  a.value.tipo === 'servicio' ? t.operaciones[a.value.operacion] : t.hacer[a.value.tipo],
);

function ver(): void {
  const d = destino.value;
  if (d.servicio) {
    void router.push(destinoServicio(d.servicio));
    return;
  }
  if (d.herramienta) pedirHerramienta(d.herramienta);
  void router.push({ name: 'herramientas' });
}
function instalar(): void {
  if (a.value.tipo === 'servicio') void router.push(destinoInstalar(a.value.id));
}
</script>

<template>
  <section
    class="accion"
    :class="{ hecha: propuesta.estado === 'hecho' }"
    :aria-label="t.grupo"
    :data-accion="a.tipo"
    :data-estado="propuesta.estado"
  >
    <span class="icono" aria-hidden="true">
      <NIcon :size="18">
        <Checkmark v-if="propuesta.estado === 'hecho'" />
        <component :is="ICONOS[a.tipo]" v-else />
      </NIcon>
    </span>
    <div class="cuerpo">
      <p class="tipo">{{ t.tipos[a.tipo] }}</p>
      <p class="titulo">{{ titulo }}</p>
      <p v-if="detalle" class="detalle">{{ detalle }}</p>

      <div role="status">
        <p v-if="propuesta.estado === 'hecho'" class="hecho">
          <strong>{{ t.hecho }}.</strong> {{ t.estaEn }} {{ destino.ruta }}
        </p>
        <p v-else-if="propuesta.estado === 'descartada'" class="detalle">{{ t.descartada }}</p>
        <p v-else-if="falta" class="detalle">{{ t.servicioAusente }}</p>
      </div>
      <p v-if="propuesta.estado === 'error'" class="fallo" role="alert">{{ propuesta.error }}</p>

      <div v-if="propuesta.estado !== 'descartada'" class="botones">
        <button
          v-if="propuesta.estado === 'hecho'"
          type="button"
          class="si"
          data-testid="zenpas-ver"
          @click="ver"
        >
          {{ t.ver }}
        </button>
        <button v-else-if="falta" type="button" class="si" @click="instalar">
          {{ t.instalar }}
        </button>
        <template v-else>
          <button
            type="button"
            class="si"
            data-testid="zenpas-hacer"
            :disabled="propuesta.estado === 'haciendo'"
            @click="$emit('hacer')"
          >
            {{ propuesta.estado === 'haciendo' ? t.haciendo : boton }}
          </button>
          <button
            type="button"
            class="no"
            data-testid="zenpas-descartar"
            :disabled="propuesta.estado === 'haciendo'"
            @click="$emit('descartar')"
          >
            {{ t.descartar }}
          </button>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.accion {
  --tono: var(--acento);
  display: flex;
  gap: var(--wc-esp-3);
  margin-top: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid color-mix(in srgb, var(--tono) 32%, transparent);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--tono) 7%, transparent);
  transition:
    background-color 200ms ease,
    border-color 200ms ease;
}
.accion.hecha {
  --tono: var(--wc-hecho);
}
.icono {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--wc-radio-md);
  color: var(--tono);
  background: color-mix(in srgb, var(--tono) 14%, transparent);
}
.cuerpo {
  flex: 1;
  min-width: 0;
}
.cuerpo p {
  margin: 0;
  overflow-wrap: anywhere;
}
.tipo {
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  color: var(--tono);
}
.titulo {
  font-weight: 600;
}
.detalle,
.hecho,
.fallo {
  font-size: var(--wc-texto-xs);
}
.detalle {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}
.detalle::first-letter {
  text-transform: uppercase;
}
.hecho {
  color: var(--wc-hecho);
}
.fallo {
  color: var(--wc-etiqueta-error);
}
.botones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
button {
  min-height: 32px;
  padding: 0 var(--wc-esp-3);
  border: 1px solid var(--tono);
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
button:hover {
  background: color-mix(in srgb, var(--tono) 12%, transparent);
}
button:focus-visible {
  outline: 2px solid var(--tono);
  outline-offset: 2px;
}
button:disabled {
  opacity: 0.6;
  cursor: progress;
}
.no {
  border-color: var(--wc-borde);
}
@media (prefers-reduced-motion: reduce) {
  .accion {
    transition: none;
  }
}
</style>
