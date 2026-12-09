<script setup lang="ts">
import { NButton } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { localeIntl, textos } from '../../../i18n';
import { rellenar } from '../../../utilidades/equipo';
import { desfaseRespectoLocal, textoDesfase } from '../../../utilidades/reloj';
import { inicioDelDia } from '../../../utilidades/agenda';
import { useReloj } from '../../../stores/agenda';
import Desplegable from '../../Desplegable.vue';

const t = textos.reloj.zonas;
const reloj = useReloj();
const { ejecutar } = useAccion();

const ahora = ref(Date.now());
let intervalo: ReturnType<typeof setInterval> | null = null;
onMounted(() => {
  intervalo = setInterval(() => (ahora.value = Date.now()), 1000);
});
onBeforeUnmount(() => {
  if (intervalo) clearInterval(intervalo);
});

const zonaLocal = Intl.DateTimeFormat().resolvedOptions().timeZone;
const todas = (() => {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return [zonaLocal];
  }
})();
const elegidas = computed(() => reloj.estado?.zonas ?? []);
const opciones = computed(() =>
  ['UTC', ...todas.filter((z) => z !== 'UTC')]
    .filter((z) => !elegidas.value.includes(z))
    .map((z) => ({ label: z.replace(/_/g, ' '), value: z })),
);
const nueva = ref<string | null>(null);

const fmt = (z: string | undefined, o: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(localeIntl.value, { ...o, ...(z ? { timeZone: z } : {}) }).format(
    ahora.value,
  );

function relativoDia(z: string): string {
  const aqui = fmt(undefined, { year: 'numeric', month: 'numeric', day: 'numeric' });
  const alli = fmt(z, { year: 'numeric', month: 'numeric', day: 'numeric' });
  if (aqui === alli) return t.hoy;
  const f = (n: number): string =>
    new Intl.DateTimeFormat(localeIntl.value, {
      timeZone: z,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).format(inicioDelDia(ahora.value) + n * 86_400_000 + 43_200_000);
  return alli === f(1) ? t.manana : t.ayer;
}

function etiquetaDesfase(z: string): string {
  const m = desfaseRespectoLocal(ahora.value, z);
  return m === 0 ? t.mismaHora : rellenar(m > 0 ? t.adelanto : t.atraso, { n: textoDesfase(m) });
}

const nombreCorto = (z: string): string => (z.split('/').pop() ?? z).replace(/_/g, ' ');

async function guardar(lista: string[]): Promise<void> {
  await ejecutar('zonas-guardar', () => api().reloj.guardarZonas(lista));
}
async function agregar(): Promise<void> {
  if (!nueva.value) return;
  const z = nueva.value;
  nueva.value = null;
  await guardar([...elegidas.value, z]);
}
</script>

<template>
  <div class="herr">
    <div class="wc-tarjeta-tema wc-tarjeta-tema--fija principal">
      <span class="herr-tenue">{{ t.local }}</span>
      <time class="hora-grande" :datetime="new Date(ahora).toISOString()">{{
        fmt(undefined, { timeStyle: 'medium' })
      }}</time>
      <span>{{ fmt(undefined, { dateStyle: 'full' }) }}</span>
      <span class="herr-tenue">{{ rellenar(t.zonaLocal, { zona: zonaLocal }) }}</span>
    </div>

    <div class="herr-fila">
      <div class="selector">
        <Desplegable
          v-model:value="nueva"
          :options="opciones"
          :placeholder="t.elegir"
          :aria-label="t.agregar"
        />
      </div>
      <NButton secondary :disabled="!nueva" @click="agregar">{{ t.agregarBoton }}</NButton>
    </div>

    <p v-if="elegidas.length === 0" class="herr-tenue">{{ t.vacio }}</p>
    <div v-else class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha">
      <article v-for="z in elegidas" :key="z" class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta">
        <strong>{{ nombreCorto(z) }}</strong>
        <span class="herr-tenue">{{ z }}</span>
        <time class="hora-media">{{ fmt(z, { timeStyle: 'medium' }) }}</time>
        <span class="herr-tenue">{{ relativoDia(z) }} · {{ etiquetaDesfase(z) }}</span>
        <div class="herr-fila acciones">
          <NButton
            type="error"
            secondary
            size="small"
            @click="guardar(elegidas.filter((x) => x !== z))"
            >{{ t.quitar }}</NButton
          >
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.principal {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
}
.hora-grande {
  font-size: var(--wc-texto-2xl);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.hora-media {
  font-size: var(--wc-texto-xl);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.selector {
  width: 320px;
  max-width: 100%;
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  height: 100%;
}
.acciones {
  margin-top: auto;
  padding-top: var(--wc-esp-2);
}
</style>
