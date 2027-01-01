<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { CheckmarkCircle, CloudUpload, Refresh, Warning, CloseOutline } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NIcon,
  NInput,
  NModal,
  NRadio,
  NRadioGroup,
  NSpin,
  NTree,
  useDialog,
  type TreeOption,
} from 'naive-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  AnalisisPublicacion,
  HallazgoPublicar,
  ResultadoPublicar,
  Sitio,
} from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useProyectos } from '../stores/proyectos';
import { arbolDeRutas, nombreRepoSugerido } from '../utilidades/publicarGithub';
import ConexionGithub from './ConexionGithub.vue';

/**
 * «Publicar en GitHub» (P5). Revisa el proyecto (secretos, respaldos, volcados), deja elegir los
 * archivos del primer commit y el `.gitignore`, pide confirmación (y una segunda para hacerlo
 * público) y publica con un push normal. El núcleo vuelve a comprobarlo todo antes de subir.
 */
const props = defineProps<{ sitio: Sitio }>();
const visible = defineModel<boolean>('show', { required: true });
const emit = defineEmits<{ publicado: [r: ResultadoPublicar] }>();

const t = textos.github.publicar;
const proyectos = useProyectos();
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

type Paso = 'revisar' | 'confirmar' | 'publicando' | 'hecho';
const paso = ref<Paso>('revisar');
const analisis = ref<AnalisisPublicacion | null>(null);
const error = ref<string | null>(null);
const nombre = ref('');
const visibilidad = ref<'privado' | 'publico'>('privado');
const gitignore = ref<string | null>(null);
const elegidos = ref<string[]>([]);
const pasoNucleo = ref<'revisar' | 'preparar' | 'crear' | 'subir'>('revisar');
const resultado = ref<ResultadoPublicar | null>(null);

const conectado = computed(() => proyectos.conexion !== 'ninguna');
const nombreValido = computed(
  () =>
    /^[A-Za-z0-9._-]{1,100}$/.test(nombre.value) &&
    !/^\.+$/.test(nombre.value) &&
    !nombre.value.toLowerCase().endsWith('.git') &&
    !nombre.value.startsWith('-'),
);

async function analizar(): Promise<void> {
  error.value = null;
  const a = await ejecutar('analizar', () =>
    api().github.analizarPublicacion(props.sitio.id, gitignore.value),
  );
  if (!a) return;
  const conMotivo = new Set(a.hallazgos.map((h) => h.ruta));
  const anteriores = new Set(elegidos.value);
  const primera = analisis.value === null;
  analisis.value = a;
  if (gitignore.value === null) gitignore.value = a.gitignore.propuesto;
  // Primera vez: todo menos lo sospechoso. Después se respeta lo que el usuario eligió.
  elegidos.value = a.archivos
    .map((x) => x.ruta)
    .filter((r) => (primera ? !conMotivo.has(r) : anteriores.has(r) && !conMotivo.has(r)));
}

watch(visible, (v) => {
  if (!v) return;
  paso.value = 'revisar';
  analisis.value = null;
  resultado.value = null;
  error.value = null;
  gitignore.value = null;
  elegidos.value = [];
  visibilidad.value = 'privado';
  nombre.value = nombreRepoSugerido(props.sitio.carpeta);
  void ejecutar('conexion', () => proyectos.cargarConexion()).then(() => analizar());
});

let baja: (() => void) | null = api().on('github:publicar', (e) => {
  if (e.sitioId === props.sitio.id) pasoNucleo.value = e.paso;
});
onBeforeUnmount(() => {
  baja?.();
  baja = null;
});

