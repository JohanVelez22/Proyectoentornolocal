<script setup lang="ts">
import { computed } from 'vue';
import { localeIntl, textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { evaluarFortaleza, tramoTiempo } from '../../utilidades/fortaleza';

/**
 * Barra de fortaleza de una contraseña escrita. Se calcula aquí, en el renderer (zxcvbn-ts): la
 * contraseña no sale del equipo, no se guarda y no se manda a ninguna ruta.
 *
 * Con `avisos` (por omisión) explica POR QUÉ es débil, CÓMO mejorarla y cuánto tardaría en
 * descifrarse (H-07). Antes la prop booleana sin valor llegaba como `false` y la barra iba sola.
 */
const props = withDefaults(defineProps<{ clave: string; avisos?: boolean }>(), { avisos: true });

const t = textos.herramientas.contrasenas.fortaleza;
const tq = textos.qa022.fortaleza;

const r = computed(() => evaluarFortaleza(props.clave));
const nivel = computed(() => t.niveles[r.value.puntaje] ?? '');
const traducir = (codigos: readonly string[]): string[] =>
  codigos
    .map((a) => (t.avisos as Record<string, string>)[a])
    .filter((x): x is string => typeof x === 'string');
const motivo = computed(() => (r.value.motivo ? (traducir([r.value.motivo])[0] ?? null) : null));
const sugerencias = computed(() => traducir(r.value.sugerencias ?? []));
const tiempo = computed(() => {
  const s = r.value.segundos;
  if (s === undefined) return null;
  const tramo = tramoTiempo(s);
  const texto =
    tramo.tipo === 'menosDeUnSegundo'
      ? tq.menosDeUnSegundo
      : tramo.tipo === 'siglos'
        ? tq.siglos
        : new Intl.NumberFormat(localeIntl.value, {
            style: 'unit',
            unit: tramo.unidad,
            unitDisplay: 'long',
          }).format(tramo.valor);
  return rellenar(tq.tiempo, { tiempo: texto });
});
</script>

<template>
  <div v-if="clave" class="medidor">
    <div
      class="barra"
      role="meter"
      aria-valuemin="0"
      aria-valuemax="4"
      :aria-valuenow="r.puntaje"
      :aria-valuetext="nivel"
      :aria-label="t.etiqueta"
    >
      <span
        v-for="i in 5"
        :key="i"
        class="tramo"
        :class="{ activo: i - 1 <= r.puntaje, [`n${r.puntaje}`]: true }"
      />
    </div>
    <p class="nivel" :class="`n${r.puntaje}`">{{ nivel }}</p>
    <template v-if="avisos">
      <div v-if="motivo" class="bloque" data-testid="fortaleza-motivo">
        <span class="subtitulo">{{ tq.porQue }}</span>
        <p class="texto">{{ motivo }}</p>
      </div>
      <div v-if="sugerencias.length" class="bloque" data-testid="fortaleza-mejorar">
        <span class="subtitulo">{{ tq.comoMejorar }}</span>
        <ul class="consejos">
          <li v-for="c in sugerencias" :key="c">{{ c }}</li>
        </ul>
      </div>
      <p v-if="!motivo && !sugerencias.length" class="nota">{{ t.sinAvisos }}</p>
      <p v-if="tiempo" class="nota" data-testid="fortaleza-tiempo">{{ tiempo }}</p>
      <p class="nota">{{ t.estimacion }}</p>
    </template>
  </div>
</template>

<style scoped>
.medidor {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.barra {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--wc-esp-1);
}
.tramo {
  height: 6px;
  border-radius: 3px;
  background: rgba(var(--wc-tinte-rgb), 0.25);
}
.tramo.activo.n0 {
  background: #dc2626;
}
.tramo.activo.n1 {
  background: #ea580c;
}
.tramo.activo.n2 {
  background: #ca8a04;
}
.tramo.activo.n3 {
  background: #65a30d;
}
.tramo.activo.n4 {
  background: #16a34a;
}
/* El texto usa los tonos AA de cada tema; los tramos de la barra conservan el color vivo. */
.nivel {
  margin: 0;
  font-weight: 600;
  font-size: 13px;
}
.nivel.n0 {
  color: var(--texto-error);
}
.nivel.n1 {
  color: var(--texto-aviso);
}
.nivel.n2 {
  color: var(--texto-aviso);
}
.nivel.n3 {
  color: var(--texto-ok);
}
.nivel.n4 {
  color: var(--texto-ok);
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.subtitulo {
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.texto {
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.85;
}
.consejos {
  margin: 0;
  padding-left: 18px;
  font-size: 12.5px;
  opacity: 0.85;
}
.nota {
  margin: 0;
  font-size: 12px;
  opacity: 0.75;
}
</style>
