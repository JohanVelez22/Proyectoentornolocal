<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { NAlert, NButton, NCheckbox, NInput, NModal, NSpin } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { ResultadoExportarProyecto, Sitio, VistaExportarProyecto } from '../../shared/api';
import { api, plano } from '../api';
import { textos } from '../i18n';
import { mensajeDeError } from '../utilidades/errores';
import { formatoBytes } from '../utilidades/metricas';
import {
  avisosArchivosExportar,
  casillasIniciales,
  casillasPosibles,
  lineasVista,
  pideClaveExportar,
  problemaClaveExportar,
  type LineaVista,
} from '../utilidades/proyectoPortable';

/**
 * «Exportar proyecto…» (menú ⋯ de la tarjeta): un único `.wolfcore`. Casillas para lo opcional
 * (base, archivos, `.env`), con el `.env` desmarcado y su aviso; vista previa de lo que entra y su
 * tamaño antes de guardar. El destino solo sale del diálogo de guardar del proceso principal. La
 * contraseña solo vive en este componente y se suelta al terminar o al cerrar.
 */
const props = defineProps<{ sitio: Sitio | null }>();
const emit = defineEmits<{ cerrar: [] }>();

const t = textos.exportarProyecto.exportar;
const tp = textos.p11c.portable;

const casillas = reactive({ base: false, archivos: true, env: false });
const vista = ref<VistaExportarProyecto | null>(null);
const cargando = ref(false);
const error = ref<string | null>(null);
const clave = ref('');
const repetida = ref('');
const exportando = ref(false);
const fase = ref<keyof typeof t.fases | null>(null);
const resultado = ref<ResultadoExportarProyecto | null>(null);
let turno = 0;

let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('portable:progreso', (p) => {
    if (p.operacion === 'exportar' && p.fase in t.fases)
      fase.value = p.fase as keyof typeof t.fases;
  });
});
onBeforeUnmount(() => baja?.());

function soltarClave(): void {
  clave.value = '';
  repetida.value = '';
}

async function cargarVista(inicial = false): Promise<void> {
  if (!props.sitio) return;
  const n = ++turno;
  cargando.value = true;
  error.value = null;
  try {
    const v = await api().proyectoPortable.vistaExportar(
      plano({ sitioId: props.sitio.id, ...casillas }),
    );
    if (n !== turno) return;
    vista.value = v;
    Object.assign(casillas, inicial ? casillasIniciales(v) : casillasPosibles(casillas, v));
    // El tamaño depende de las casillas: si cambiaron al abrir, se vuelve a pedir.
    if (inicial && (casillas.base || !casillas.archivos)) void cargarVista();
  } catch (e) {
    if (n === turno) error.value = mensajeDeError(e);
  } finally {
    if (n === turno) cargando.value = false;
  }
}

watch(
  () => props.sitio?.id,
  (id) => {
    vista.value = null;
    resultado.value = null;
    error.value = null;
    fase.value = null;
    soltarClave();
    Object.assign(casillas, casillasIniciales(null));
    if (id) void cargarVista(true);
  },
  { immediate: true },
);

function marcar(cual: 'base' | 'archivos' | 'env', v: boolean): void {
  casillas[cual] = v;
  void cargarVista();
}

const pideClave = computed(() => pideClaveExportar(casillas));
const problemaClave = computed(() => problemaClaveExportar(casillas, clave.value, repetida.value));
/** Lo que viaja sin cifrar entre los archivos: historial de git y plantillas del `.env`. */
const avisosArchivos = computed(() => (vista.value ? avisosArchivosExportar(vista.value, tp) : []));
const lineas = computed(() =>
  vista.value ? lineasVista(vista.value, casillas, pideClave.value && clave.value !== '') : [],
);
const textoLinea = (l: LineaVista): string =>
  l.clave === 'archivos' ? t.entra.archivos(l.total) : t.entra[l.clave];

