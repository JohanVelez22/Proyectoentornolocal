<script setup lang="ts">
import { NButton, NInput, NInputNumber, NProgress } from 'naive-ui';
import { SONIDOS_RELOJ, type SonidoReloj } from '@pel/core';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { Temporizador } from '../../../../shared/api';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { textos } from '../../../i18n';
import { rellenar } from '../../../utilidades/equipo';
import { duracionDe, formatoTemporizador } from '../../../utilidades/reloj';
import { reproducir } from '../../../utilidades/sonidos';
import { useReloj } from '../../../stores/agenda';
import Desplegable from '../../Desplegable.vue';

const t = textos.reloj.temporizador;
const reloj = useReloj();
const { ejecutar, ocupado } = useAccion();

const ahora = ref(Date.now());
let intervalo: ReturnType<typeof setInterval> | null = null;
onMounted(() => (intervalo = setInterval(() => (ahora.value = Date.now()), 250)));
onBeforeUnmount(() => intervalo && clearInterval(intervalo));

const PRESETS = [1, 5, 10, 25];
const horas = ref(0);
const minutos = ref(10);
const segundos = ref(0);
const etiqueta = ref('');
const sonido = ref<SonidoReloj>('campana');
const error = ref<string | null>(null);

const opcionesSonido = computed(() =>
  SONIDOS_RELOJ.map((s) => ({ label: textos.reloj.sonidos[s], value: s })),
);
const lista = computed(() => reloj.estado?.temporizadores ?? []);

const crear = (duracionMs: number, nombre = etiqueta.value): Promise<unknown> =>
  ejecutar('tmp-crear', () =>
    api().reloj.crearTemporizador({ etiqueta: nombre, duracionMs, sonido: sonido.value }),
  );

function iniciarMedida(): void {
  error.value = null;
  const d = duracionDe(horas.value ?? 0, minutos.value ?? 0, segundos.value ?? 0);
  if (d === null) {
    error.value = t.duracionInvalida;
    return;
  }
  void crear(d);
}

const restante = (x: Temporizador): number =>
  x.estado === 'corriendo' && x.finMs !== null ? Math.max(0, x.finMs - ahora.value) : x.restanteMs;
const porcentaje = (x: Temporizador): number =>
  Math.round(((x.duracionMs - restante(x)) / x.duracionMs) * 100);

const accion = (clave: string, fn: () => Promise<unknown>): Promise<unknown> => ejecutar(clave, fn);
const probar = (): void => void reproducir(sonido.value);
</script>

<template>
  <div class="herr">
    <section class="bloque">
      <div class="herr-etiqueta">{{ t.presets }}</div>
      <div class="herr-fila">
        <NButton
          v-for="p in PRESETS"
          :key="p"
          ghost
          :loading="ocupado('tmp-crear')"
          @click="crear(p * 60_000, '')"
          >{{ rellenar(t.presetMin, { n: p }) }}</NButton
        >
      </div>
    </section>

    <section class="bloque">
      <div class="herr-etiqueta">{{ t.personalizado }}</div>
      <div class="herr-fila">
        <label class="num"
          ><span class="herr-tenue">{{ t.horas }}</span
          ><NInputNumber v-model:value="horas" :min="0" :max="24" :precision="0"
        /></label>
        <label class="num"
          ><span class="herr-tenue">{{ t.minutos }}</span
          ><NInputNumber v-model:value="minutos" :min="0" :max="59" :precision="0"
        /></label>
        <label class="num"
          ><span class="herr-tenue">{{ t.segundos }}</span
          ><NInputNumber v-model:value="segundos" :min="0" :max="59" :precision="0"
        /></label>
      </div>
      <div class="herr-fila">
        <div class="campo">
          <div class="herr-etiqueta">{{ t.etiqueta }}</div>
          <NInput v-model:value="etiqueta" :placeholder="t.etiquetaMarcador" maxlength="80" />
        </div>
        <div class="campo">
          <div class="herr-etiqueta">{{ t.sonido }}</div>
          <Desplegable v-model:value="sonido" :options="opcionesSonido" :filterable="false" />
        </div>
      </div>
      <div class="herr-fila">
        <NButton type="primary" :loading="ocupado('tmp-crear')" @click="iniciarMedida">{{
          t.iniciar
        }}</NButton>
        <NButton type="info" ghost @click="probar">{{ textos.reloj.alarmas.probar }}</NButton>
      </div>
      <p v-if="error" class="herr-error">{{ error }}</p>
      <p class="herr-tenue">{{ t.nota }}</p>
    </section>

    <p v-if="lista.length === 0" class="herr-tenue">{{ t.vacio }}</p>
    <div v-else class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha">
      <article
        v-for="x in lista"
        :key="x.id"
        class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta"
        :class="{ fin: x.estado === 'terminado' }"
      >
        <strong class="nombre">{{ x.etiqueta || t.sinNombre }}</strong>
        <output class="tiempo" role="timer">{{
          x.estado === 'terminado' ? t.terminado : formatoTemporizador(restante(x))
        }}</output>
        <NProgress
          type="line"
          :percentage="x.estado === 'terminado' ? 100 : porcentaje(x)"
          :show-indicator="false"
          :height="6"
        />
        <span v-if="x.estado === 'pausado'" class="herr-tenue">{{ t.pausado }}</span>
        <div class="herr-fila acciones">
          <NButton
            v-if="x.estado === 'corriendo'"
            type="warning"
            ghost
            size="small"
            @click="accion('tmp', () => api().reloj.pausarTemporizador(x.id))"
            >{{ t.pausar }}</NButton
          >
          <NButton
            v-else-if="x.estado === 'pausado'"
            type="warning"
            ghost
            size="small"
            @click="accion('tmp', () => api().reloj.reanudarTemporizador(x.id))"
            >{{ t.reanudar }}</NButton
          >
          <NButton
            type="warning"
            ghost
            size="small"
            @click="accion('tmp', () => api().reloj.reiniciarTemporizador(x.id))"
            >{{ t.reiniciar }}</NButton
          >
          <NButton
            type="error"
            ghost
            size="small"
            @click="accion('tmp', () => api().reloj.borrarTemporizador(x.id))"
            >{{ t.quitar }}</NButton
          >
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.num {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  width: 120px;
}
.campo {
  width: 240px;
  max-width: 100%;
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  height: 100%;
}
.tarjeta.fin {
  border-color: var(--wc-etiqueta-ok);
}
.nombre {
  overflow-wrap: anywhere;
}
.tiempo {
  font-size: var(--wc-texto-2xl);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.acciones {
  margin-top: auto;
}
</style>
