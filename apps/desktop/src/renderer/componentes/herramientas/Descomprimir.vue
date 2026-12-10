<script setup lang="ts">
import { useSoltarEnCajon } from '../../composables/useSoltarEnCajon';
import { nombreDeRuta } from '@pel/core';
import { NAlert, NButton, NCheckbox, NInputNumber, NProgress } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ListaArchivo, ProgresoDescompresion } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { localeIntl, textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { formatoBytes } from '../../utilidades/metricas';
import { contar } from '../../utilidades/plurales';
import { ATRIBUTO_ZONA } from '../../utilidades/soltarGlobal';

/**
 * Descomprimir (G2h). Solo `.zip`: se ve el contenido con tamaños ANTES de extraer, la carpeta
 * destino es una nueva junto al archivo (o la que se elija) y nada se pisa sin la casilla de
 * confirmación. La ventana no escribe rutas: salen de un diálogo o de soltar el archivo (el
 * preload saca la ruta del `File`). Los topes los vuelve a acotar el núcleo.
 */
const t = textos.herramientas.descomprimir;
/** «1 archivo», «1 carpeta»: plural según el idioma (QA 0.2.2, H-13). */
const tq = textos.qa022.descomprimir;
const archivosTxt = (n: number): string => contar(tq.archivos, n, localeIntl.value);
const carpetasTxt = (n: number): string => contar(tq.carpetas, n, localeIntl.value);
const { ejecutar, ocupado } = useAccion();

const MAX_FILAS = 200;
const MiB = 1024 * 1024;

const ruta = ref<string | null>(null);
const lista = ref<ListaArchivo | null>(null);
/** null = carpeta nueva junto al archivo. */
const destino = ref<string | null>(null);
const sobrescribir = ref(false);
const sobre = ref(false);
const progreso = ref<ProgresoDescompresion | null>(null);
const resultado = ref<{ ruta: string; archivos: number; bytes: number; cancelado: boolean } | null>(
  null,
);

const limiteMb = ref<number | null>(null);
const limiteEntradas = ref<number | null>(null);
const limiteProporcion = ref<number | null>(null);

const nombre = computed(() => (ruta.value ? nombreDeRuta(ruta.value) || ruta.value : ''));
const nombreNueva = computed(() => nombre.value.replace(/\.[^.]*$/, '') || nombre.value);

const limitesPedidos = computed(() => ({
  ...(limiteMb.value ? { bytes: Math.round(limiteMb.value * MiB) } : {}),
  ...(limiteEntradas.value ? { entradas: Math.round(limiteEntradas.value) } : {}),
  ...(limiteProporcion.value ? { proporcion: Math.round(limiteProporcion.value) } : {}),
}));

const filas = computed(() => lista.value?.entradas.slice(0, MAX_FILAS) ?? []);
const sinMostrar = computed(() =>
  lista.value ? Math.max(0, lista.value.entradasTotal - MAX_FILAS) : 0,
);
const bloqueado = computed(() => (lista.value?.bloqueos.length ?? 0) > 0);
const hayConflictos = computed(() => (lista.value?.conflictosTotal ?? 0) > 0);
const puedeExtraer = computed(
  () =>
    !!lista.value &&
    !bloqueado.value &&
    lista.value.archivos + lista.value.carpetas > 0 &&
    (!hayConflictos.value || sobrescribir.value),
);

async function cargar(nueva: string): Promise<void> {
  resultado.value = null;
  sobrescribir.value = false;
  const l = await ejecutar('listar', () =>
    api().herramientas.descomprimirListar(nueva, destino.value, limitesPedidos.value),
  );
  if (!l) {
    lista.value = null;
    return;
  }
  ruta.value = nueva;
  lista.value = l;
  limiteMb.value ??= Math.round(l.limites.bytes / MiB);
  limiteEntradas.value ??= l.limites.entradas;
  limiteProporcion.value ??= l.limites.proporcion;
}

async function elegir(): Promise<void> {
  const r = await ejecutar('elegir', () => api().sistema.elegirArchivo());
  if (r) {
    destino.value = null;
    await cargar(r);
  }
}

async function elegirCarpeta(): Promise<void> {
  const r = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (r && ruta.value) {
    destino.value = r;
    await cargar(ruta.value);
  }
}

async function usarNueva(): Promise<void> {
  destino.value = null;
  if (ruta.value) await cargar(ruta.value);
}

async function alSoltar(e: DragEvent): Promise<void> {
  e.preventDefault();
  sobre.value = false;
  const archivo = e.dataTransfer?.files?.[0];
  if (archivo) await usarArchivo(archivo);
}

async function usarArchivo(archivo: File): Promise<void> {
  const info = await ejecutar('elegir', () => api().infoArchivo.elegir(archivo));
  if (info && info.tipo === 'archivo') {
    destino.value = null;
    await cargar(info.ruta);
  }
}
// Todo el cajón recibe lo soltado, no solo la zona (H-11).
useSoltarEnCajon((archivos) => {
  if (archivos[0]) void usarArchivo(archivos[0]);
});

async function extraer(): Promise<void> {
  const origen = ruta.value;
  if (!origen || !puedeExtraer.value) return;
  resultado.value = null;
  progreso.value = null;
  const r = await ejecutar('extraer', () =>
    api().herramientas.descomprimirExtraer(origen, destino.value, {
      confirmado: true,
      ...(hayConflictos.value ? { sobrescribir: sobrescribir.value } : {}),
      limites: limitesPedidos.value,
    }),
  );
  progreso.value = null;
  if (r) {
    resultado.value = {
      ruta: r.destino,
      archivos: r.archivos,
      bytes: r.bytes,
      cancelado: r.cancelado,
    };
  }
}

const cancelar = (): void => void api().herramientas.descomprimirCancelar();

const porcentaje = computed(() => {
  const p = progreso.value;
  if (!p) return 0;
  return p.bytesTotal > 0
    ? Math.min(100, Math.round((p.bytesHechos / p.bytesTotal) * 100))
    : Math.min(100, Math.round((p.archivosHechos / Math.max(1, p.archivosTotal)) * 100));
});

let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('descomprimir:progreso', (p) => {
    if (ocupado('extraer')) progreso.value = p;
  });
});
onBeforeUnmount(() => {
  baja?.();
  if (ocupado('extraer')) cancelar();
});