const arbol = computed<TreeOption[]>(() =>
  arbolDeRutas(analisis.value?.archivos.map((a) => a.ruta) ?? []),
);
const seleccion = computed(() => new Set(elegidos.value));
/** Hallazgos que bloquean: los de archivos elegidos y los del historial. */
const bloqueos = computed<HallazgoPublicar[]>(() =>
  (analisis.value?.hallazgos ?? []).filter(
    (h) =>
      h.motivo === 'historial' || !analisis.value?.seleccionable || seleccion.value.has(h.ruta),
  ),
);
/** Archivos sospechosos que quedaron sin marcar: no bloquean, pero se dice por qué. */
const omitidos = computed<HallazgoPublicar[]>(() =>
  analisis.value?.seleccionable
    ? analisis.value.hallazgos.filter(
        (h) => h.motivo !== 'historial' && !seleccion.value.has(h.ruta),
      )
    : [],
);
/** Alto del árbol: el de sus filas, con tope (con muchas filas, desplazamiento virtual). */
const altoArbol = computed(() => {
  let n = 0;
  const contar = (l: TreeOption[]): void => {
    for (const x of l) {
      n++;
      if (x.children) contar(x.children);
    }
  };
  contar(arbol.value);
  return `${Math.min(260, Math.max(1, n) * 30 + 12)}px`;
});
const bloqueoEstado = computed(() => {
  const a = analisis.value;
  if (!a || a.estado === 'listo') return null;
  return a.estado === 'demasiados' ? t.bloqueos.demasiados(5000) : t.bloqueos[a.estado];
});
const archivosFinales = computed(() => {
  const a = analisis.value;
  if (!a) return [];
  const base = a.seleccionable ? [...elegidos.value].sort() : a.archivos.map((x) => x.ruta);
  return a.gitignore.propuesto !== null && a.seleccionable && !base.includes('.gitignore')
    ? ['.gitignore', ...base]
    : base;
});
const puedeSeguir = computed(
  () =>
    conectado.value &&
    !!analisis.value &&
    analisis.value.estado === 'listo' &&
    nombreValido.value &&
    bloqueos.value.length === 0 &&
    (!analisis.value.seleccionable || elegidos.value.length > 0) &&
    !ocupado('analizar'),
);

function textoHallazgo(h: HallazgoPublicar): string {
  const partes = [t.motivos[h.motivo]];
  if (h.detalle) partes[0] = t.detectores[h.detalle] ?? partes[0]!;
  if (h.linea) partes.push(t.linea(h.linea));
  return partes.join(' · ');
}

function quitarDeLaSeleccion(ruta: string): void {
  elegidos.value = elegidos.value.filter((r) => r !== ruta);
}

/** Público pide una confirmación clara; si no, queda privado. */
function cambiarVisibilidad(v: string): void {
  if (v !== 'publico') {
    visibilidad.value = 'privado';
    return;
  }
  dialog.warning({
    title: t.publicoTitulo,
    content: t.publicoTexto,
    positiveText: t.publicoSi,
    negativeText: t.publicoNo,
    onPositiveClick: () => {
      visibilidad.value = 'publico';
    },
    onNegativeClick: () => {
      visibilidad.value = 'privado';
    },
  });
}

async function publicar(): Promise<void> {
  const a = analisis.value;
  if (!a) return;
  paso.value = 'publicando';
  pasoNucleo.value = 'revisar';
  error.value = null;
  try {
    const r = await api().github.publicar(props.sitio.id, {
      nombre: nombre.value,
      visibilidad: visibilidad.value,
      confirmarPublico: visibilidad.value === 'publico',
      archivos: a.seleccionable ? [...elegidos.value] : [],
      gitignore: a.gitignore.existe ? null : gitignore.value,
    });
    resultado.value = r;
    paso.value = 'hecho';
    emit('publicado', r);
  } catch (e) {
    error.value = mensajeDeError(e);
    paso.value = 'confirmar';
  }
}

function abrir(): void {
  const u = resultado.value?.url;
  if (u?.startsWith('https://github.com/')) void ejecutar('abrir', () => api().sistema.abrirUrl(u));
}
</script>

