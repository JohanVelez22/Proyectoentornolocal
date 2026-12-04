<script setup lang="ts">
import {
  CloudDownload,
  CloudUpload,
  GitBranch,
  GitNetwork,
  LogoGithub,
  Sparkles,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NModal,
  NSpin,
  NTag,
  NTooltip,
  useMessage,
} from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type {
  EstadoGit,
  PasoReceta as DefPaso,
  PreviaTraer,
  ResultadoTraer,
  Sitio,
} from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { useProyectos } from '../stores/proyectos';
import { etiquetaPaso, pasosSugeridos, urlWebRemoto } from '../utilidades/proyectos';
import DialogoCommitIa from './DialogoCommitIa.vue';
import PublicarGithub from './PublicarGithub.vue';
import RepositorioProyecto from './RepositorioProyecto.vue';
import PasoReceta from './PasoReceta.vue';

/** Rama, cambios locales, "Traer cambios" (con los pasos sugeridos) y el enlace al remoto. */
const props = defineProps<{ sitio: Sitio }>();

const t = textos.proyectos.git;
const ta = textos.github.actualizar;
const tr = textos.github.repositorio;
const tp = textos.github.publicar;
const tt = textos.proyectos.tarjeta;
const proyectos = useProyectos();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoGit | null>(null);
/** La carpeta no es un repositorio: se sugiere publicarla en GitHub. */
const sinRepositorio = ref(false);
const verRepositorio = ref(false);
const publicar = ref(false);
/** Vista previa de «Traer cambios» (null mientras se consulta el remoto). */
const previa = ref<PreviaTraer | null>(null);
const verPrevia = ref(false);
const sugeridos = ref<{ paso: DefPaso; activo: boolean }[] | null>(null);
/** Muestra el avance de la corrida suelta de los pasos sugeridos. */
const verCorrida = ref(false);
const corrida = computed(() => proyectos.suelta(props.sitio.id));
const traido = ref<ResultadoTraer | null>(null);
/** "Sugerir commit": mensaje con IA y commit solo de lo preparado. */
const commitIa = ref(false);

async function cargar(): Promise<void> {
  try {
    estado.value = await api().git.estado(props.sitio.id);
    sinRepositorio.value = false;
  } catch (e) {
    // La carpeta no es un repositorio de Git (o git no está): solo se sugiere publicarla.
    estado.value = null;
    sinRepositorio.value = (e as { codigo?: unknown } | null)?.codigo === 'git.no_repositorio';
  }
}
onMounted(() => void cargar());
watch(
  () => props.sitio.carpeta,
  () => void cargar(),
);

const remotoWeb = computed(() => urlWebRemoto(estado.value?.remoto ?? props.sitio.git?.remoto));

/** «Traer cambios»: primero la vista previa (fetch y commits entrantes, sin avanzar nada). */
async function traer(): Promise<void> {
  previa.value = null;
  verPrevia.value = true;
  const p = await ejecutar('previa', () => api().git.previaTraer(props.sitio.id));
  if (!p) {
    verPrevia.value = false;
    return;
  }
  previa.value = p;
}

/** Avanza exactamente hasta lo revisado (avance rápido; nunca fuerza nada). */
async function confirmarTraer(): Promise<void> {
  const destino = previa.value?.destino ?? undefined;
  const r = await ejecutar('traer', () => api().git.traerCambios(props.sitio.id, destino));
  verPrevia.value = false;
  await cargar();
  if (!r) return;
  if (!r.actualizado) {
    message.info(t.alDia);
    return;
  }
  const guardada = await proyectos
    .cargarReceta(props.sitio.id)
    .then((e) => e.pasos as DefPaso[])
    .catch(() => [] as DefPaso[]);
  traido.value = r;
  sugeridos.value = pasosSugeridos(r, guardada).map((paso) => ({ paso, activo: true }));
}

// "Traer cambios" pedido desde la paleta de comandos para este proyecto.
watch(
  () => solicitudes.traerCambios,
  (id) => {
    if (id !== props.sitio.id) return;
    solicitudes.traerCambios = null;
    if (!ocupado('traer')) void traer();
  },
  { immediate: true },
);

function ejecutarSugeridos(): void {
  const receta = (sugeridos.value ?? []).filter((p) => p.activo).map((p) => p.paso);
  sugeridos.value = null;
  if (!receta.length) return;
  // Corrida suelta: no reemplaza la receta guardada (Reintentar y Reinstalar siguen igual).
  verCorrida.value = true;
  proyectos.ejecutarSuelta(props.sitio.id, receta).catch((e: unknown) => {
    message.error(mensajeDeError(e));
  });
}

