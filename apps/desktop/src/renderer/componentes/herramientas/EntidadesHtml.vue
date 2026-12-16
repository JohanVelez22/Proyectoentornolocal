<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput } from 'naive-ui';
import { computed, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import { codificarHtml, decodificarHtml, MAX_LARGO_TEXTO } from '../../utilidades/texto';
import Desplegable from '../Desplegable.vue';

/**
 * Texto · HTML (P8): caracteres especiales ↔ entidades HTML. Local y en vivo; el resultado es
 * solo texto (no se pinta como HTML en ningún momento).
 */
const t = textos.p8.texto;
const copiar = useCopiar();

type Modo = 'codificar' | 'decodificar';
const EJEMPLOS: Record<Modo, string> = {
  codificar: '<a href="page.html?a=1&b=2">Tom & Jerry</a>',
  decodificar: '&lt;p&gt;Tom &amp; Jerry &copy; 2026 &#8212; &quot;OK&quot;&lt;/p&gt;',
};

const entrada = ref('');
const modo = ref<Modo>('codificar');
const todo = ref(false);
const opcionesModo = computed(() =>
  (['codificar', 'decodificar'] as const).map((m) => ({ value: m, label: t.html.modos[m] })),
);

const largo = computed(() => entrada.value.length > MAX_LARGO_TEXTO);
const resultado = computed(() => {
  if (largo.value) return { salida: '', desconocidas: [] as string[] };
  return modo.value === 'codificar'
    ? { salida: codificarHtml(entrada.value, todo.value), desconocidas: [] as string[] }
    : decodificarHtml(entrada.value);
});
</script>

<template>
  <div class="herr entidades-html">
    <p class="herr-tenue intro">{{ t.html.intro }}</p>

    <label class="campo">
      <span class="herr-etiqueta">{{ t.html.modo }}</span>
      <Desplegable
        v-model:value="modo"
        :options="opcionesModo"
        :consistent-menu-width="false"
        data-testid="html-modo"
      />
    </label>

    <div>
      <label class="herr-etiqueta" for="html-entrada">{{ t.entrada }}</label>
      <NInput
        v-model:value="entrada"
        type="textarea"
        class="herr-mono"
        :placeholder="t.marcador"
        :autosize="{ minRows: 5, maxRows: 12 }"
        :input-props="{ id: 'html-entrada', spellcheck: false, autocomplete: 'off' }"
        data-testid="html-entrada"
      />
    </div>
    <p v-if="entrada === ''" class="ejemplo">
      <NButton
        text
        type="primary"
        size="small"
        data-testid="html-probar"
        @click="entrada = EJEMPLOS[modo]"
      >
        {{ textos.qa022.areaJuego.cargarEjemplo }}
      </NButton>
    </p>
    <p v-if="largo" class="herr-error" role="alert" data-testid="html-error">{{ t.largo }}</p>

    <NCheckbox v-if="modo === 'codificar'" v-model:checked="todo" data-testid="html-todo">
      {{ t.html.todo }}
    </NCheckbox>

    <div>
      <label class="herr-etiqueta" for="html-salida">{{ t.salida }}</label>
      <NInput
        :value="resultado.salida"
        type="textarea"
        class="herr-mono"
        readonly
        :placeholder="t.sinResultado"
        :autosize="{ minRows: 5, maxRows: 12 }"
        :input-props="{ id: 'html-salida', spellcheck: false }"
        data-testid="html-salida"
      />
    </div>
    <p
      v-if="resultado.desconocidas.length"
      class="herr-tenue aviso"
      role="status"
      data-testid="html-desconocidas"
    >
      {{ t.html.desconocidas(resultado.desconocidas.join(' ')) }}
    </p>
    <div v-if="resultado.salida !== ''" class="herr-fila">
      <NButton type="primary" data-testid="html-copiar" @click="copiar(resultado.salida)">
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
.ejemplo,
.aviso {
  margin: 0;
}
.campo {
  display: flex;
  flex-direction: column;
  max-width: 280px;
}
</style>