<template>
  <NModal
    v-model:show="visible"
    preset="card"
    :title="t.titulo"
    :style="{ width: '760px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="paso !== 'publicando'"
    :closable="paso !== 'publicando'"
    :close-on-esc="paso !== 'publicando'"
    :auto-focus="false"
    data-testid="publicar-github-dialogo"
  >
    <div class="publicar">
      <ErrorConAyuda
        v-if="error"
        :mensaje="error"
        :herramienta="t.titulo"
        closable
        @close="error = null"
      />

      <!-- 1. Revisar: conexión, nombre, visibilidad, .gitignore y archivos. -->
      <template v-if="paso === 'revisar'">
        <p class="nota">{{ t.intro }}</p>
        <template v-if="!conectado">
          <p class="nota fuerte">{{ t.conectarPrimero }}</p>
          <ConexionGithub @cambio="analizar" />
        </template>

        <div class="rejilla">
          <label class="campo">
            <span>{{ t.nombre }}</span>
            <NInput
              v-model:value="nombre"
              size="small"
              class="mono"
              :status="nombre && !nombreValido ? 'error' : undefined"
              :input-props="{ spellcheck: false, autocomplete: 'off' }"
              data-testid="nombre-repo"
            />
            <small class="nota">{{ t.nombreAyuda }}</small>
          </label>
          <div class="campo">
            <span>{{ t.visibilidad }}</span>
            <NRadioGroup
              :value="visibilidad"
              name="visibilidad"
              data-testid="visibilidad"
              @update:value="cambiarVisibilidad"
            >
              <div class="opciones">
                <NRadio value="privado">
                  <strong>{{ t.privado }}</strong>
                  <small class="nota bloque">{{ t.privadoAyuda }}</small>
                </NRadio>
                <NRadio value="publico">
                  <strong>{{ t.publico }}</strong>
                  <small class="nota bloque">{{ t.publicoAyuda }}</small>
                </NRadio>
              </div>
            </NRadioGroup>
          </div>
        </div>

        <div v-if="ocupado('analizar') && !analisis" class="cargando">
          <NSpin :size="16" /> {{ t.revisando }}
        </div>
        <template v-else-if="analisis">
          <NAlert v-if="bloqueoEstado" type="warning" :show-icon="true">{{ bloqueoEstado }}</NAlert>

          <NAlert
            v-if="bloqueos.length"
            type="error"
            :title="t.hallazgosTitulo"
            data-testid="hallazgos"
          >
            <template #icon
              ><NIcon><Warning /></NIcon
            ></template>
            <p class="nota">
              {{
                bloqueos.some((h) => h.motivo === 'historial')
                  ? t.hallazgosHistorial
                  : t.hallazgosTexto
              }}
            </p>
            <ul class="hallazgos">
              <li v-for="h in bloqueos" :key="`${h.ruta}:${h.linea ?? 0}:${h.motivo}`">
                <code>{{ h.ruta }}</code>
                <span>{{ textoHallazgo(h) }}</span>
                <NButton
                  v-if="analisis.seleccionable && h.motivo !== 'historial'"
                  type="error"
                  size="tiny"
                  ghost
                  @click="quitarDeLaSeleccion(h.ruta)"
                  ><template #icon
                    ><NIcon><CloseOutline /></NIcon></template
                  >{{ textos.acciones.quitar }}</NButton
                >
              </li>
            </ul>
          </NAlert>

          <NAlert
            v-if="omitidos.length"
            type="warning"
            :title="t.omitidosTitulo"
            data-testid="omitidos"
          >
            <p class="nota">{{ t.omitidosTexto }}</p>
            <ul class="hallazgos">
              <li v-for="h in omitidos" :key="`${h.ruta}:${h.linea ?? 0}:${h.motivo}`">
                <code>{{ h.ruta }}</code>
                <span>{{ textoHallazgo(h) }}</span>
              </li>
            </ul>
          </NAlert>

          <section
            v-if="analisis.gitignore.propuesto !== null && analisis.seleccionable"
            class="bloque-ignore"
          >
            <h4>{{ t.gitignoreTitulo }}</h4>
            <p class="nota">{{ t.gitignoreAyuda }}</p>
            <NInput
              v-model:value="gitignore"
              type="textarea"
              class="mono"
              :autosize="{ minRows: 4, maxRows: 10 }"
              :input-props="{ spellcheck: false }"
              data-testid="gitignore"
            />
          </section>

          <section v-if="analisis.estado === 'listo'" class="archivos">
            <div class="archivos-cabecera">
              <h4>{{ t.archivosTitulo }}</h4>
              <span v-if="analisis.seleccionable" class="nota">{{
                t.elegidos(elegidos.length, analisis.archivos.length)
              }}</span>
              <span class="espacio" />
              <template v-if="analisis.seleccionable">
                <NButton
                  type="primary"
                  size="tiny"
                  ghost
                  @click="elegidos = analisis.archivos.map((a) => a.ruta)"
                  >{{ t.elegirTodo }}</NButton
                >
                <NButton type="error" size="tiny" ghost @click="elegidos = []"
                  ><template #icon
                    ><NIcon><CloseOutline /></NIcon></template
                  >{{ t.quitarTodo }}</NButton
                >
              </template>
              <NButton
                size="tiny"
                type="info"
                ghost
                :loading="ocupado('analizar')"
                @click="analizar"
              >
                <template #icon
                  ><NIcon><Refresh /></NIcon
                ></template>
                {{ t.revisar }}
              </NButton>
            </div>
            <p v-if="!analisis.seleccionable" class="nota">{{ t.conHistorial }}</p>
            <NTree
              class="arbol"
              :data="arbol"
              block-line
              :checkable="analisis.seleccionable"
              cascade
              check-strategy="child"
              :checked-keys="elegidos"
              :default-expand-all="analisis.archivos.length <= 200"
              virtual-scroll
              :style="{ height: altoArbol }"
              data-testid="arbol-archivos"
              @update:checked-keys="
                (k: Array<string | number>) =>
                  (elegidos = k.map(String).filter((x) => !x.endsWith('/')))
              "
            />
          </section>
        </template>
      </template>

      <!-- 2. Confirmar: resumen y lista final. -->
      <template v-else-if="paso === 'confirmar'">
        <h4>{{ t.confirmarTitulo }}</h4>
        <p>
          <strong>{{ t.resumenRepo(nombre, t.visibilidades[visibilidad]) }}</strong>
        </p>
        <NAlert v-if="visibilidad === 'publico'" type="warning" :show-icon="true">{{
          t.publicoAyuda
        }}</NAlert>
        <p class="nota">{{ t.resumenArchivos(archivosFinales.length) }}</p>
        <ul class="final" data-testid="lista-final">
          <li v-for="r in archivosFinales" :key="r">
            <code>{{ r }}</code>
          </li>
        </ul>
        <p class="nota">{{ t.resumenPush(analisis?.rama ?? 'main') }}</p>
      </template>

      <!-- 3. Publicando. -->
      <div v-else-if="paso === 'publicando'" class="cargando grande" aria-live="polite">
        <NSpin :size="20" /> {{ t.pasos[pasoNucleo] }}
      </div>

      <!-- 4. Hecho. -->
      <div v-else-if="paso === 'hecho' && resultado" class="hecho" role="status">
        <NIcon :size="36" class="ok"><CheckmarkCircle /></NIcon>
        <h4>{{ t.hecho }}</h4>
        <p class="nota">{{ t.hechoTexto(resultado.url) }}</p>
      </div>
    </div>

    <template #footer>
      <div class="pie">
        <template v-if="paso === 'revisar'">
          <NButton ghost @click="visible = false">{{ textos.acciones.cancelar }}</NButton>
          <NButton
            type="primary"
            :disabled="!puedeSeguir"
            data-testid="siguiente"
            @click="paso = 'confirmar'"
            >{{ t.siguiente }}</NButton
          >
        </template>
        <template v-else-if="paso === 'confirmar'">
          <NButton ghost @click="paso = 'revisar'">{{ t.volver }}</NButton>
          <NButton type="primary" data-testid="publicar-ahora" @click="publicar">
            <template #icon
              ><NIcon><CloudUpload /></NIcon
            ></template>
            {{ t.publicarAhora }}
          </NButton>
        </template>
        <template v-else-if="paso === 'hecho'">
          <NButton ghost @click="visible = false">{{ textos.acciones.cerrar }}</NButton>
          <NButton type="primary" @click="abrir">{{ t.abrir }}</NButton>
        </template>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.publicar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
