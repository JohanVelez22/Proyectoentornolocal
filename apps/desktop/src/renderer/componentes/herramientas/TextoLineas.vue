<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput } from 'naive-ui';
import { computed, reactive, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { idioma, textos } from '../../i18n';
import {
  MAX_LARGO_TEXTO,
  OPCIONES_LINEAS,
  procesarLineas,
  type OpcionesLineas,
  type OrdenLineas,
} from '../../utilidades/texto';
import Desplegable from '../Desplegable.vue';

/**
 * Texto · Líneas (P8): ordena una lista y quita las líneas repetidas o vacías. Local y en vivo.
 */
const t = textos.p8.texto;
const copiar = useCopiar();

/** Sin palabras de ningún idioma: repetidas, una vacía, espacios y números en desorden. */
const EJEMPLO = 'item 10\nitem 2\n\n  beta\nalpha\nitem 10\nbeta';

const entrada = ref('');
const opciones = reactive<OpcionesLineas>({ ...OPCIONES_LINEAS });

const ORDENES: OrdenLineas[] = ['az', 'za', 'invertir', 'ninguno'];
const opcionesOrden = computed(() =>
  ORDENES.map((o) => ({ value: o, label: t.lineas.ordenes[o] })),
);
const CASILLAS = ['quitarDuplicados', 'quitarVacias', 'recortar', 'ignorarMayusculas'] as const;

const largo = computed(() => entrada.value.length > MAX_LARGO_TEXTO);
const resultado = computed(() =>
  procesarLineas(largo.value ? '' : entrada.value, opciones, idioma.value),
);
</script>

<template>
  <div class="herr texto-lineas">
    <p class="herr-tenue intro">{{ t.lineas.intro }}</p>

    <div>
      <label class="herr-etiqueta" for="lineas-entrada">{{ t.entrada }}</label>
      <NInput
        v-model:value="entrada"
        type="textarea"
        class="herr-mono"
        :placeholder="t.marcador"
        :autosize="{ minRows: 6, maxRows: 14 }"
        :input-props="{ id: 'lineas-entrada', spellcheck: false, autocomplete: 'off' }"
        data-testid="lineas-entrada"
      />
    </div>
    <p v-if="entrada === ''" class="ejemplo">
      <NButton
        text
        type="primary"
        size="small"
        data-testid="lineas-probar"
        @click="entrada = EJEMPLO"
      >
        {{ textos.qa022.areaJuego.cargarEjemplo }}
      </NButton>
    </p>
    <p v-if="largo" class="herr-error" role="alert" data-testid="lineas-error">{{ t.largo }}</p>

    <div class="opciones">
      <label class="campo">
        <span class="herr-etiqueta">{{ t.lineas.orden }}</span>
        <Desplegable
          v-model:value="opciones.orden"
          size="small"
          :options="opcionesOrden"
          :consistent-menu-width="false"
          data-testid="lineas-orden"
        />
      </label>
      <div class="casillas">
        <NCheckbox
          v-for="c in CASILLAS"
          :key="c"
          v-model:checked="opciones[c]"
          :data-testid="`lineas-${c}`"
        >
          {{ t.lineas.opciones[c] }}
        </NCheckbox>
      </div>
    </div>

    <div>
      <div class="herr-fila cabecera-salida">
        <label class="herr-etiqueta" for="lineas-salida">{{ t.salida }}</label>
        <span
          v-if="resultado.salida !== ''"
          class="herr-tenue contador"
          aria-live="polite"
          data-testid="lineas-contador"
        >
          {{ t.lineas.total(resultado.lineas) }}
          <template v-if="resultado.duplicadasQuitadas > 0">
            · {{ t.lineas.duplicadas(resultado.duplicadasQuitadas) }}</template
          >
          <template v-if="resultado.vaciasQuitadas > 0">
            · {{ t.lineas.vacias(resultado.vaciasQuitadas) }}</template
          >
        </span>
      </div>
      <NInput
        :value="resultado.salida"
        type="textarea"
        class="herr-mono"
        readonly
        :placeholder="t.sinResultado"
        :autosize="{ minRows: 6, maxRows: 14 }"
        :input-props="{ id: 'lineas-salida', spellcheck: false }"
        data-testid="lineas-salida"
      />
    </div>
    <div v-if="resultado.salida !== ''" class="herr-fila">
      <NButton type="primary" data-testid="lineas-copiar" @click="copiar(resultado.salida)">
        <template #icon
          ><NIcon><Copy /></NIcon
        ></template>
        {{ textos.acciones.copiar }}
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.intro,
.ejemplo {
  margin: 0;
}
.opciones {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--wc-esp-3) var(--wc-esp-4);
}
.campo {
  display: flex;
  flex-direction: column;
  width: 200px;
}
.casillas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  flex: 1 1 320px;
}
.cabecera-salida {
  justify-content: space-between;
  align-items: baseline;
}
.contador {
  font-variant-numeric: tabular-nums;
}
</style>
