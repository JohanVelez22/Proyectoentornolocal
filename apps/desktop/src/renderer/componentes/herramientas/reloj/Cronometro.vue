<script setup lang="ts">
import { NButton } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useCopiar } from '../../../composables/useHerramienta';
import { textos } from '../../../i18n';
import {
  MAX_VUELTAS,
  corriendo,
  extremos,
  formatoCronometro,
  textoDeVueltas,
  transcurrido,
} from '../../../utilidades/reloj';
import { useReloj } from '../../../stores/agenda';

const t = textos.reloj.cronometro;
const reloj = useReloj();
const copiar = useCopiar();

const ahora = ref(reloj.ahoraCrono());
let cuadro = 0;
function tic(): void {
  ahora.value = reloj.ahoraCrono();
  cuadro = requestAnimationFrame(tic);
}
onMounted(() => {
  cuadro = requestAnimationFrame(tic);
});
onBeforeUnmount(() => cancelAnimationFrame(cuadro));

const e = computed(() => reloj.cronometro);
const enMarcha = computed(() => corriendo(e.value));
const texto = computed(() => formatoCronometro(transcurrido(e.value, ahora.value)));
const marcas = computed(() => extremos(e.value.vueltas));
const vueltasInversas = computed(() => [...e.value.vueltas].reverse());
const hayTiempo = computed(() => e.value.acumuladoMs > 0 || enMarcha.value);

const alternar = (): void =>
  enMarcha.value ? reloj.pausarCronometro() : reloj.arrancarCronometro();
const copiarVueltas = (): Promise<void> =>
  copiar(textoDeVueltas(e.value.vueltas, [t.numero, t.parcial, t.total]));
</script>

<template>
  <div class="herr">
    <div class="wc-tarjeta-tema wc-tarjeta-tema--fija pantalla">
      <output class="tiempo" role="timer" aria-live="off">{{ texto }}</output>
    </div>
    <div class="herr-fila">
      <NButton type="primary" @click="alternar">
        {{ enMarcha ? t.pausar : hayTiempo ? t.reanudar : t.iniciar }}
      </NButton>
      <NButton
        type="info"
        ghost
        :disabled="!enMarcha || e.vueltas.length >= MAX_VUELTAS"
        @click="reloj.vueltaCronometro()"
        >{{ t.vuelta }}</NButton
      >
      <NButton
        type="warning"
        ghost
        :disabled="!hayTiempo && e.vueltas.length === 0"
        @click="reloj.reiniciarCronometro()"
        >{{ t.reiniciar }}</NButton
      >
      <NButton type="info" ghost :disabled="e.vueltas.length === 0" @click="copiarVueltas">{{
        t.copiar
      }}</NButton>
    </div>
    <p v-if="e.vueltas.length >= MAX_VUELTAS" class="herr-tenue">{{ t.maxVueltas }}</p>
    <p v-if="e.vueltas.length === 0" class="herr-tenue">{{ t.sinVueltas }}</p>
    <table v-else class="wc-tabla tabla">
      <thead>
        <tr>
          <th scope="col">{{ t.numero }}</th>
          <th scope="col">{{ t.parcial }}</th>
          <th scope="col">{{ t.total }}</th>
          <th scope="col"></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="v in vueltasInversas" :key="v.n">
          <td>{{ v.n }}</td>
          <td>{{ formatoCronometro(v.parcialMs) }}</td>
          <td>{{ formatoCronometro(v.totalMs) }}</td>
          <td class="marca">
            <span v-if="marcas && marcas.mejor === v.n - 1" class="mejor">{{ t.mejor }}</span>
            <span v-else-if="marcas && marcas.peor === v.n - 1" class="peor">{{ t.peor }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.pantalla {
  display: flex;
  justify-content: center;
}
.tiempo {
  font-size: var(--wc-texto-2xl);
  font-weight: 600;
  font-family: var(--fuente-mono);
  font-variant-numeric: tabular-nums;
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.tabla th,
.tabla td {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-bottom: 1px solid var(--wc-borde);
  text-align: left;
}
.tabla th {
  font-family: var(--fuente);
  font-size: var(--wc-texto-xs);
}
.marca {
  font-family: var(--fuente);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.mejor {
  color: var(--wc-etiqueta-ok);
}
.peor {
  color: var(--wc-etiqueta-error);
}
</style>
