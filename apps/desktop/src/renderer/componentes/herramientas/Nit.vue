<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NInput } from 'naive-ui';
import { computed, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import { calcularDvNit, formatearNumeroNit, leerNit } from '../../utilidades/nit';
import AvisoPlegable from '../AvisoPlegable.vue';

/**
 * Dígito de verificación del NIT (Colombia, DIAN). Todo es local: se calcula con la fórmula de la
 * DIAN (`utilidades/nit.ts`), no se consulta el RUT. Se explica que la cédula no lleva DV.
 */
const t = textos.herramientas.nit;
const copiar = useCopiar();

const texto = ref('');

const lectura = computed(() => (texto.value.trim() === '' ? null : leerNit(texto.value)));
const resultado = computed(() => {
  const l = lectura.value;
  if (!l || 'error' in l) return null;
  const c = calcularDvNit(l.numero);
  return {
    ...c,
    numero: l.numero,
    formateado: `${formatearNumeroNit(l.numero)}-${c.dv}`,
    plano: `${l.numero}-${c.dv}`,
    dvEscrito: l.dvEscrito,
  };
});
const error = computed(() => {
  const l = lectura.value;
  return l && 'error' in l && l.error !== 'vacio' ? t.errores[l.error] : null;
});
</script>

<template>
  <div class="herr nit">
    <AvisoPlegable :titulo="t.explicacionResumen">{{ t.explicacion }}</AvisoPlegable>

    <label class="herr-etiqueta" for="nit-numero">{{ t.etiqueta }}</label>
    <NInput
      id="nit-numero"
      v-model:value="texto"
      :placeholder="t.marcador"
      :maxlength="40"
      clearable
      class="herr-mono campo"
      :input-props="{ inputmode: 'numeric', spellcheck: false, autocomplete: 'off' }"
      data-testid="nit-entrada"
    />
    <p class="herr-tenue">{{ t.formatos }}</p>

    <p v-if="error" class="herr-error" role="alert" data-testid="nit-error">{{ error }}</p>

    <section v-if="resultado" class="resultado" aria-live="polite" data-testid="nit-resultado">
      <div class="fila-dv">
        <div class="dato">
          <span class="herr-etiqueta">{{ t.dv }}</span>
          <strong class="dv" data-testid="nit-dv">{{ resultado.dv }}</strong>
        </div>
        <div class="dato completo">
          <span class="herr-etiqueta">{{ t.completo }}</span>
          <code class="nit-completo" data-testid="nit-completo">{{ resultado.formateado }}</code>
        </div>
      </div>
      <div class="herr-fila">
        <NButton secondary data-testid="nit-copiar" @click="copiar(resultado.formateado)">
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ t.copiar }}
        </NButton>
        <NButton secondary data-testid="nit-copiar-plano" @click="copiar(resultado.plano)">
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ t.copiarSinPuntos(resultado.plano) }}
        </NButton>
      </div>
      <NAlert
        v-if="resultado.dvEscrito !== null"
        :type="resultado.dvEscrito === resultado.dv ? 'success' : 'error'"
        :show-icon="false"
        :bordered="false"
        data-testid="nit-verificacion"
      >
        {{
          resultado.dvEscrito === resultado.dv
            ? t.dvCorrecto(String(resultado.dv))
            : t.dvIncorrecto(String(resultado.dvEscrito), String(resultado.dv))
        }}
      </NAlert>
      <details class="calculo">
        <summary>{{ t.calculoTitulo }}</summary>
        <p class="herr-tenue">
          {{
            t.calculo(
              resultado.productos.map((p) => `${p.cifra}×${p.peso}`).join(' + '),
              String(resultado.suma),
              String(resultado.residuo),
              String(resultado.dv),
            )
          }}
        </p>
      </details>
    </section>

    <NAlert type="info" :show-icon="false" :bordered="false" data-testid="nit-cedula">
      <strong>{{ t.cedulaTitulo }}</strong> {{ t.cedula }}
    </NAlert>
    <p class="herr-tenue">{{ t.privacidad }}</p>
  </div>
</template>

<style scoped>
.campo {
  max-width: 320px;
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: var(--wc-radio-md);
}
.fila-dv {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--wc-esp-6);
}
.dato {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dv {
  font-size: 32px;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.nit-completo {
  font-family: var(--fuente-mono);
  font-size: 22px;
  line-height: 1.3;
}
.calculo summary {
  cursor: pointer;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.calculo p {
  margin: var(--wc-esp-2) 0 0;
  overflow-wrap: anywhere;
}
</style>
