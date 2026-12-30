<script setup lang="ts">
import { Alarm, TrashOutline } from '@vicons/ionicons5';
import { NButton, NInput, NModal, NSwitch, NIcon } from 'naive-ui';
import type { SonidoReloj } from '@pel/core';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { Alarma } from '../../../../shared/api';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { formatearHora, localeIntl, textos } from '../../../i18n';
import { rellenar } from '../../../utilidades/equipo';
import { faltaTexto } from '../../../utilidades/reloj';
import { useReloj } from '../../../stores/agenda';
import CampoHora from '../../CampoHora.vue';
import SelectorTono from './SelectorTono.vue';
import Desplegable from '../../Desplegable.vue';
import EstadoVacio from '../../EstadoVacio.vue';

const t = textos.reloj.alarmas;
const reloj = useReloj();
const { ejecutar, ocupado } = useAccion();

const ahora = ref(Date.now());
let intervalo: ReturnType<typeof setInterval> | null = null;
onMounted(() => (intervalo = setInterval(() => (ahora.value = Date.now()), 30_000)));
onBeforeUnmount(() => intervalo && clearInterval(intervalo));

const lista = computed(() =>
  [...(reloj.estado?.alarmas ?? [])].sort((a, b) => a.hora.localeCompare(b.hora)),
);

/** Nombres cortos de los días (lunes primero), del idioma activo. */
const DIAS_ORDEN = [1, 2, 3, 4, 5, 6, 0];
const nombreDia = (d: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { weekday: 'short' }).format(new Date(2026, 0, 4 + d));

// ---- formulario
const abierto = ref(false);
const editando = ref<Alarma | null>(null);
const hora = ref('07:00');
const etiqueta = ref('');
const dias = ref<number[]>([]);
const sonido = ref<SonidoReloj>('marimba');
const posponerMin = ref(10);
const error = ref<string | null>(null);

const opcionesPosponer = computed(() =>
  [5, 10, 15, 30].map((n) => ({ label: rellenar(t.posponerMinutos, { n }), value: n })),
);

function abrirForm(a: Alarma | null): void {
  editando.value = a;
  hora.value = a?.hora ?? '07:00';
  etiqueta.value = a?.etiqueta ?? '';
  dias.value = [...(a?.dias ?? [])];
  sonido.value = a?.sonido ?? 'marimba';
  posponerMin.value = a?.posponerMin ?? 10;
  error.value = null;
  abierto.value = true;
}

const alternarDia = (d: number): void => {
  dias.value = dias.value.includes(d) ? dias.value.filter((x) => x !== d) : [...dias.value, d];
};
const preset = (v: number[]): void => void (dias.value = v);
const mismoConjunto = (v: number[]): boolean =>
  v.length === dias.value.length && v.every((x) => dias.value.includes(x));

const datos = (activa: boolean): Record<string, unknown> => ({
  etiqueta: etiqueta.value.trim(),
  hora: hora.value,
  dias: dias.value,
  activa,
  sonido: sonido.value,
  posponerMin: posponerMin.value,
});

async function guardar(): Promise<void> {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora.value)) {
    error.value = t.horaInvalida;
    return;
  }
  const id = editando.value?.id;
  const d = datos(editando.value?.activa ?? true) as never;
  const r = await ejecutar('alarma-guardar', () =>
    id ? api().reloj.editarAlarma(id, d) : api().reloj.crearAlarma(d),
  );
  if (r) abierto.value = false;
}

async function alternarActiva(a: Alarma, activa: boolean): Promise<void> {
  await ejecutar('alarma-activa', () =>
    api().reloj.editarAlarma(a.id, {
      etiqueta: a.etiqueta,
      hora: a.hora,
      dias: a.dias,
      activa,
      sonido: a.sonido,
      posponerMin: a.posponerMin,
    }),
  );
}

const borrando = ref<string | null>(null);
async function borrar(id: string): Promise<void> {
  await ejecutar('alarma-borrar', () => api().reloj.borrarAlarma(id));
  borrando.value = null;
}

function diasTexto(a: Alarma): string {
  if (a.dias.length === 0) return t.unaVez;
  if (a.dias.length === 7) return t.todosLosDias;
  return DIAS_ORDEN.filter((d) => a.dias.includes(d))
    .map(nombreDia)
    .join(' · ');
}
const suena = (a: Alarma): string =>
  a.activa && (a.aplazadaHasta ?? a.proxima) !== null
    ? rellenar(t.suenaEn, {
        tiempo: faltaTexto((a.aplazadaHasta ?? a.proxima) as number, ahora.value),
      })
    : t.apagada;
</script>

