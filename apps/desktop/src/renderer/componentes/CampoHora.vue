<script setup lang="ts">
/**
 * Una hora del día («HH:MM» de 24 horas por dentro), escrita como la persona la lee: con a. m. y
 * p. m. o de 0 a 23, según «Formato de hora». El campo del sistema no obedece a esa elección.
 * Se escribe, o se sube y baja con las flechas.
 */
import { computed, ref, watch } from 'vue';
import { localeIntl, textos, usa12Horas } from '../i18n';

const props = defineProps<{ modelValue: string; deshabilitado?: boolean }>();
const emit = defineEmits<{ 'update:modelValue': [string] }>();
const t = textos.r19.hora;

const dos = (n: number): string => String(n).padStart(2, '0');
const partes = computed(() => {
  const m = /^(\d{1,2}):(\d{2})/.exec(props.modelValue);
  return m ? { h: Number(m[1]) % 24, mi: Number(m[2]) % 60 } : { h: 0, mi: 0 };
});
const horaVisible = computed(() =>
  usa12Horas.value ? String(partes.value.h % 12 || 12) : dos(partes.value.h),
);
const h = ref(horaVisible.value);
const mi = ref(dos(partes.value.mi));
watch([horaVisible, partes], () => {
  h.value = horaVisible.value;
  mi.value = dos(partes.value.mi);
});

function poner(hora: number, minuto: number): void {
  emit('update:modelValue', `${dos((hora + 24) % 24)}:${dos((minuto + 60) % 60)}`);
}
function leerHora(): void {
  const n = Number(h.value.trim());
  const { h: antes, mi: m } = partes.value;
  const vale = /^\d{1,2}$/.test(h.value.trim()) && n <= 23;
  if (!vale) {
    h.value = horaVisible.value;
    return;
  }
  // «17» escrito en modo de 12 horas ya dice que es por la tarde.
  const real = usa12Horas.value && n <= 12 ? (n % 12) + (antes >= 12 ? 12 : 0) : n;
  poner(real, m);
  h.value = horaVisible.value;
}
function leerMinutos(): void {
  const n = Number(mi.value.trim());
  if (/^\d{1,2}$/.test(mi.value.trim()) && n <= 59) poner(partes.value.h, n);
  mi.value = dos(partes.value.mi);
}
function flecha(e: KeyboardEvent, campo: 'h' | 'mi'): void {
  const paso = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
  if (e.key === 'Enter') return campo === 'h' ? leerHora() : leerMinutos();
  if (paso === 0) return;
  e.preventDefault();
  if (campo === 'h') poner(partes.value.h + paso, partes.value.mi);
  else poner(partes.value.h, partes.value.mi + paso);
}
const seleccionar = (e: FocusEvent): void => (e.target as HTMLInputElement).select();

/** «a. m.» y «p. m.» como se escriben en el idioma de la interfaz. */
const periodo = (hora: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { hour: 'numeric', hour12: true })
    .formatToParts(new Date(2026, 0, 5, hora))
    .find((p) => p.type === 'dayPeriod')?.value ?? (hora < 12 ? 'AM' : 'PM');
const tarde = computed(() => partes.value.h >= 12);
</script>

<template>
  <div class="campo-hora" role="group" :aria-label="textos.agenda.comunes.hora">
    <input
      v-model="h"
      class="numero"
      inputmode="numeric"
      maxlength="2"
      :aria-label="t.horas"
      :disabled="deshabilitado"
      data-testid="hora-h"
      @focus="seleccionar"
      @blur="leerHora"
      @keydown="flecha($event, 'h')"
    />
    <span aria-hidden="true">:</span>
    <input
      v-model="mi"
      class="numero"
      inputmode="numeric"
      maxlength="2"
      :aria-label="t.minutos"
      :disabled="deshabilitado"
      data-testid="hora-m"
      @focus="seleccionar"
      @blur="leerMinutos"
      @keydown="flecha($event, 'mi')"
    />
    <div v-if="usa12Horas" class="periodos">
      <button
        type="button"
        class="periodo"
        :aria-pressed="!tarde"
        :disabled="deshabilitado"
        data-testid="hora-am"
        @click="poner(partes.h % 12, partes.mi)"
      >
        {{ periodo(8) }}
      </button>
      <button
        type="button"
        class="periodo"
        :aria-pressed="tarde"
        :disabled="deshabilitado"
        data-testid="hora-pm"
        @click="poner((partes.h % 12) + 12, partes.mi)"
      >
        {{ periodo(20) }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.campo-hora {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  width: fit-content;
  min-height: 38px;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-elevada);
  font-size: var(--wc-texto-md);
  font-variant-numeric: tabular-nums;
}
.campo-hora:focus-within {
  border-color: var(--acento);
}
.numero {
  box-sizing: border-box;
  width: 2.4em;
  padding: 4px 2px;
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: center;
}
.numero:focus {
  outline: none;
  background: color-mix(in srgb, var(--acento) 20%, transparent);
}
.periodos {
  display: inline-flex;
  gap: 2px;
  margin-left: var(--wc-esp-1);
}
.periodo {
  min-height: 28px;
  padding: 0 var(--wc-esp-2);
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: var(--wc-texto-secundario);
  font: inherit;
  font-size: var(--wc-texto-sm);
  white-space: nowrap;
  cursor: pointer;
}
.periodo[aria-pressed='true'] {
  background: color-mix(in srgb, var(--acento) 20%, transparent);
  color: var(--wc-texto-principal);
  font-weight: 600;
}
.periodo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.campo-hora :disabled {
  opacity: 0.55;
}
</style>
