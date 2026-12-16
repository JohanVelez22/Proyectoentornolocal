<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NButton, NIcon, NInput } from 'naive-ui';
import { computed, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { formatearNumero, idioma, textos } from '../../i18n';
import {
  cambiarEstilo,
  contarTexto,
  ESTILOS_TEXTO,
  MAX_LARGO_TEXTO,
  type EstiloTexto,
} from '../../utilidades/texto';
import Desplegable from '../Desplegable.vue';

/**
 * Texto · Formato (P8): cambia las mayúsculas o el estilo de un nombre y cuenta caracteres,
 * palabras, líneas y bytes. Todo es local y en vivo (`utilidades/texto.ts`).
 */
const t = textos.p8.texto;
const copiar = useCopiar();

/** Los estilos de nombre se llaman igual en todos los idiomas: su propio nombre es el ejemplo. */
const NOMBRES_FIJOS: Partial<Record<EstiloTexto, string>> = {
  camel: 'camelCase',
  pascal: 'PascalCase',
  snake: 'snake_case',
  kebab: 'kebab-case',
  constante: 'CONSTANT_CASE',
};
const opcionesEstilo = computed(() =>
  ESTILOS_TEXTO.map((e) => ({
    value: e,
    label: NOMBRES_FIJOS[e] ?? t.formato.estilos[e as keyof typeof t.formato.estilos],
  })),
);

const entrada = ref('');
const estilo = ref<EstiloTexto>('snake');

const largo = computed(() => entrada.value.length > MAX_LARGO_TEXTO);
const salida = computed(() =>
  largo.value ? '' : cambiarEstilo(entrada.value, estilo.value, idioma.value),
);
const cuenta = computed(() => contarTexto(largo.value ? '' : entrada.value, idioma.value));
const CAMPOS = ['caracteres', 'sinEspacios', 'palabras', 'lineas', 'bytes'] as const;
</script>

<template>
  <div class="herr texto-formato">
    <p class="herr-tenue intro">{{ t.formato.intro }}</p>

    <div>
      <label class="herr-etiqueta" for="texto-entrada">{{ t.entrada }}</label>
      <NInput
        v-model:value="entrada"
        type="textarea"
        :placeholder="t.marcador"
        :autosize="{ minRows: 4, maxRows: 12 }"
        :input-props="{ id: 'texto-entrada', spellcheck: false, autocomplete: 'off' }"
        data-testid="texto-entrada"
      />
    </div>
    <p v-if="entrada === ''" class="ejemplo">
      <NButton
        text
        type="primary"
        size="small"
        data-testid="texto-probar"
        @click="entrada = t.formato.ejemplo"
      >
        {{ textos.qa022.areaJuego.cargarEjemplo }}
      </NButton>
    </p>
    <p v-if="largo" class="herr-error" role="alert" data-testid="texto-error">{{ t.largo }}</p>

    <dl class="cuenta" aria-live="polite" data-testid="texto-cuenta">
      <div v-for="c in CAMPOS" :key="c" class="dato">
        <dt class="herr-tenue">{{ t.formato.cuenta[c] }}</dt>
        <dd :data-testid="`texto-${c}`">{{ formatearNumero(cuenta[c]) }}</dd>
      </div>
    </dl>

    <label class="campo">
      <span class="herr-etiqueta">{{ t.formato.estilo }}</span>
      <Desplegable
        v-model:value="estilo"
        :options="opcionesEstilo"
        :consistent-menu-width="false"
        data-testid="texto-estilo"
      />
    </label>

    <div>
      <label class="herr-etiqueta" for="texto-salida">{{ t.salida }}</label>
      <NInput
        :value="salida"
        type="textarea"
        class="herr-mono"
        readonly
        :placeholder="t.sinResultado"
        :autosize="{ minRows: 4, maxRows: 12 }"
        :input-props="{ id: 'texto-salida', spellcheck: false }"
        data-testid="texto-salida"
      />
    </div>
    <div v-if="salida !== ''" class="herr-fila">
      <NButton type="primary" data-testid="texto-copiar" @click="copiar(salida)">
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
.campo {
  display: flex;
  flex-direction: column;
  max-width: 280px;
}
.cuenta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-6);
  margin: 0;
}
.dato {
  display: flex;
  flex-direction: column;
}
.dato dt {
  font-size: 12px;
}
.dato dd {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>