<template>
  <div class="herr">
    <div class="herr-fila">
      <NButton type="primary" ghost @click="abrirForm(null)">{{ t.nueva }}</NButton>
    </div>
    <p class="herr-tenue">{{ t.nota }}</p>
    <EstadoVacio
      v-if="lista.length === 0"
      :icono="Alarm"
      :titulo="t.vacioTitulo"
      :texto="t.vacioTexto"
    />
    <div v-else class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha">
      <article
        v-for="a in lista"
        :key="a.id"
        class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta"
        :class="{ apagada: !a.activa }"
      >
        <div class="cabeza">
          <span class="hora">{{ formatearHora(a.hora) }}</span>
          <NSwitch
            :value="a.activa"
            :aria-label="t.activa"
            @update:value="(v: boolean) => alternarActiva(a, v)"
          />
        </div>
        <strong class="nombre">{{ a.etiqueta || t.sinEtiqueta }}</strong>
        <span class="herr-tenue">{{ diasTexto(a) }} · {{ textos.reloj.sonidos[a.sonido] }}</span>
        <span class="herr-tenue">{{ suena(a) }}</span>
        <div class="herr-fila acciones">
          <template v-if="borrando !== a.id">
            <NButton type="warning" ghost size="small" @click="abrirForm(a)">{{
              textos.agenda.comunes.editar
            }}</NButton>
            <NButton ghost size="small" type="error" @click="borrando = a.id"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ textos.agenda.comunes.eliminar }}</NButton
            >
          </template>
          <template v-else>
            <span class="herr-tenue">{{ t.confirmarEliminar }}</span>
            <NButton
              ghost
              size="small"
              type="error"
              :loading="ocupado('alarma-borrar')"
              @click="borrar(a.id)"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ textos.agenda.evento.confirmarSi }}</NButton
            >
            <NButton ghost size="small" @click="borrando = null">{{
              textos.agenda.evento.confirmarNo
            }}</NButton>
          </template>
        </div>
      </article>
    </div>

    <NModal
      v-model:show="abierto"
      preset="card"
      :title="editando ? t.tituloEditar : t.tituloNueva"
      :style="{ width: 'min(480px, calc(100vw - 32px))' }"
      :bordered="false"
    >
      <div class="form">
        <div>
          <div class="herr-etiqueta">{{ t.hora }}</div>
          <CampoHora v-model="hora" />
        </div>
        <div>
          <div class="herr-etiqueta">{{ t.etiqueta }}</div>
          <NInput v-model:value="etiqueta" :placeholder="t.etiquetaMarcador" maxlength="80" />
        </div>
        <div>
          <div class="herr-etiqueta">{{ t.dias }}</div>
          <div class="herr-fila">
            <NButton
              v-for="d in DIAS_ORDEN"
              :key="d"
              size="small"
              ghost
              :type="dias.includes(d) ? 'primary' : 'default'"
              :class="{ 'wc-boton-herramienta': !dias.includes(d) }"
              :aria-pressed="dias.includes(d)"
              @click="alternarDia(d)"
              >{{ nombreDia(d) }}</NButton
            >
          </div>
          <div class="herr-fila presets">
            <NButton
              size="small"
              ghost
              :type="mismoConjunto([]) ? 'primary' : 'default'"
              :class="{ 'wc-boton-herramienta': !mismoConjunto([]) }"
              @click="preset([])"
              >{{ t.unaVez }}</NButton
            >
            <NButton
              size="small"
              ghost
              :type="mismoConjunto([0, 1, 2, 3, 4, 5, 6]) ? 'primary' : 'default'"
              :class="{ 'wc-boton-herramienta': !mismoConjunto([0, 1, 2, 3, 4, 5, 6]) }"
              @click="preset([0, 1, 2, 3, 4, 5, 6])"
              >{{ t.todosLosDias }}</NButton
            >
            <NButton
              size="small"
              ghost
              :type="mismoConjunto([1, 2, 3, 4, 5]) ? 'primary' : 'default'"
              :class="{ 'wc-boton-herramienta': !mismoConjunto([1, 2, 3, 4, 5]) }"
              @click="preset([1, 2, 3, 4, 5])"
              >{{ t.entreSemana }}</NButton
            >
          </div>
        </div>
        <div>
          <div class="herr-etiqueta">{{ t.sonido }}</div>
          <SelectorTono v-model="sonido" />
        </div>
        <div>
          <div class="herr-etiqueta">{{ t.posponer }}</div>
          <Desplegable
            v-model:value="posponerMin"
            :options="opcionesPosponer"
            :filterable="false"
          />
        </div>
        <p v-if="error" class="herr-error">{{ error }}</p>
      </div>
      <template #footer>
        <div class="herr-fila pie">
          <NButton ghost @click="abierto = false">{{ textos.agenda.comunes.cancelar }}</NButton>
          <NButton type="primary" :loading="ocupado('alarma-guardar')" @click="guardar">{{
            textos.agenda.comunes.guardar
          }}</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  height: 100%;
}
.tarjeta.apagada .hora,
.tarjeta.apagada .nombre {
  opacity: 0.6;
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.hora {
  font-size: var(--wc-texto-2xl);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.nombre {
  overflow-wrap: anywhere;
}
.acciones {
  margin-top: auto;
  padding-top: var(--wc-esp-2);
}
.form {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.campo-hora {
  display: flex;
  flex-direction: column;
}
.nativo {
  box-sizing: border-box;
  width: 160px;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-elevada);
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-lg);
  color-scheme: light;
}
:root[data-tema='oscuro'] .nativo {
  color-scheme: dark;
}
.presets {
  margin-top: var(--wc-esp-2);
}
.mitad {
  width: 200px;
  max-width: 100%;
}
.pie {
  justify-content: flex-end;
}
</style>
