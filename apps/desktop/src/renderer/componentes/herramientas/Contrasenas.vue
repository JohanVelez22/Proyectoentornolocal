<script setup lang="ts">
import { NButton, NCheckbox, NInput, NInputNumber, NTabPane, NTabs } from 'naive-ui';
import { onBeforeUnmount, ref } from 'vue';
import { mensajeDeError } from '../../composables/useAccion';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import { generarContrasena } from '../../utilidades/herramientas';
import MedidorClave from './MedidorClave.vue';

/**
 * Contraseñas (D20): generador y medidor de fortaleza, ambos locales (nada sale del equipo ni se
 * guarda). La auditoría de bases de datos se quitó de aquí en la ronda de usuario: confundía y no
 * era lo que se buscaba en esta herramienta.
 */
const t = textos.herramientas.contrasenas;
const tc = textos.herramientas.cripto;
const copiar = useCopiar();

// ---- Generar ----
const longitud = ref(20);
const conjuntos = ref({ mayusculas: true, minusculas: true, numeros: true, simbolos: true });
const generada = ref('');
const errorGenerar = ref<string | null>(null);

function generar(): void {
  errorGenerar.value = null;
  try {
    generada.value = generarContrasena(longitud.value, conjuntos.value);
  } catch (e) {
    generada.value = '';
    errorGenerar.value = mensajeDeError(e);
  }
}
generar();

// ---- Fortaleza ----
const clave = ref('');
// Lo escrito o generado no se conserva al cerrar la herramienta.
onBeforeUnmount(() => {
  clave.value = '';
  generada.value = '';
});
</script>

<template>
  <NTabs type="line" animated default-value="generar">
    <NTabPane name="generar" :tab="t.pestanaGenerar">
      <div class="seccion" data-testid="contrasenas-generar">
        <div class="herr-fila">
          <span class="etiqueta">{{ tc.longitud }}</span>
          <NInputNumber
            v-model:value="longitud"
            :min="4"
            :max="256"
            size="small"
            class="longitud"
            :aria-label="tc.longitud"
          />
        </div>
        <div class="herr-fila">
          <NCheckbox v-model:checked="conjuntos.mayusculas">{{ tc.mayusculas }}</NCheckbox>
          <NCheckbox v-model:checked="conjuntos.minusculas">{{ tc.minusculas }}</NCheckbox>
          <NCheckbox v-model:checked="conjuntos.numeros">{{ tc.numeros }}</NCheckbox>
          <NCheckbox v-model:checked="conjuntos.simbolos">{{ tc.simbolos }}</NCheckbox>
        </div>
        <div class="herr-fila">
          <NButton type="primary" data-testid="contrasenas-nueva" @click="generar">{{
            tc.generar
          }}</NButton>
          <NButton type="info" ghost :disabled="!generada" @click="copiar(generada)">{{
            textos.acciones.copiar
          }}</NButton>
        </div>
        <p v-if="errorGenerar" class="herr-error">{{ errorGenerar }}</p>
        <template v-else-if="generada">
          <pre class="herr-salida generada" data-testid="contrasenas-salida">{{ generada }}</pre>
          <MedidorClave :clave="generada" :avisos="false" />
        </template>
        <p class="nota">{{ t.fortaleza.privacidad }}</p>
      </div>
    </NTabPane>

    <NTabPane name="fortaleza" :tab="t.pestanaFortaleza">
      <div class="seccion">
        <label class="etiqueta" for="clave-medir">{{ t.fortaleza.etiqueta }}</label>
        <NInput
          id="clave-medir"
          v-model:value="clave"
          type="password"
          show-password-on="click"
          :placeholder="t.fortaleza.marcador"
          :maxlength="256"
          autocomplete="off"
          :input-props="{ spellcheck: false, autocapitalize: 'off', autocorrect: 'off' }"
        />
        <MedidorClave :clave="clave" />
        <p class="nota">{{ t.fortaleza.privacidad }}</p>
      </div>
    </NTabPane>
  </NTabs>
</template>

<style scoped>
.seccion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.etiqueta {
  font-size: 13px;
  font-weight: 600;
}
.longitud {
  width: 110px;
}
.generada {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  font-size: var(--wc-texto-md);
}
.nota {
  margin: 0;
  font-size: 12.5px;
  opacity: 0.76;
}
</style>