function abrirRemoto(): void {
  const u = remotoWeb.value;
  if (u) void ejecutar('remoto', () => api().sistema.abrirUrl(u));
}
</script>

<template>
  <div v-if="estado" class="git">
    <NTag size="small" :bordered="false" class="rama">
      <template #icon
        ><NIcon><GitBranch /></NIcon
      ></template>
      {{ estado.rama ? t.rama(estado.rama) : t.sinRama }}
    </NTag>
    <span class="dato" :class="{ aviso: estado.cambiosLocales > 0 }">
      {{ estado.cambiosLocales ? t.cambios(estado.cambiosLocales) : t.limpio }}
    </span>
    <span v-if="estado.atras" class="dato">· {{ t.atras(estado.atras) }}</span>
    <span v-if="estado.adelante" class="dato">· {{ t.adelante(estado.adelante) }}</span>
    <span class="espacio" />
    <NTooltip v-if="estado.cambiosLocales > 0">
      <template #trigger>
        <NButton size="tiny" secondary @click="commitIa = true">
          <template #icon
            ><NIcon><Sparkles /></NIcon
          ></template>
          {{ t.commitIa.boton }}
        </NButton>
      </template>
      {{ t.commitIa.ayuda }}
    </NTooltip>
    <NTooltip>
      <template #trigger>
        <NButton size="tiny" secondary :loading="ocupado('traer')" @click="traer">
          <template #icon
            ><NIcon><CloudDownload /></NIcon
          ></template>
          {{ t.traer }}
        </NButton>
      </template>
      {{ t.traerAyuda }}
    </NTooltip>
    <NTooltip v-if="remotoWeb">
      <template #trigger>
        <NButton size="tiny" secondary :aria-label="tt.abrirRemoto(remotoWeb)" @click="abrirRemoto">
          <template #icon
            ><NIcon><LogoGithub /></NIcon
          ></template>
          {{ tt.github }}
        </NButton>
      </template>
      {{ remotoWeb }}
    </NTooltip>

    <NTooltip>
      <template #trigger>
        <NButton size="tiny" secondary data-testid="ver-repositorio" @click="verRepositorio = true">
          <template #icon
            ><NIcon><GitNetwork /></NIcon
          ></template>
          {{ tr.boton }}
        </NButton>
      </template>
      {{ tr.botonAyuda }}
    </NTooltip>
    <NButton
      v-if="!estado.remoto"
      size="tiny"
      secondary
      data-testid="publicar-github"
      @click="publicar = true"
    >
      <template #icon
        ><NIcon><CloudUpload /></NIcon
      ></template>
      {{ tp.boton }}
    </NButton>

    <DialogoCommitIa v-model:show="commitIa" :sitio="sitio" @hecho="cargar" />
    <RepositorioProyecto v-model:show="verRepositorio" :sitio="sitio" />

    <NModal
      v-model:show="verPrevia"
      preset="card"
      :title="ta.titulo"
      :style="{ width: '600px', maxWidth: 'calc(100vw - 32px)' }"
      :auto-focus="false"
      data-testid="previa-traer"
    >
      <div v-if="!previa" class="cargando"><NSpin :size="16" /> {{ ta.comprobando }}</div>
      <template v-else>
        <NAlert
          v-if="previa.estado === 'al_dia'"
          type="success"
          :show-icon="true"
          :bordered="false"
        >
          {{ ta.alDia(previa.upstream ?? 'origin') }}
        </NAlert>
        <template v-else-if="previa.estado === 'avance'">
          <p class="nota">{{ ta.avance(previa.atras, previa.upstream ?? 'origin') }}</p>
          <ol class="entrantes">
            <li v-for="c in previa.entrantes" :key="c.id">
              <code>{{ c.corto }}</code>
              <span class="asunto">{{ c.asunto }}</span>
              <span class="dato">{{ c.autor }}</span>
            </li>
          </ol>
          <p v-if="previa.atras > previa.entrantes.length" class="nota">
            {{ ta.yMas(previa.atras - previa.entrantes.length) }}
          </p>
        </template>
        <NAlert v-else type="warning" :show-icon="true" :bordered="false">
          {{
            previa.estado === 'divergida'
              ? ta.divergida(previa.adelante, previa.atras)
              : previa.estado === 'cambios_locales'
                ? ta.cambiosLocales(previa.cambiosLocales)
                : previa.estado === 'sin_upstream'
                  ? ta.sinUpstream
                  : ta.sinRama
          }}
        </NAlert>
        <ol v-if="previa.estado !== 'avance' && previa.entrantes.length" class="entrantes">
          <li v-for="c in previa.entrantes" :key="c.id">
            <code>{{ c.corto }}</code>
            <span class="asunto">{{ c.asunto }}</span>
            <span class="dato">{{ c.autor }}</span>
          </li>
        </ol>
        <p class="nota">{{ ta.nota }}</p>
      </template>
      <template #footer>
        <div class="pie">
          <NButton secondary @click="verPrevia = false">{{ textos.acciones.cerrar }}</NButton>
          <NButton
            v-if="previa?.estado === 'avance'"
            type="primary"
            :loading="ocupado('traer')"
            data-testid="confirmar-traer"
            @click="confirmarTraer"
          >
            {{ ta.traer(previa.atras) }}
          </NButton>
        </div>
      </template>
    </NModal>

    <NModal
      :show="sugeridos !== null"
      preset="dialog"
      :title="t.sugeridosTitulo"
      :positive-text="sugeridos?.length ? t.ejecutarSugeridos : textos.acciones.cerrar"
      :negative-text="sugeridos?.length ? t.ahoraNo : undefined"
      :positive-button-props="{ disabled: !!sugeridos?.length && !sitio.confiado }"
      :auto-focus="false"
      @positive-click="ejecutarSugeridos"
      @negative-click="sugeridos = null"
      @update:show="(v: boolean) => !v && (sugeridos = null)"
    >
      <p v-if="traido?.cambios.migraciones.length" class="nota">
        {{ t.migracionesNuevas(traido.cambios.migraciones.length) }}
      </p>
      <template v-if="sugeridos?.length">
        <p class="nota">{{ t.sugeridosTexto }}</p>
        <p v-if="!sitio.confiado" class="nota aviso">{{ tt.sinConfianza }}</p>
        <div class="sugeridos">
          <NCheckbox
            v-for="(s, i) in sugeridos"
            :key="s.paso.id"
            :checked="s.activo"
            @update:checked="(v: boolean) => sugeridos && (sugeridos[i]!.activo = v)"
          >
            {{ etiquetaPaso(s.paso) }}
          </NCheckbox>
        </div>
      </template>
      <p v-else class="nota">{{ t.sugeridosNinguno }}</p>
    </NModal>

    <NModal
      :show="verCorrida && !!corrida"
      preset="card"
      :title="t.corridaTitulo"
      :style="{ width: '640px', maxWidth: 'calc(100vw - 32px)' }"
      :auto-focus="false"
      @update:show="(v: boolean) => !v && (verCorrida = false)"
    >
      <p class="nota">
        {{ textos.proyectos.estadoReceta[corrida?.estado ?? 'corriendo'] }} · {{ t.corridaAyuda }}
      </p>
      <ol class="corrida">
        <PasoReceta v-for="p in corrida?.pasos ?? []" :key="p.id" :paso="p" />
      </ol>
      <template #footer>
        <div class="pie">
          <NButton secondary @click="verCorrida = false">{{ textos.acciones.cerrar }}</NButton>
        </div>
      </template>
    </NModal>
    <PublicarGithub v-model:show="publicar" :sitio="sitio" @publicado="cargar" />
  </div>
  <div v-else-if="sinRepositorio" class="git sugerencia" data-testid="sugerir-publicar">
    <NIcon :size="16" aria-hidden="true"><LogoGithub /></NIcon>
    <span class="dato">{{ tp.sugerencia }}</span>
    <span class="espacio" />
    <NButton size="tiny" secondary @click="publicar = true">
      <template #icon
        ><NIcon><CloudUpload /></NIcon
      ></template>
      {{ tp.boton }}
    </NButton>
    <PublicarGithub v-model:show="publicar" :sitio="sitio" @publicado="cargar" />
  </div>
</template>

<style scoped>
.git {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 8px;
  font-size: 12.5px;
}
.rama {
  font-family: var(--fuente-mono);
}
.dato {
  opacity: 0.75;
}
.dato.aviso {
  color: var(--texto-aviso);
  opacity: 1;
}
.espacio {
  flex: 1;
}
.nota {
  margin: 4px 0 8px;
  font-size: 12.5px;
  opacity: 0.8;
}
.nota.aviso {
  color: var(--texto-aviso);
}
.corrida {
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.cargando {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 0;
}
.entrantes {
  margin: var(--wc-esp-2) 0;
  padding: 0;
  list-style: none;
  max-height: 40vh;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: var(--wc-texto-xs);
}
.entrantes li {
  display: flex;
  gap: 8px;
  align-items: baseline;
}
.entrantes .asunto {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sugeridos {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
</style>
