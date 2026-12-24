<script setup lang="ts">
import { NAlert, NButton, NCheckbox, NInput, NInputNumber, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { FaltanteRespaldo, ItemRespaldoNube, SugerenciaNube } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { idioma, textos } from '../i18n';
import { lineasFaltantes } from '../utilidades/faltantes';
import { MIN_FRASE, tamanoLegible } from '../utilidades/perfiles';
import AsistenteImportarPerfil from './AsistenteImportarPerfil.vue';

/**
 * Respaldo cifrado en una carpeta sincronizada (F9). WolfCore Dev solo escribe un archivo cifrado
 * en la carpeta que el usuario elige; el cliente de Drive, OneDrive o Dropbox lo sube. La frase
 * solo vive aquí (nunca en un store) y se borra al terminar. Restaurar descifra a un archivo
 * temporal y lo abre el asistente de importar perfiles, con su vista previa y su confirmación.
 */
const props = defineProps<{ carpetaPrueba: string | null }>();
const t = textos.respaldoNube;
const { ejecutar, ocupado } = useAccion();

const carpeta = ref<string | null>(null);
const conservar = ref(7);
const sugerencias = ref<SugerenciaNube[]>([]);
const lista = ref<ItemRespaldoNube[]>([]);
const bases = ref(false);
const ca = ref(false);
const frase = ref('');
const fraseRepetida = ref('');
const hecho = ref<number | null>(null);
/** Lo que faltó en el respaldo recién hecho: con algo aquí, nunca se muestra como correcto. */
const faltantes = ref<FaltanteRespaldo[]>([]);
const tr = textos.p11c.respaldo;
const lineas = computed(() => lineasFaltantes(faltantes.value, idioma.value, tr.mas));
const verificado = ref<string | null>(null);
const archivoRestaurar = ref<string | null>(null);

const NOMBRES: Record<SugerenciaNube['servicio'], string> = {
  'google-drive': 'Google Drive',
  onedrive: 'OneDrive',
  dropbox: 'Dropbox',
};

const problema = computed(() => {
  if ([...frase.value].length < MIN_FRASE) return t.problemas.frase_corta(MIN_FRASE);
  if (frase.value !== fraseRepetida.value) return t.problemas.distinta;
  return null;
});
const puedeRespaldar = computed(() => carpeta.value !== null && problema.value === null);
const puedeUsarFrase = computed(() => frase.value.length > 0);

function limpiarFrase(): void {
  frase.value = '';
  fraseRepetida.value = '';
}

async function cargar(): Promise<void> {
  const c = await ejecutar('nube-config', () => api().respaldoNube.config());
  if (c) {
    carpeta.value = c.carpeta;
    conservar.value = c.conservar;
  }
  sugerencias.value = (await ejecutar('nube-sug', () => api().respaldoNube.sugerencias())) ?? [];
  await refrescar();
}
async function refrescar(): Promise<void> {
  lista.value = (await ejecutar('nube-lista', () => api().respaldoNube.lista())) ?? [];
}
onMounted(() => void cargar());

async function usarCarpeta(ruta: string | null): Promise<void> {
  if (!ruta) return;
  const c = await ejecutar('nube-guardar', () => api().respaldoNube.guardar({ carpeta: ruta }));
  if (!c) return;
  carpeta.value = c.carpeta;
  hecho.value = null;
  faltantes.value = [];
  await refrescar();
}
async function elegirCarpeta(): Promise<void> {
  const ruta = await ejecutar('nube-elegir', () => api().respaldoNube.elegirCarpeta());
  await usarCarpeta(ruta ?? null);
}
async function cambiarCopias(n: number | null): Promise<void> {
  if (n === null || n < 1 || n > 50) return;
  conservar.value = n;
  await ejecutar('nube-guardar', () => api().respaldoNube.guardar({ conservar: n }));
}

async function respaldar(): Promise<void> {
  if (!puedeRespaldar.value) return;
  const r = await ejecutar('nube-respaldar', () =>
    api().respaldoNube.respaldar({ frase: frase.value, bases: bases.value, ca: ca.value }),
  );
  // La frase se borra apenas termina, salga bien o mal.
  limpiarFrase();
  hecho.value = r ? r.copias : null;
  faltantes.value = r ? r.faltantes : [];
  verificado.value = null;
  await refrescar();
}

async function verificar(nombre: string): Promise<void> {
  if (!puedeUsarFrase.value) return;
  const r = await ejecutar('nube-verificar', () =>
    api().respaldoNube.verificar(nombre, frase.value),
  );
  limpiarFrase();
  verificado.value = r ? nombre : null;
}

async function restaurar(nombre: string): Promise<void> {
  if (!puedeUsarFrase.value) return;
  const r = await ejecutar('nube-restaurar', () =>
    api().respaldoNube.preparar(nombre, frase.value),
  );
  limpiarFrase();
  if (r) archivoRestaurar.value = r.archivo;
}
// Si la pantalla se cierra con el asistente abierto, lo descifrado no se queda en el disco.
onBeforeUnmount(() => cerrarAsistente());

function cerrarAsistente(): void {
  const a = archivoRestaurar.value;
  archivoRestaurar.value = null;
  if (a) void api().respaldoNube.descartar(a);
}

const fecha = (iso: string): string => new Date(iso).toLocaleString();
</script>

<template>
  <section class="bloque" data-prueba="respaldo-nube">
    <h3 class="subtitulo">{{ t.titulo }}</h3>
    <p class="ayuda">{{ t.descripcion }}</p>

    <div class="fila">
      <strong class="rotulo">{{ t.carpeta }}</strong>
      <code v-if="carpeta" class="ruta">{{ carpeta }}</code>
      <span v-else class="ayuda">{{ t.sinCarpeta }}</span>
      <NButton
        type="info"
        size="small"
        ghost
        :loading="ocupado('nube-elegir')"
        @click="elegirCarpeta"
        >{{ t.elegir }}</NButton
      >
    </div>
    <div v-if="sugerencias.length" class="fila">
      <span class="ayuda">{{ t.sugeridas }}:</span>
      <NButton
        v-for="s in sugerencias"
        :key="s.ruta"
        size="tiny"
        quaternary
        :title="s.ruta"
        @click="usarCarpeta(s.ruta)"
        >{{ NOMBRES[s.servicio] }}</NButton
      >
    </div>
    <div class="fila">
      <span class="rotulo">{{ t.copias }}</span>
      <NInputNumber
        :value="conservar"
        :min="1"
        :max="50"
        size="small"
        class="copias"
        :aria-label="t.copias"
        @update:value="cambiarCopias"
      />
    </div>

    <div class="casillas">
      <NCheckbox v-model:checked="bases">{{ t.incluirBases }}</NCheckbox>
      <NCheckbox v-model:checked="ca">{{ t.incluirCa }}</NCheckbox>
    </div>
    <div class="frase">
      <NInput
        v-model:value="frase"
        type="password"
        show-password-on="click"
        :placeholder="t.frase"
        :aria-label="t.frase"
        :input-props="{ autocomplete: 'off', spellcheck: false }"
        maxlength="1024"
      />
      <NInput
        v-model:value="fraseRepetida"
        type="password"
        show-password-on="click"
        :placeholder="t.fraseRepetida"
        :aria-label="t.fraseRepetida"
        :input-props="{ autocomplete: 'off', spellcheck: false }"
        maxlength="1024"
      />
    </div>
    <p v-if="problema && (frase !== '' || fraseRepetida !== '')" class="error">{{ problema }}</p>
    <p class="ayuda">{{ t.aviso }}</p>
    <div class="acciones">
      <NButton
        type="primary"
        size="small"
        :disabled="!puedeRespaldar"
        :loading="ocupado('nube-respaldar')"
        @click="respaldar"
        >{{ t.respaldar }}</NButton
      >
    </div>
    <NAlert
      v-if="hecho !== null && lineas.length"
      type="warning"
      :title="tr.tituloNube"
      data-prueba="respaldo-incompleto"
    >
      <p class="falta">{{ tr.intro }}</p>
      <ul class="faltan">
        <li v-for="(l, i) in lineas" :key="i">{{ l }}</li>
      </ul>
    </NAlert>
    <NAlert v-else-if="hecho !== null" type="success">{{ t.hecho(hecho) }}</NAlert>

    <h4 class="subtitulo2">{{ t.listaTitulo }}</h4>
    <p v-if="!lista.length" class="ayuda">{{ t.vacia }}</p>
    <template v-else>
      <p v-if="!puedeUsarFrase" class="ayuda">{{ t.pideFrase }}</p>
      <ul class="respaldos">
        <li v-for="r in lista" :key="r.nombre">
          <strong>{{ fecha(r.creado) }}</strong>
          <span class="ayuda">{{ tamanoLegible(r.bytes) }}</span>
          <NTag v-if="r.incompleta" size="small" type="warning" :bordered="false">{{
            tr.incompleta
          }}</NTag>
          <NTag v-if="verificado === r.nombre" size="small" type="success" :bordered="false">{{
            t.verificado
          }}</NTag>
          <span class="botones">
            <NButton
              size="tiny"
              type="info"
              ghost
              :disabled="!puedeUsarFrase"
              :loading="ocupado('nube-verificar')"
              @click="verificar(r.nombre)"
              >{{ t.verificar }}</NButton
            >
            <NButton
              size="tiny"
              type="warning"
              ghost
              :disabled="!puedeUsarFrase"
              :loading="ocupado('nube-restaurar')"
              @click="restaurar(r.nombre)"
              >{{ t.restaurar }}</NButton
            >
          </span>
        </li>
      </ul>
    </template>

    <AsistenteImportarPerfil
      :show="archivoRestaurar !== null"
      :carpeta-prueba="props.carpetaPrueba"
      :archivo-inicial="archivoRestaurar"
      @cerrar="cerrarAsistente"
    />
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
.falta {
  margin: 0 0 var(--wc-esp-2);
}
.faltan {
  margin: 0;
  padding-inline-start: var(--wc-esp-4);
}
.subtitulo2 {
  margin: var(--wc-esp-4) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0;
}
.rotulo {
  font-size: var(--wc-texto-sm);
}
.ruta {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.copias {
  width: 120px;
}
.respaldos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0;
  padding: 0;
  list-style: none;
  font-size: var(--wc-texto-sm);
  max-height: 220px;
  overflow: auto;
}
.respaldos li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.botones {
  display: inline-flex;
  gap: var(--wc-esp-2);
  margin-inline-start: auto;
}
</style>
