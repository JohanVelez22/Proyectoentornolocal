<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput } from 'naive-ui';
import { computed, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import { formatearSql } from '../../utilidades/sql';
import Desplegable from '../Desplegable.vue';

/** SQL · Dar formato (P8): ordena una consulta. Solo texto: no se ejecuta nada. */
const t = textos.p8.sql.formato;
const copiar = useCopiar();

const EJEMPLO =
  'select c.id, c.nombre, count(p.id) as pedidos from clientes c left join pedidos p on ' +
  "p.cliente_id = c.id where c.activo = 1 and c.ciudad <> '' group by c.id, c.nombre " +
  'having count(p.id) > 2 order by pedidos desc limit 10;';

const entrada = ref('');
const mayusculas = ref(true);
const sangria = ref<2 | 4>(2);
const opcionesSangria = computed(() =>
  ([2, 4] as const).map((n) => ({ value: n, label: t.espacios(n) })),
);
const resultado = computed(() =>
  formatearSql(entrada.value, { mayusculas: mayusculas.value, sangria: sangria.value }),
);
const salida = computed(() => (resultado.value.ok ? resultado.value.sql : ''));
</script>

<template>
  <div class="herr sql-formato">
    <p class="herr-tenue intro">{{ t.intro }}</p>
    <div>
      <label class="herr-etiqueta" for="sql-entrada">{{ t.entrada }}</label>
      <NInput
        v-model:value="entrada"
        type="textarea"
        class="herr-mono"
        :placeholder="t.marcador"
        :autosize="{ minRows: 6, maxRows: 14 }"
        :input-props="{ id: 'sql-entrada', spellcheck: false, autocomplete: 'off' }"
        data-testid="sql-entrada"
      />
    </div>
    <p v-if="entrada === ''" class="intro">
      <NButton text type="primary" size="small" data-testid="sql-probar" @click="entrada = EJEMPLO">
        {{ textos.qa022.areaJuego.cargarEjemplo }}
      </NButton>
    </p>
    <p
      v-if="!resultado.ok && resultado.motivo === 'largo'"
      class="herr-error"
      role="alert"
      data-testid="sql-error"
    >
      {{ t.largo }}
    </p>

    <div class="opciones">
      <label class="campo">
        <span class="herr-etiqueta">{{ t.sangria }}</span>
        <Desplegable
          v-model:value="sangria"
          size="small"
          :options="opcionesSangria"
          :consistent-menu-width="false"
          data-testid="sql-sangria"
        />
      </label>
      <NCheckbox v-model:checked="mayusculas" data-testid="sql-mayusculas">
        {{ t.mayusculas }}
      </NCheckbox>
    </div>

    <div>
      <div class="herr-fila cabecera-salida">
        <label class="herr-etiqueta" for="sql-salida">{{ t.salida }}</label>
        <span v-if="resultado.ok" class="herr-tenue" aria-live="polite" data-testid="sql-contador">
          {{ t.sentencias(resultado.sentencias) }}
        </span>
      </div>
      <NInput
        :value="salida"
        type="textarea"
        class="herr-mono"
        readonly
        :placeholder="t.sinResultado"
        :autosize="{ minRows: 6, maxRows: 22 }"
        :input-props="{ id: 'sql-salida', spellcheck: false }"
        data-testid="sql-salida"
      />
      <p class="herr-tenue nota">{{ t.nota }}</p>
    </div>
    <div v-if="salida !== ''" class="herr-fila">
      <NButton type="primary" data-testid="sql-copiar" @click="copiar(salida)">
        <template #icon
          ><NIcon><Copy /></NIcon
        ></template>
        {{ textos.acciones.copiar }}
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.intro {
  margin: 0;
}
.nota {
  margin: var(--wc-esp-1) 0 0;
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
.cabecera-salida {
  justify-content: space-between;
  align-items: baseline;
}
</style>
