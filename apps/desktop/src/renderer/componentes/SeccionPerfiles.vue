<script setup lang="ts">
import { ArchiveOutline } from '@vicons/ionicons5';
import TituloSeccion from './TituloSeccion.vue';
import { NAlert, NButton, NCard, NCheckbox, NInput, NTag, useMessage } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type { InstantaneaEntorno, ResultadoExportarPerfil } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { MIN_FRASE, problemaExportar, rellenar, tamanoLegible } from '../utilidades/perfiles';
import AsistenteImportarPerfil from './AsistenteImportarPerfil.vue';
import RespaldoNube from './RespaldoNube.vue';
import BotonAbrirCarpeta from './BotonAbrirCarpeta.vue';

/**
 * "Respaldo y perfiles" (Ajustes): exportar el entorno a un .wolfperfil, importar uno con el
 * asistente y las instantáneas automáticas del entorno. La frase solo vive en este componente y se
 * borra al terminar; con `WOLFCORE_DATOS` la sección dice que es una carpeta de prueba.
 */
const t = textos.perfiles.pantalla;
const avisos = textos.perfiles.avisos as Record<string, string>;
const { ejecutar, ocupado } = useAccion();
const message = useMessage();

const carpetaPrueba = ref<string | null>(null);
const bases = ref(false);
const ca = ref(false);
const certificados = ref(false);
const frase = ref('');
const fraseRepetida = ref('');
const resultado = ref<ResultadoExportarPerfil | null>(null);
const instantaneas = ref<InstantaneaEntorno[]>([]);
const mostrarAsistente = ref(false);

const necesitaFrase = computed(() => bases.value || ca.value);
const problema = computed(() =>
  problemaExportar({
    bases: bases.value,
    ca: ca.value,
    certificados: certificados.value,
    frase: frase.value,
    fraseRepetida: fraseRepetida.value,
  }),
);
const textoProblema = computed(() => {
  const p = problema.value;
  if (!p) return null;
  return p === 'frase_corta'
    ? t.exportar.problemas.frase_corta(MIN_FRASE)
    : t.exportar.problemas[p];
});
// Los certificados solo viajan con la CA: al quitar la CA se quitan también.
function alCambiarCa(v: boolean): void {
  ca.value = v;
  if (!v) certificados.value = false;
}

function limpiarFrase(): void {
  frase.value = '';
  fraseRepetida.value = '';
}

async function cargar(): Promise<void> {
  const [entorno, lista] = await Promise.all([
    ejecutar('entorno', () => api().perfiles.entorno()),
    ejecutar('lista', () => api().perfiles.instantaneas()),
  ]);
  carpetaPrueba.value = entorno?.aislado ? entorno.carpeta : null;
  instantaneas.value = lista ?? [];
}
onMounted(() => void cargar());

async function exportar(): Promise<void> {
  if (problema.value) return;
  const destino = await ejecutar('exportar', () =>
    api().sistema.guardarArchivo('entorno.wolfperfil'),
  );
  if (!destino) {
    // Cancelar el diálogo de guardar tampoco deja la frase en memoria.
    limpiarFrase();
    return;
  }
  const conFrase = necesitaFrase.value;
  const r = await ejecutar(
    'exportar',
    () =>
      api().perfiles.exportar({
        destino,
        bases: bases.value,
        certificados: certificados.value,
        ca: ca.value,
        frase: conFrase ? frase.value : null,
      }),
    { exito: t.exportar.listo },
  );
  // La frase se borra apenas termina, salga bien o mal.
  limpiarFrase();
  resultado.value = r ?? null;
}

async function tomarInstantanea(): Promise<void> {
  const carpeta = await ejecutar('instantanea', () => api().perfiles.instantanea());
  if (carpeta === undefined) return;
  if (carpeta === '') message.info(t.instantaneas.sinNada);
  else message.success(t.instantaneas.tomada);
  instantaneas.value = (await ejecutar('lista', () => api().perfiles.instantaneas())) ?? [];
}

function cerrarAsistente(): void {
  mostrarAsistente.value = false;
  void ejecutar('lista', () => api().perfiles.instantaneas()).then((l) => {
    instantaneas.value = l ?? [];
  });
}

const textoAviso = (codigo: string, datos?: Record<string, string>): string =>
  rellenar(avisos[codigo] ?? codigo, datos);
const motivoTexto = (m: InstantaneaEntorno['motivo']): string => t.instantaneas.motivos[m];
const fecha = (iso: string): string => new Date(iso).toLocaleString();
</script>