const MOTIVO: Record<string, string> = {
  ruta: t.bloqueos.ruta,
  duplicada: t.bloqueos.duplicada,
  cifrada: t.bloqueos.cifrada,
  metodo: t.bloqueos.metodo,
  entradas: t.bloqueos.entradas,
  bytes: t.bloqueos.bytes,
  proporcion: t.bloqueos.proporcion,
};
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <div
      class="zona"
      :class="{ sobre, 'con-archivo': !!ruta }"
      :data-zona-arrastre="ATRIBUTO_ZONA"
      data-testid="zona-descomprimir"
      @dragover.prevent="sobre = true"
      @dragleave="sobre = false"
      @drop="alSoltar"
    >
      <template v-if="!ruta">
        <span>{{ t.zona }}</span>
      </template>
      <template v-else>
        <div class="ficha">
          <strong class="ficha-nombre" :title="ruta">{{ nombre }}</strong>
          <span v-if="lista" class="herr-tenue">{{ formatoBytes(lista.tamArchivo) }}</span>
        </div>
      </template>
      <NButton secondary :loading="ocupado('elegir')" @click="elegir">
        {{ ruta ? t.cambiar : t.elegir }}
      </NButton>
    </div>

    <template v-if="lista">
      <div class="herr-fila destino">
        <span class="herr-tenue">{{ t.destino }}</span>
        <strong class="ruta" :title="destino ?? ''">{{
          destino ? destino : rellenar(t.destinoNueva, { nombre: nombreNueva })
        }}</strong>
        <NButton size="small" secondary @click="elegirCarpeta">{{ t.elegirCarpeta }}</NButton>
        <NButton v-if="destino" size="small" secondary @click="usarNueva">{{
          t.usarNueva
        }}</NButton>
      </div>

      <dl class="herr-datos">
        <dt>{{ t.contenido }}</dt>
        <dd>
          {{
            rellenar(tq.resumen, {
              archivos: archivosTxt(lista.archivos),
              carpetas: carpetasTxt(lista.carpetas),
            })
          }}
          · {{ formatoBytes(lista.bytes) }}
        </dd>
      </dl>

      <NAlert v-for="b in lista.bloqueos" :key="b" type="error" :show-icon="false">
        {{ MOTIVO[b] ?? b }}
        <template v-if="(b === 'ruta' || b === 'duplicada') && lista.primerProblema">
          <code class="problema">{{ lista.primerProblema }}</code>
        </template>
      </NAlert>
      <p v-if="lista.omitidos" class="herr-tenue">
        {{ rellenar(t.omitidos, { n: lista.omitidos }) }}
      </p>

      <div class="tabla-caja">
        <table class="tabla" :aria-label="t.contenido">
          <thead>
            <tr>
              <th>{{ t.colNombre }}</th>
              <th class="num">{{ t.colTam }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(e, i) in filas" :key="i" :class="{ mala: e.estado !== 'ok' }">
              <td :title="e.nombre">
                {{ e.nombre }}{{ e.carpeta ? '/' : '' }}
                <em v-if="e.estado !== 'ok'" class="estado">{{ t.estados[e.estado] }}</em>
              </td>
              <td class="num">{{ e.carpeta ? '' : formatoBytes(e.tam) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="sinMostrar" class="herr-tenue">{{ rellenar(t.mas, { n: sinMostrar }) }}</p>

      <NAlert
        v-if="hayConflictos"
        type="warning"
        :title="rellenar(t.pisaTitulo, { n: lista.conflictosTotal })"
      >
        <p class="herr-tenue">{{ t.pisaTexto }}</p>
        <ul class="pisa" data-testid="lista-pisa">
          <li v-for="c in lista.conflictos.slice(0, 20)" :key="c">{{ c }}</li>
        </ul>
        <p v-if="lista.conflictosTotal > 20" class="herr-tenue">
          {{ rellenar(t.mas, { n: lista.conflictosTotal - 20 }) }}
        </p>
        <NCheckbox v-model:checked="sobrescribir">{{
          rellenar(t.pisaConfirmar, { n: lista.conflictosTotal })
        }}</NCheckbox>
      </NAlert>

      <details class="avanzado">
        <summary>{{ t.avanzado }}</summary>
        <p class="herr-tenue">{{ t.limitesAyuda }}</p>
        <div class="limites">
          <label>
            <span>{{ t.limiteMb }}</span>
            <NInputNumber v-model:value="limiteMb" :min="1" size="small" @blur="cargar(ruta!)" />
          </label>
          <label>
            <span>{{ t.limiteEntradas }}</span>
            <NInputNumber
              v-model:value="limiteEntradas"
              :min="1"
              size="small"
              @blur="cargar(ruta!)"
            />
          </label>
          <label>
            <span>{{ t.limiteProporcion }}</span>
            <NInputNumber
              v-model:value="limiteProporcion"
              :min="1"
              size="small"
              @blur="cargar(ruta!)"
            />
          </label>
        </div>
      </details>

      <div class="herr-fila">
        <NButton
          type="primary"
          :disabled="!puedeExtraer"
          :loading="ocupado('extraer')"
          @click="extraer"
        >
          {{ ocupado('extraer') ? t.extrayendo : t.extraer }}
        </NButton>
        <NButton v-if="ocupado('extraer')" @click="cancelar">{{ t.cancelar }}</NButton>
      </div>
      <div v-if="ocupado('extraer') && progreso" class="progreso">
        <NProgress type="line" :percentage="porcentaje" :show-indicator="true" />
        <span class="herr-tenue">{{
          rellenar(t.progreso, {
            hechos: progreso.archivosHechos,
            total: progreso.archivosTotal,
            bytes: formatoBytes(progreso.bytesHechos),
          })
        }}</span>
        <span v-if="progreso.actual" class="herr-tenue actual" :title="progreso.actual">{{
          progreso.actual
        }}</span>
      </div>
    </template>

    <p v-if="resultado" class="herr-ok" data-testid="resultado-descomprimir">
      {{
        rellenar(resultado.cancelado ? tq.cancelado : tq.listo, {
          ruta: resultado.ruta,
          archivos: archivosTxt(resultado.archivos),
          bytes: formatoBytes(resultado.bytes),
        })
      }}
    </p>

    <p class="herr-tenue">{{ t.formatos }}</p>
    <p class="herr-tenue">{{ t.contrasena }}</p>
  </div>
</template>

<style scoped>
.zona {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  margin: var(--wc-esp-2) 0;
  padding: var(--wc-esp-4) var(--wc-esp-3);
  border: 2px dashed rgba(var(--acento-rgb), 0.45);
  border-radius: 10px;
  background: rgba(var(--acento-rgb), 0.05);
  font-size: 13px;
}
.zona.sobre {
  background: rgba(var(--acento-rgb), 0.14);
  border-color: var(--acento);
}
.zona.con-archivo {
  border-style: solid;
}
.ficha {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.ficha-nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.destino {
  flex-wrap: wrap;
}
.ruta {
  font-family: var(--fuente-mono);
  font-size: 12px;
  overflow-wrap: anywhere;
}
.tabla-caja {
  max-height: 240px;
  overflow: auto;
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--fuente-mono);
  font-size: 12px;
}
.tabla th,
.tabla td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: start;
  border-bottom: 1px solid var(--borde, rgba(128, 128, 128, 0.25));
}
.tabla .num {
  text-align: end;
  white-space: nowrap;
}
.tabla tr.mala td {
  color: var(--peligro, #c0392b);
}
.estado {
  margin-inline-start: var(--wc-esp-2);
  font-style: normal;
  font-size: 12px;
}
.pisa {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
  padding-inline-start: var(--wc-esp-4);
  font-family: var(--fuente-mono);
  font-size: 12px;
  max-height: 140px;
  overflow: auto;
}
.problema {
  display: block;
  margin-top: var(--wc-esp-1);
  font-size: 12px;
  overflow-wrap: anywhere;
}
.avanzado summary {
  cursor: pointer;
  font-size: 13px;
}
.limites {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.limites label {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: 12px;
}
.progreso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.actual {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