/** Por qué no se puede exportar todavía (va en el `title` del botón). */
const motivo = computed<string | null>(() => {
  if (!vista.value || cargando.value) return t.calculando;
  if (problemaClave.value === 'corta') return t.claveCorta;
  if (problemaClave.value === 'distinta') return t.claveDistinta;
  return null;
});

async function exportar(): Promise<void> {
  if (!props.sitio || motivo.value !== null || exportando.value) return;
  error.value = null;
  const destino = await api().proyectoPortable.elegirDestino(props.sitio.id);
  if (!destino) return;
  exportando.value = true;
  fase.value = null;
  try {
    resultado.value = await api().proyectoPortable.exportar(
      plano({
        sitioId: props.sitio.id,
        ...casillas,
        destino,
        clave: pideClave.value && clave.value !== '' ? clave.value : null,
      }),
    );
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    exportando.value = false;
    soltarClave();
  }
}

function cerrar(): void {
  if (exportando.value) return;
  soltarClave();
  emit('cerrar');
}
</script>

<template>
  <NModal
    :show="!!sitio"
    preset="card"
    :title="sitio ? t.titulo(sitio.nombre || sitio.dominio) : ''"
    :style="{ width: '640px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
    :closable="!exportando"
    :close-on-esc="!exportando"
    :auto-focus="false"
    @update:show="(v: boolean) => !v && cerrar()"
  >
    <div class="cuerpo" data-exportar-proyecto>
      <template v-if="resultado">
        <NAlert type="success" data-exportado>
          {{ t.hecho(resultado.archivo, formatoBytes(resultado.bytes)) }}
        </NAlert>
        <NAlert v-for="a in resultado.avisos" :key="a.codigo" type="warning">
          {{ t.avisos[a.codigo] }}
          <template v-if="a.detalle"><br />{{ a.detalle }}</template>
        </NAlert>
      </template>

      <template v-else>
        <p class="texto">{{ t.intro }}</p>

        <section class="grupo">
          <h4 class="titulo">{{ t.siempre }}</h4>
          <p class="ayuda">{{ t.siempreTexto }}</p>
          <p class="ayuda">{{ t.nunca }}</p>
        </section>

        <section class="grupo">
          <h4 class="titulo">{{ t.opcional }}</h4>

          <div class="opcion">
            <NCheckbox
              :checked="casillas.archivos"
              :disabled="exportando"
              data-casilla="archivos"
              @update:checked="(v: boolean) => marcar('archivos', v)"
              >{{ t.archivos }}</NCheckbox
            >
            <template v-if="vista">
              <p class="ayuda">
                {{
                  t.archivosDetalle(
                    vista.archivos.total,
                    formatoBytes(vista.archivos.bytes),
                    vista.archivos.excluidos,
                  )
                }}
              </p>
              <p v-if="vista.archivos.repositorio" class="ayuda">{{ t.gitConRepositorio }}</p>
              <!-- Lo que viaja sin cifrar y conviene revisar antes de compartir el archivo. -->
              <NAlert
                v-if="casillas.archivos && avisosArchivos.length"
                type="warning"
                data-aviso-archivos
              >
                <p v-for="a in avisosArchivos" :key="a" class="linea-aviso">{{ a }}</p>
              </NAlert>
              <p v-else-if="vista.git?.remoto" class="ayuda">
                {{ t.gitSinRepositorio(vista.git.remoto, vista.git.rama ?? '—') }}
              </p>
            </template>
          </div>

          <div class="opcion">
            <NCheckbox
              :checked="casillas.base"
              :disabled="exportando || !vista?.base?.disponible"
              data-casilla="base"
              @update:checked="(v: boolean) => marcar('base', v)"
              >{{ t.base }}</NCheckbox
            >
            <template v-if="vista">
              <p v-if="!vista.base" class="ayuda">{{ t.sinBase }}</p>
              <p v-else-if="!vista.base.disponible" class="ayuda">{{ t.baseApagada }}</p>
              <p v-else class="ayuda">
                {{
                  t.baseDetalle(
                    vista.base.nombre,
                    vista.base.tamanoBytes === null ? '—' : formatoBytes(vista.base.tamanoBytes),
                  )
                }}
              </p>
            </template>
          </div>

          <div class="opcion">
            <NCheckbox
              :checked="casillas.env"
              :disabled="exportando || !vista?.env.existe"
              data-casilla="env"
              @update:checked="(v: boolean) => marcar('env', v)"
              >{{ t.env }}</NCheckbox
            >
            <NAlert v-if="casillas.env" type="warning" data-aviso-env>{{ t.envAviso }}</NAlert>
            <p v-else-if="vista" class="ayuda">
              {{ vista.env.existe ? t.envAviso : '' }}
              {{ t.envSinMarcar[vista.env.ejemplo] }}
            </p>
          </div>

          <div v-if="pideClave" class="claves">
            <label class="campo">
              <span>{{ casillas.env ? t.clave : t.claveOpcional }}</span>
              <NInput
                v-model:value="clave"
                type="password"
                show-password-on="click"
                :disabled="exportando"
                :input-props="{ autocomplete: 'new-password' }"
                data-clave
              />
            </label>
            <label class="campo">
              <span>{{ t.claveRepetir }}</span>
              <NInput
                v-model:value="repetida"
                type="password"
                show-password-on="click"
                :disabled="exportando"
                :input-props="{ autocomplete: 'new-password' }"
                data-clave-repetida
              />
            </label>
            <p class="ayuda ancho">{{ t.claveAyuda }} {{ casillas.base ? t.claveBase : '' }}</p>
            <p v-if="clave !== '' && problemaClave" class="ayuda ancho mal" role="alert">
              {{ problemaClave === 'corta' ? t.claveCorta : t.claveDistinta }}
            </p>
          </div>
        </section>

        <section class="grupo wc-callout vista" data-vista-previa aria-live="polite">
          <strong class="wc-callout-titulo">{{ t.vista }}</strong>
          <p v-if="!vista" class="ayuda"><NSpin :size="12" /> {{ t.calculando }}</p>
          <template v-else>
            <ul class="lista">
              <li v-for="l in lineas" :key="l.clave" :data-entra="l.clave">{{ textoLinea(l) }}</li>
            </ul>
            <p class="ayuda" data-tamano>
              {{ cargando ? t.calculando : t.tamano(formatoBytes(vista.bytesEstimados)) }}
            </p>
          </template>
        </section>

        <p v-if="exportando" class="ayuda" aria-live="polite">
          <NSpin :size="12" /> {{ fase ? t.fases[fase] : t.exportando }}
        </p>
        <ErrorConAyuda
          v-if="error"
          :mensaje="error"
          :herramienta="sitio ? t.titulo(sitio.nombre || sitio.dominio) : ''"
        />
      </template>
    </div>

    <template #footer>
      <div class="pie">
        <NButton v-if="resultado" type="primary" @click="cerrar">{{
          textos.acciones.cerrar
        }}</NButton>
        <template v-else>
          <NButton
            ghost
            :disabled="exportando"
            :title="exportando ? t.exportando : undefined"
            @click="cerrar"
            >{{ textos.acciones.cancelar }}</NButton
          >
          <NButton
            type="primary"
            :loading="exportando"
            :disabled="motivo !== null"
            :title="motivo ?? undefined"
            data-exportar
            @click="exportar"
            >{{ t.exportarBoton }}</NButton
          >
        </template>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.texto {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.grupo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.ayuda {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
  line-height: var(--wc-interlineado);
}
.ayuda.mal {
  color: var(--texto-error);
}
.opcion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.linea-aviso {
  margin: 0;
}
.linea-aviso + .linea-aviso {
  margin-top: var(--esp-1, 4px);
}
.opcion .ayuda {
  padding-left: var(--wc-esp-6);
}
.claves {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
}
.ancho {
  grid-column: 1 / -1;
}
.lista {
  margin: 0;
  padding-left: var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
