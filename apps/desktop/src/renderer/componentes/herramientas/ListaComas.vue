<script setup lang="ts">
import { Copy, SwapVertical, SwapHorizontal } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput, NTooltip } from 'naive-ui';
import { computed, reactive, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import {
  contraria,
  convertirListaComas,
  OPCIONES_LISTA_COMAS,
  type ComillasSalida,
  type Direccion,
  type OpcionesListaComas,
  type SeparadorSalida,
} from '../../utilidades/listaComas';
import AvisoPlegable from '../AvisoPlegable.vue';
import Desplegable from '../Desplegable.vue';

/**
 * «Lista ↔ comas»: una columna de Excel (una por línea) pasa a valores separados por comas para
 * SQL o una celda, y un texto separado por comas, punto y coma o tabuladores pasa a lista. Todo
 * es local y en vivo (`utilidades/listaComas.ts`); nada sale del equipo ni se guarda.
 */
const t = textos.herramientas.listaComas;
const copiar = useCopiar();

/** Ejemplo típico de una columna pegada de Excel: `\r\n`, una celda vacía, un duplicado y un apóstrofo. */
const EJEMPLO = "Ana Lopez\r\nO'Brien\r\n\r\nLuis Perez\r\nAna Lopez\r\n";

const entrada = ref('');
const forzar = ref<Direccion | null>(null);
const opciones = reactive<Omit<OpcionesListaComas, 'forzar'>>({
  separador: OPCIONES_LISTA_COMAS.separador,
  comillas: OPCIONES_LISTA_COMAS.comillas,
  escapar: OPCIONES_LISTA_COMAS.escapar,
  quitarDuplicados: OPCIONES_LISTA_COMAS.quitarDuplicados,
  quitarVacios: OPCIONES_LISTA_COMAS.quitarVacios,
  recortar: OPCIONES_LISTA_COMAS.recortar,
  ordenar: OPCIONES_LISTA_COMAS.ordenar,
  envolverIn: OPCIONES_LISTA_COMAS.envolverIn,
});

const resultado = computed(() =>
  convertirListaComas(entrada.value, { ...opciones, forzar: forzar.value }),
);
const vacio = computed(() => resultado.value.forma === 'vacio');
const aComas = computed(() => resultado.value.direccion === 'aComas');

const separadores: SeparadorSalida[] = [
  'coma',
  'comaEspacio',
  'puntoComa',
  'punto',
  'tabulador',
  'saltoLinea',
];
const opcionesSeparador = separadores.map((v) => ({ value: v, label: t.separadores[v] }));
const tiposComillas: ComillasSalida[] = ['auto', 'ninguna', 'simples', 'dobles'];
const opcionesComillas = tiposComillas.map((v) => ({ value: v, label: t.comillasOpciones[v] }));

const estado = computed(() => {
  const r = resultado.value;
  const texto = t.estado(t.formas[r.forma], t.direcciones[r.direccion]);
  return forzar.value ? `${texto} ${t.forzada}` : texto;
});

/** El resultado no lleva comillas (con «Automáticas» ya resuelto): «Escapar» no tiene efecto. */
const sinComillas = computed(() => resultado.value.comillas === 'ninguna');

/** Aviso de los números: solo cuando «Automáticas» de verdad los deja sin comillas. */
const avisoNumeros = computed(
  () =>
    aComas.value &&
    opciones.envolverIn &&
    opciones.comillas === 'auto' &&
    resultado.value.todosNumeros,
);

function invertir(): void {
  forzar.value = contraria(resultado.value.direccion);
}

/** El resultado pasa arriba; la dirección vuelve a detectarse sola sobre el texto nuevo. */
function intercambiar(): void {
  entrada.value = resultado.value.salida;
  forzar.value = null;
}

function probarEjemplo(): void {
  entrada.value = EJEMPLO;
  forzar.value = null;
}
</script>

<template>
  <div class="herr lista-comas">
    <!-- D-04: el ejemplo va dentro del plegable (antes quedaba debajo y el plegable parecía vacío). -->
    <AvisoPlegable :titulo="t.explicacionResumen">
      <p class="explicacion">{{ t.explicacion }}</p>
      <p class="explicacion" data-testid="lista-ejemplo">{{ t.ejemplo }}</p>
    </AvisoPlegable>
    <p class="ejemplo">
      <!-- Carga el ejemplo en la entrada: un enlace del acento, no un «Probar» verde (H-03). -->
      <NButton text type="primary" size="small" data-testid="lista-probar" @click="probarEjemplo">
        {{ textos.qa022.areaJuego.cargarEjemplo }}
      </NButton>
    </p>

    <div>
      <label class="herr-etiqueta" for="lista-entrada">{{ t.entrada }}</label>
      <NInput
        v-model:value="entrada"
        type="textarea"
        class="herr-mono"
        :placeholder="t.marcador"
        :autosize="{ minRows: 6, maxRows: 14 }"
        :input-props="{ id: 'lista-entrada', spellcheck: false, autocomplete: 'off' }"
        data-testid="lista-entrada"
      />
    </div>

    <div class="herr-fila barra">
      <NButton
        type="info"
        ghost
        size="small"
        :disabled="vacio"
        data-testid="lista-invertir"
        @click="invertir"
      >
        <template #icon
          ><NIcon><SwapVertical /></NIcon
        ></template>
        {{ t.invertir }}
      </NButton>
      <NButton
        v-if="forzar"
        type="warning"
        ghost
        size="small"
        data-testid="lista-automatica"
        @click="forzar = null"
      >
        {{ t.automatica }}
      </NButton>
      <NButton
        type="info"
        ghost
        size="small"
        :disabled="resultado.salida === ''"
        data-testid="lista-intercambiar"
        @click="intercambiar"
      >
        <template #icon
          ><NIcon><SwapHorizontal /></NIcon
        ></template>
        {{ t.intercambiar }}
      </NButton>
      <span v-if="!vacio" class="herr-tenue estado" aria-live="polite" data-testid="lista-estado">
        {{ estado }}
      </span>
    </div>

    <div class="opciones" data-testid="lista-opciones">
      <template v-if="aComas">
        <label class="campo">
          <span class="herr-etiqueta">{{ t.opciones.separador }}</span>
          <Desplegable
            v-model:value="opciones.separador"
            size="small"
            :options="opcionesSeparador"
            :consistent-menu-width="false"
            data-testid="lista-separador"
          />
        </label>
        <label class="campo">
          <span class="herr-etiqueta">{{ t.opciones.comillas }}</span>
          <Desplegable
            v-model:value="opciones.comillas"
            size="small"
            :options="opcionesComillas"
            :consistent-menu-width="false"
            data-testid="lista-comillas"
          />
        </label>
      </template>
      <div class="casillas">
        <NCheckbox v-if="aComas" v-model:checked="opciones.envolverIn" data-testid="lista-in">
          {{ t.opciones.envolverIn }}
        </NCheckbox>
        <!-- Sin comillas en el resultado no hay nada que escapar: la casilla se apaga y dice por qué. -->
        <NTooltip v-if="aComas" :disabled="!sinComillas">
          <template #trigger>
            <span>
              <NCheckbox
                v-model:checked="opciones.escapar"
                :disabled="sinComillas"
                data-testid="lista-escapar"
              >
                {{ t.opciones.escapar }}
              </NCheckbox>
            </span>
          </template>
          {{ textos.qa022.listaComas.escaparSinComillas }}
        </NTooltip>
        <NCheckbox v-model:checked="opciones.quitarDuplicados" data-testid="lista-duplicados">
          {{ t.opciones.quitarDuplicados }}
        </NCheckbox>
        <NCheckbox v-model:checked="opciones.quitarVacios" data-testid="lista-vacios">
          {{ t.opciones.quitarVacios }}
        </NCheckbox>
        <NCheckbox v-model:checked="opciones.recortar" data-testid="lista-recortar">
          {{ t.opciones.recortar }}
        </NCheckbox>
        <NCheckbox v-model:checked="opciones.ordenar" data-testid="lista-ordenar">
          {{ t.opciones.ordenar }}
        </NCheckbox>
      </div>
    </div>
    <p v-if="avisoNumeros" class="herr-tenue" data-testid="lista-numeros">{{ t.numeros }}</p>

    <div>
      <div class="herr-fila cabecera-salida">
        <label class="herr-etiqueta" for="lista-salida">{{ t.salida }}</label>
        <span v-if="!vacio" class="herr-tenue contador" data-testid="lista-contador">
          {{ t.elementos(resultado.elementos.length) }}
          <template v-if="resultado.duplicadosQuitados > 0">
            · {{ t.duplicados(resultado.duplicadosQuitados) }}</template
          >
          <template v-if="resultado.vaciosQuitados > 0">
            · {{ t.vacios(resultado.vaciosQuitados) }}</template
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
        :input-props="{ id: 'lista-salida', spellcheck: false }"
        data-testid="lista-salida"
      />
    </div>
    <div class="herr-fila">
      <NButton
        type="primary"
        :disabled="resultado.salida === ''"
        data-testid="lista-copiar"
        @click="copiar(resultado.salida)"
      >
        <template #icon
          ><NIcon><Copy /></NIcon
        ></template>
        {{ t.copiar }}
      </NButton>
    </div>
    <p class="herr-tenue">{{ t.privacidad }}</p>
  </div>
</template>

<style scoped>
.ejemplo {
  margin: 0;
}
.explicacion {
  margin: 0 0 var(--wc-esp-2);
}
.explicacion:last-child {
  margin-bottom: 0;
}
.barra {
  min-height: 28px;
}
.estado {
  min-width: 0;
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
