<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NButton, NIcon, NInput } from 'naive-ui';
import { computed, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { idioma, textos } from '../../i18n';
import {
  BASES,
  binarioAgrupado,
  bitsDe,
  escribirNumero,
  leerNumero,
  type Base,
} from '../../utilidades/texto';
import Desplegable from '../Desplegable.vue';

/**
 * Texto · Bases (P8): un entero en decimal, hexadecimal, binario y octal. Sin límite de 64 bits
 * (se calcula con enteros grandes) y todo en el equipo.
 */
const t = textos.p8.texto;
const copiar = useCopiar();

const CLAVE: Record<Base, keyof typeof t.bases.nombres> = {
  10: 'decimal',
  16: 'hexadecimal',
  2: 'binario',
  8: 'octal',
};
const nombre = (b: Base): string => t.bases.nombres[CLAVE[b]];
/** Dentro de una frase el nombre va en minúsculas («…válidos en hexadecimal»). */
const enFrase = (b: Base): string => nombre(b).toLocaleLowerCase(idioma.value);

const entrada = ref('');
const base = ref<Base>(10);
const opcionesBase = computed(() => BASES.map((b) => ({ value: b, label: nombre(b) })));

const lectura = computed(() =>
  entrada.value.trim() === '' ? null : leerNumero(entrada.value, base.value),
);
const error = computed(() => {
  const l = lectura.value;
  if (!l || l.ok || l.motivo === 'vacio') return null;
  return l.motivo === 'largo' ? t.bases.errores.largo : t.bases.errores.digitos(enFrase(l.base));
});
const filas = computed(() => {
  const l = lectura.value;
  if (!l?.ok) return [];
  return BASES.map((b) => {
    const valor = escribirNumero(l.valor, b);
    return {
      base: b,
      nombre: nombre(b),
      valor,
      visible: b === 2 ? binarioAgrupado(l.valor) : valor,
    };
  });
});
const notas = computed(() => {
  const l = lectura.value;
  if (!l?.ok) return '';
  const bits = t.bases.bits(bitsDe(l.valor));
  return l.base !== base.value ? `${t.bases.prefijo(enFrase(l.base))} ${bits}` : bits;
});
</script>

<template>
  <div class="herr bases">
    <p class="herr-tenue intro">{{ t.bases.intro }}</p>

    <div class="entrada">
      <div class="campo numero">
        <label class="herr-etiqueta" for="bases-numero">{{ t.bases.numero }}</label>
        <NInput
          v-model:value="entrada"
          class="herr-mono"
          :placeholder="t.bases.marcador"
          :maxlength="400"
          clearable
          :input-props="{ id: 'bases-numero', spellcheck: false, autocomplete: 'off' }"
          data-testid="bases-numero"
        />
      </div>
      <label class="campo base">
        <span class="herr-etiqueta">{{ t.bases.base }}</span>
        <Desplegable
          v-model:value="base"
          :options="opcionesBase"
          :consistent-menu-width="false"
          data-testid="bases-base"
        />
      </label>
    </div>
    <p v-if="entrada === ''" class="ejemplo">
      <NButton text type="primary" size="small" data-testid="bases-probar" @click="entrada = '255'">
        {{ textos.qa022.areaJuego.cargarEjemplo }}
      </NButton>
    </p>
    <p v-if="error" class="herr-error" role="alert" data-testid="bases-error">{{ error }}</p>

    <section v-if="filas.length" aria-live="polite" data-testid="bases-resultado">
      <dl class="filas">
        <div v-for="f in filas" :key="f.base" class="fila">
          <dt class="herr-tenue">{{ f.nombre }}</dt>
          <dd class="herr-mono valor" :data-testid="`bases-${f.base}`">{{ f.visible }}</dd>
          <NButton
            class="wc-boton-herramienta"
            quaternary
            size="small"
            :aria-label="textos.p8.colores.copiarValor(f.valor)"
            :title="textos.p8.colores.copiarValor(f.valor)"
            :data-testid="`bases-copiar-${f.base}`"
            @click="copiar(f.valor)"
          >
            <template #icon
              ><NIcon><Copy /></NIcon
            ></template>
          </NButton>
        </div>
      </dl>
      <p class="herr-tenue notas" data-testid="bases-notas">{{ notas }}</p>
    </section>
  </div>
</template>

<style scoped>
.intro,
.ejemplo,
.notas {
  margin: 0;
}
.entrada {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
}
.numero {
  flex: 1 1 240px;
  min-width: 0;
}
.base {
  flex: 0 0 180px;
}
.filas {
  display: flex;
  flex-direction: column;
  margin: 0 0 var(--wc-esp-2);
}
.fila {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-1) 0;
  border-bottom: 1px solid var(--wc-borde);
}
.fila:last-child {
  border-bottom: 0;
}
.fila dt {
  font-size: 13px;
}
.valor {
  margin: 0;
  overflow-wrap: anywhere;
  user-select: text;
}
</style>