<template>
  <section id="ajustes-perfiles" class="seccion-ajustes" data-foco="perfiles">
    <NCard size="small" class="tarjeta">
      <template #header>
        <span class="titulo-tarjeta">
          <TituloSeccion :icono="ArchiveOutline" :texto="t.titulo" />
          <NTag v-if="carpetaPrueba" size="small" type="warning" :bordered="false">{{
            t.aislado.titulo
          }}</NTag>
        </span>
      </template>

      <NAlert v-if="carpetaPrueba" type="warning" :title="t.aislado.titulo" class="bloque">
        {{ t.aislado.texto(carpetaPrueba) }}
      </NAlert>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>

      <section class="bloque">
        <h3 class="subtitulo">{{ t.exportar.titulo }}</h3>
        <p class="ayuda">{{ t.exportar.texto }}</p>
        <div class="casillas">
          <div>
            <NCheckbox v-model:checked="bases">{{ t.exportar.bases }}</NCheckbox>
            <small class="ayuda">{{ t.exportar.basesAyuda }}</small>
          </div>
          <div>
            <NCheckbox :checked="ca" @update:checked="alCambiarCa">{{ t.exportar.ca }}</NCheckbox>
            <small class="ayuda">{{ t.exportar.caAyuda }}</small>
          </div>
          <div>
            <NCheckbox v-model:checked="certificados" :disabled="!ca">{{
              t.exportar.certificados
            }}</NCheckbox>
            <small class="ayuda">{{ t.exportar.certificadosAyuda }}</small>
          </div>
        </div>
        <div v-if="necesitaFrase" class="frase">
          <NInput
            v-model:value="frase"
            type="password"
            show-password-on="click"
            :placeholder="t.exportar.frase"
            :aria-label="t.exportar.frase"
            :input-props="{ autocomplete: 'off', spellcheck: false }"
            maxlength="1024"
          />
          <NInput
            v-model:value="fraseRepetida"
            type="password"
            show-password-on="click"
            :placeholder="t.exportar.fraseRepetir"
            :aria-label="t.exportar.fraseRepetir"
            :input-props="{ autocomplete: 'off', spellcheck: false }"
            maxlength="1024"
          />
          <small class="ayuda">{{ t.exportar.fraseAyuda(MIN_FRASE) }}</small>
        </div>
        <p
          v-if="
            textoProblema &&
            (frase !== '' || fraseRepetida !== '' || problema === 'certificados_sin_ca')
          "
          class="error"
        >
          {{ textoProblema }}
        </p>
        <div class="acciones">
          <NButton
            type="primary"
            size="small"
            :disabled="problema !== null"
            :loading="ocupado('exportar')"
            @click="exportar"
            >{{ t.exportar.exportar }}</NButton
          >
        </div>
        <p class="ayuda">{{ t.exportar.nota }}</p>
        <NAlert v-if="resultado" type="success" :title="t.exportar.listo">
          {{ t.exportar.guardado(resultado.archivo, tamanoLegible(resultado.bytes))
          }}<BotonAbrirCarpeta :ruta="resultado.archivo" />
          <ul v-if="resultado.avisos.length" class="avisos">
            <li v-for="(a, i) in resultado.avisos" :key="i">{{ textoAviso(a.codigo, a.datos) }}</li>
          </ul>
        </NAlert>
      </section>

      <section class="bloque">
        <h3 class="subtitulo">{{ t.importar.titulo }}</h3>
        <p class="ayuda">{{ t.importar.texto }}</p>
        <div class="acciones">
          <NButton size="small" type="success" ghost @click="mostrarAsistente = true">{{
            t.importar.boton
          }}</NButton>
        </div>
      </section>

      <section class="bloque">
        <h3 class="subtitulo">{{ t.instantaneas.titulo }}</h3>
        <p class="ayuda">{{ t.instantaneas.texto }} {{ t.instantaneas.compartidas }}</p>
        <ul v-if="instantaneas.length" class="instantaneas">
          <li v-for="i in instantaneas" :key="i.nombre">
            <strong>{{ fecha(i.creado) }}</strong>
            <span class="ayuda">{{ motivoTexto(i.motivo) }}</span>
          </li>
        </ul>
        <p v-else class="ayuda">{{ t.instantaneas.vacia }}</p>
        <div class="acciones">
          <NButton
            size="small"
            type="success"
            ghost
            :loading="ocupado('instantanea')"
            @click="tomarInstantanea"
            >{{ t.instantaneas.tomar }}</NButton
          >
        </div>
      </section>

      <RespaldoNube :carpeta-prueba="carpetaPrueba" />

      <AsistenteImportarPerfil
        :show="mostrarAsistente"
        :carpeta-prueba="carpetaPrueba"
        @cerrar="cerrarAsistente"
      />
    </NCard>
  </section>
</template>

<style scoped>
/* Tarjeta, subtítulos, ayuda, errores y filas de botones: sistema común de Ajustes (Ajustes.vue). */
.bloque > .ayuda,
.bloque > .error {
  margin: 0 0 var(--wc-esp-2);
}
.bloque > .acciones {
  margin: var(--wc-esp-3) 0;
}
.casillas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-3) 0;
}
.frase {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  max-width: 420px;
  margin: var(--wc-esp-3) 0;
}
.n-alert.bloque {
  margin-bottom: var(--wc-esp-4);
}
.titulo-tarjeta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.casillas small {
  margin-inline-start: var(--wc-esp-6);
}
.avisos {
  margin: var(--wc-esp-1) 0 0;
  padding-inline-start: var(--wc-esp-4);
}
.instantaneas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: var(--wc-esp-2) 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  list-style: none;
  font-size: var(--wc-texto-sm);
  max-height: 180px;
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.instantaneas li {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-3);
}
</style>