h4 {
  margin: 0;
  font-size: var(--wc-texto-md);
}
p {
  margin: 0;
}
.nota {
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.nota.fuerte {
  opacity: 1;
  font-weight: 600;
}
.bloque {
  display: block;
}
.mono {
  font-family: var(--fuente-mono);
}
.rejilla {
  display: grid;
  grid-template-columns: minmax(180px, 1fr) 1.4fr;
  gap: var(--wc-esp-3);
}
@media (max-width: 640px) {
  .rejilla {
    grid-template-columns: 1fr;
  }
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
}
.opciones {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.cargando {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.cargando.grande {
  justify-content: center;
  padding: var(--wc-esp-6) 0;
  font-size: var(--wc-texto-md);
}
.hallazgos {
  margin: var(--wc-esp-1) 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-height: 180px;
  overflow: auto;
}
.hallazgos li {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.bloque-ignore {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.archivos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.archivos-cabecera {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.espacio {
  flex: 1;
}
.arbol {
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  padding: var(--wc-esp-1);
}
.final {
  margin: 0;
  padding: var(--wc-esp-2);
  list-style: none;
  max-height: 240px;
  overflow: auto;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  font-size: var(--wc-texto-sm);
}
.hecho {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-4) 0;
  text-align: center;
}
.ok {
  color: var(--texto-ok);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
