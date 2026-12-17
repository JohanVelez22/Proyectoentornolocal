<script setup lang="ts">
import { Add, Copy, Refresh, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NInputNumber } from 'naive-ui';
import { computed, reactive, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import {
  COLUMNAS_EJEMPLO,
  datosDePrueba,
  MAX_COLUMNAS_PRUEBA,
  MAX_FILAS_PRUEBA,
  nombreSqlValido,
  TIPOS_DATO,
  type ColumnaPrueba,
  type FormatoPrueba,
} from '../../utilidades/sql';
import Desplegable from '../Desplegable.vue';

/** SQL · Datos de prueba (P8): filas inventadas en JSON, CSV o INSERT. Todo local. */
const t = textos.p8.sql.datos;
const copiar = useCopiar();

let siguiente = 0;
const conId = (c: ColumnaPrueba): ColumnaPrueba & { clave: number } => ({
  ...c,
  clave: siguiente++,
});
const columnas = reactive(COLUMNAS_EJEMPLO.map(conId));
const cantidad = ref<number | null>(10);
const formato = ref<FormatoPrueba>('insert');
const tabla = ref('clientes');
const semilla = ref(1);

const opcionesTipo = computed(() => TIPOS_DATO.map((v) => ({ value: v, label: t.tipos[v] })));
const opcionesFormato = [
  { value: 'insert', label: 'SQL (INSERT)' },
  { value: 'json', label: 'JSON' },
  { value: 'csv', label: 'CSV' },
];

function anadir(): void {
  const usados = new Set(columnas.map((c) => c.nombre.trim().toLowerCase()));
  let n = columnas.length + 1;
  while (usados.has(`columna_${n}`)) n++;
  columnas.push(conId({ nombre: `columna_${n}`, tipo: 'frase' }));
}

const resultado = computed(() =>
  datosDePrueba({
    columnas,
    cantidad: cantidad.value ?? 1,
    formato: formato.value,
    tabla: tabla.value,
    semilla: semilla.value,
  }),
);
const salida = computed(() => (resultado.value.ok ? resultado.value.texto : ''));
const error = computed(() => {
  const r = resultado.value;
  if (r.ok) return '';
  if (r.motivo === 'sinColumnas') return t.errores.sinColumnas;
  if (r.motivo === 'tabla') return t.errores.tabla;
  const nombre = r.nombre ?? '';
  if (nombre === '') return t.errores.nombreVacio;
  return r.motivo === 'repetido' ? t.errores.repetido(nombre) : t.errores.nombre(nombre);
});
</script>

<template>
  <div class="herr datos-prueba">
    <p class="herr-tenue intro">{{ t.intro }}</p>

    <div>
      <p class="herr-etiqueta">{{ t.columnas }}</p>
      <ul class="columnas">
        <li v-for="(c, i) in columnas" :key="c.clave" class="columna" data-testid="datos-columna">
          <NInput
            v-model:value="c.nombre"
            class="herr-mono"
            :maxlength="63"
            :status="nombreSqlValido(c.nombre.trim()) ? undefined : 'error'"
            :input-props="{
              'aria-label': t.nombreColumna,
              spellcheck: false,
              autocomplete: 'off',
            }"
          />
          <Desplegable
            v-model:value="c.tipo"
            :options="opcionesTipo"
            :aria-label="t.tipo"
            :consistent-menu-width="false"
          />
          <NButton
            type="error"
            ghost
            :aria-label="t.quitar(c.nombre)"
            :title="t.quitar(c.nombre)"
            data-testid="datos-quitar"
            @click="columnas.splice(i, 1)"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
          </NButton>
        </li>
      </ul>
      <p v-if="columnas.length >= MAX_COLUMNAS_PRUEBA" class="herr-tenue intro">
        {{ t.maxColumnas(MAX_COLUMNAS_PRUEBA) }}
      </p>
      <NButton v-else size="small" type="success" ghost data-testid="datos-anadir" @click="anadir">
        <template #icon
          ><NIcon><Add /></NIcon
        ></template>
        {{ t.anadir }}
      </NButton>
    </div>

    <div class="opciones">
      <label class="campo">
        <span class="herr-etiqueta">{{ t.formato }}</span>
        <Desplegable
          v-model:value="formato"
          :options="opcionesFormato"
          data-testid="datos-formato"
        />
      </label>
      <div class="campo">
        <label class="herr-etiqueta" for="datos-filas">{{ t.filas }}</label>
        <NInputNumber
          v-model:value="cantidad"
          :min="1"
          :max="MAX_FILAS_PRUEBA"
          :precision="0"
          :title="t.filasAyuda(MAX_FILAS_PRUEBA)"
          :input-props="{ id: 'datos-filas' }"
          data-testid="datos-filas"
        />
      </div>
      <div v-if="formato === 'insert'" class="campo">
        <label class="herr-etiqueta" for="datos-tabla">{{ t.tabla }}</label>
        <NInput
          v-model:value="tabla"
          class="herr-mono"
          :maxlength="63"
          :input-props="{ id: 'datos-tabla', spellcheck: false, autocomplete: 'off' }"
          data-testid="datos-tabla"
        />
      </div>
    </div>

    <p v-if="error" class="herr-error" role="alert" data-testid="datos-error">{{ error }}</p>
    <template v-else>
      <div>
        <label class="herr-etiqueta" for="datos-salida">{{ t.salida }}</label>
        <NInput
          :value="salida"
          type="textarea"
          class="herr-mono"
          readonly
          :autosize="{ minRows: 6, maxRows: 18 }"
          :input-props="{ id: 'datos-salida', spellcheck: false }"
          data-testid="datos-salida"
        />
      </div>
      <div class="herr-fila">
        <NButton type="primary" data-testid="datos-copiar" @click="copiar(salida)">
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ textos.acciones.copiar }}
        </NButton>
        <NButton type="warning" ghost data-testid="datos-otros" @click="semilla++">
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ t.regenerar }}
        </NButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.intro {
  margin: 0;
}
.columnas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-2);
  padding: 0;
  list-style: none;
}
.columna {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  gap: var(--wc-esp-2);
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
</style>
