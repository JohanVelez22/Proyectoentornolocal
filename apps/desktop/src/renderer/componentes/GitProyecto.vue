<script setup lang="ts">
import {
  CloudDownload,
  CloudUpload,
  GitBranch,
  GitNetwork,
  LogoGithub,
  NotificationsOutline,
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
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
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
import { useSubirGit } from '../composables/useSubirGit';
import { formatearFecha, textos } from '../i18n';
import { useProyectos } from '../stores/proyectos';
import { etiquetaPaso, pasosSugeridos, urlWebRemoto } from '../utilidades/proyectos';
import ConfiarProyecto from './ConfiarProyecto.vue';
import DialogoCommitIa from './DialogoCommitIa.vue';
import PublicarGithub from './PublicarGithub.vue';
import RepositorioProyecto, { type PestanaRepositorio } from './RepositorioProyecto.vue';
import PasoReceta from './PasoReceta.vue';
import UnirGit from './UnirGit.vue';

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
/**
 * git se niega a leer el repositorio porque el proyecto no es de confianza (trae configuración
 * propia o submódulos): el mensaje del núcleo. Antes la fila desaparecía sin decir por qué.
 */
const bloqueo = ref<string | null>(null);
const CODIGOS_BLOQUEO = ['git.config_no_confiable', 'git.submodulos_no_confiable'];
const verRepositorio = ref(false);
/** Pestaña con la que se abre el panel del repositorio. */
const pestanaRepo = ref<PestanaRepositorio>('grafo');
/** Novedades del remoto sin atender: commits entrantes más lo no leído de GitHub (P11). */
const novedades = ref(0);
const tn = textos.p11d.git;

function abrirRepositorio(p: PestanaRepositorio): void {
  pestanaRepo.value = p;
  verRepositorio.value = true;
}

const tg = textos.r21.gitTarjeta;
/** Cuándo se miró el remoto por última vez (ms), y si entonces respondió. */
const comprobado = ref<number | null>(null);
/** Se vuelve a mirar el remoto si lo último que se sabe es más viejo que esto. */
const VIGENCIA_MS = 10 * 60_000;
let mirando = false;
let intento = 0;

/** Subir desde la tarjeta: si algo quedó fuera por seguridad, el panel lo enseña. */
const subida = useSubirGit(
  () => props.sitio.id,
  async (r) => {
    await cargar();
    if (r.estado === 'bloqueado') abrirRepositorio('cambios');
    // Hay commits en los dos lados: se sigue desde aquí, sin mandar a otro botón.
    if (r.estado === 'traer_primero') void traer();
  },
);

/**
 * Al abrir los detalles o volver a la ventana se pregunta al remoto (`git fetch`: no toca los
 * archivos), para no decir «al día» con un dato viejo. Respeta el interruptor de Ajustes.
 */
async function mirarRemoto(revisado: number): Promise<void> {
  if (mirando || !props.sitio.confiado || Date.now() - Math.max(revisado, intento) < VIGENCIA_MS)
    return;
  mirando = true;
  intento = Date.now();
  try {
    // Al terminar llega `remotos:cambio`, que vuelve a leer el estado.
    if ((await api().remotos.estado()).activo) await api().remotos.novedades(props.sitio.id, true);
  } catch {
    // Sin red: se queda lo último que se supo, con su hora.
  } finally {
    mirando = false;
  }
}

/** Solo lee lo que ya vio el vigilante: no consulta el remoto ni GitHub. */
async function cargarNovedades(): Promise<void> {
  try {
    const n = await api().remotos.novedades(props.sitio.id);
    novedades.value = (n.repo?.commits ?? 0) + n.github.sinLeer;
    const bien = n.repo?.estado === 'al_dia' || n.repo?.estado === 'cambios';
    comprobado.value = bien ? n.repo!.revisado : null;
    if (estado.value?.remoto) void mirarRemoto(n.repo?.revisado ?? 0);
  } catch {
    novedades.value = 0;
  }
}
let bajaRemotos: (() => void) | null = null;
onMounted(() => {
  // Tras mirar el remoto cambian también «por traer» y «por subir», no solo las novedades.
  bajaRemotos = api().on('remotos:cambio', () => void cargar());
  window.addEventListener('focus', alVolver);
});
onBeforeUnmount(() => {
  bajaRemotos?.();
  window.removeEventListener('focus', alVolver);
});
/** Al volver del editor o de la terminal: los commits y cambios hechos fuera se ven al momento. */
const alVolver = (): void => void cargar();
const publicar = ref(false);
/** Vista previa de «Traer cambios» (null mientras se consulta el remoto). */
const previa = ref<PreviaTraer | null>(null);
const verPrevia = ref(false);
/** Los dos lados avanzaron: unirlos, con elección donde choquen. */
const verUnir = ref(false);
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
    bloqueo.value = null;
    void cargarNovedades();
  } catch (e) {
    // La carpeta no es un repositorio de Git (o git no está): solo se sugiere publicarla.
    estado.value = null;
    const codigo = (e as { codigo?: unknown } | null)?.codigo;
    sinRepositorio.value = codigo === 'git.no_repositorio';
    bloqueo.value =
      typeof codigo === 'string' && CODIGOS_BLOQUEO.includes(codigo) ? mensajeDeError(e) : null;
  }
}
onMounted(() => void cargar());
// También al cambiar la confianza (se puede marcar desde otro panel): git ya lee el repositorio.
watch(
  () => [props.sitio.carpeta, props.sitio.confiado],
  () => void cargar(),
);

const remotoWeb = computed(() => urlWebRemoto(estado.value?.remoto ?? props.sitio.git?.remoto));
/** El botón dice a dónde lleva (GitHub, GitLab…): «Repositorio» se confundía con «Ver repositorio». */
const NOMBRE_REMOTO: Record<string, string> = {
  'github.com': 'GitHub',
  'gitlab.com': 'GitLab',
  'bitbucket.org': 'Bitbucket',
  'codeberg.org': 'Codeberg',
};
const nombreRemoto = computed(() => {
  const anfitrion = remotoWeb.value ? new URL(remotoWeb.value).hostname : '';
  return NOMBRE_REMOTO[anfitrion] ?? (anfitrion || tt.github);
});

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
  // El panel de novedades deja de ofrecer lo que ya se trajo.
  void api()
    .remotos.novedades(props.sitio.id, true)
    .catch(() => undefined);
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

// «Ver en Git» de un aviso: abre el panel del repositorio de este proyecto en «Novedades».
watch(
  [() => solicitudes.verNovedades, estado],
  ([id, e]) => {
    if (id !== props.sitio.id || !e) return;
    solicitudes.verNovedades = null;
    abrirRepositorio('novedades');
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

function aUnir(): void {
  verPrevia.value = false;
  verUnir.value = true;
}
function aGuardar(): void {
  verPrevia.value = false;
  abrirRepositorio('cambios');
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
    <span v-if="estado.atras" class="dato aviso">· {{ t.atras(estado.atras) }}</span>
    <span v-if="estado.adelante" class="dato aviso">· {{ t.adelante(estado.adelante) }}</span>
    <span
      v-if="estado.remoto && comprobado && !estado.atras && !estado.adelante"
      class="dato ok"
      data-testid="git-al-dia"
      :title="
        tg.comprobado(
          formatearFecha(comprobado, {
            dateStyle: 'short',
            timeStyle: 'short',
          }),
        )
      "
      >· {{ tg.alDia }}</span
    >
    <span class="espacio" />
    <NTooltip v-if="estado.cambiosLocales > 0">
      <template #trigger>
        <NButton size="tiny" type="success" ghost @click="commitIa = true">
          <template #icon
            ><NIcon><Sparkles /></NIcon
          ></template>
          {{ t.commitIa.boton }}
        </NButton>
      </template>
      {{ t.commitIa.ayuda }}
    </NTooltip>
    <NTooltip v-if="estado.cambiosLocales > 0">
      <template #trigger>
        <NButton
          size="tiny"
          type="primary"
          ghost
          data-testid="guardar-subir"
          @click="abrirRepositorio('cambios')"
        >
          <template #icon
            ><NIcon><CloudUpload /></NIcon
          ></template>
          {{ tg.guardarSubir }}
        </NButton>
      </template>
      {{ tg.guardarSubirAyuda }}
    </NTooltip>
    <NButton
      v-if="estado.remoto && estado.adelante > 0"
      size="tiny"
      type="success"
      ghost
      :loading="subida.subiendo()"
      data-testid="tarjeta-subir"
      @click="subida.pedirSubir(estado.rama)"
    >
      <template #icon
        ><NIcon><CloudUpload /></NIcon
      ></template>
      {{ textos.r19.gitRepo.subir }} · {{ estado.adelante }}
    </NButton>
    <NTooltip>
      <template #trigger>
        <NButton
          size="tiny"
          :type="estado.atras ? 'warning' : 'info'"
          ghost
          :loading="ocupado('traer')"
          @click="traer"
        >
          <template #icon
            ><NIcon><CloudDownload /></NIcon
          ></template>
          {{ estado.atras ? `${t.traer} · ${estado.atras}` : t.traer }}
        </NButton>
      </template>
      {{ tg.traerAyuda }}
    </NTooltip>
    <NTooltip v-if="remotoWeb">
      <template #trigger>
        <NButton
          size="tiny"
          type="primary"
          ghost
          :aria-label="tt.abrirRemoto(remotoWeb)"
          @click="abrirRemoto"
        >
          <template #icon
            ><NIcon><LogoGithub /></NIcon
          ></template>
          {{ nombreRemoto }}
        </NButton>
      </template>
      {{ remotoWeb }}
    </NTooltip>

    <NTooltip>
      <template #trigger>
        <NButton
          size="tiny"
          type="info"
          ghost
          data-testid="ver-repositorio"
          @click="abrirRepositorio(estado.cambiosLocales ? 'cambios' : 'grafo')"
        >
          <template #icon
            ><NIcon><GitNetwork /></NIcon
          ></template>
          {{ tr.boton }}
        </NButton>
      </template>
      {{ textos.r19.gitRepo.botonAyuda }}
    </NTooltip>
    <NTooltip v-if="estado.remoto">
      <template #trigger>
        <NButton
          size="tiny"
          ghost
          :type="novedades > 0 ? 'warning' : 'default'"
          data-testid="ver-novedades"
          @click="abrirRepositorio('novedades')"
        >
          <template #icon
            ><NIcon><NotificationsOutline /></NIcon
          ></template>
          {{ novedades > 0 ? tn.boton(novedades) : tn.pestana }}
        </NButton>
      </template>
      {{ tn.botonAyuda }}
    </NTooltip>
    <NButton
      v-if="!estado.remoto"
      size="tiny"
      type="primary"
      ghost
      data-testid="publicar-github"
      @click="publicar = true"
    >
      <template #icon
        ><NIcon><CloudUpload /></NIcon
      ></template>
      {{ tp.boton }}
    </NButton>

    <!-- En un proyecto no confiado git no ejecuta hooks ni filtros: se dice, con cómo cambiarlo. -->
    <ConfiarProyecto
      v-if="!sitio.confiado"
      class="fila-confianza"
      :sitio-id="sitio.id"
      :texto="textos.p11c.confianza.gitApagado"
      @confiado="cargar"
    />

    <DialogoCommitIa v-model:show="commitIa" :sitio="sitio" @hecho="cargar" />
    <RepositorioProyecto
      v-model:show="verRepositorio"
      :sitio="sitio"
      :inicio="pestanaRepo"
      @traer="traer"
      @cambio="cargar"
    />

    <UnirGit v-model:show="verUnir" :sitio="sitio" @unido="cargar" @guardar="aGuardar" />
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
        <NAlert v-if="previa.estado === 'al_dia'" type="success" :show-icon="true">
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
        <NAlert v-else type="warning" :show-icon="true">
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
          <NButton ghost @click="verPrevia = false">{{ textos.acciones.cerrar }}</NButton>
          <NButton
            v-if="previa?.estado === 'cambios_locales'"
            type="success"
            ghost
            data-testid="previa-guardar"
            @click="aGuardar"
          >
            {{ tg.guardarSubir }}
          </NButton>
          <NButton
            v-if="previa?.estado === 'divergida'"
            type="info"
            ghost
            data-testid="previa-unir"
            @click="aUnir"
          >
            {{ tg.unir.abrir }}
          </NButton>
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
          <NButton ghost @click="verCorrida = false">{{ textos.acciones.cerrar }}</NButton>
        </div>
      </template>
    </NModal>
    <PublicarGithub v-model:show="publicar" :sitio="sitio" @publicado="cargar" />
  </div>
  <!-- git no lee el repositorio hasta que se confíe en el proyecto: se dice y se ofrece hacerlo aquí. -->
  <div v-else-if="bloqueo && !sitio.confiado" class="git" data-testid="git-bloqueado">
    <ConfiarProyecto
      class="fila-confianza"
      :sitio-id="sitio.id"
      :texto="bloqueo"
      @confiado="cargar"
    />
  </div>
  <div v-else-if="sinRepositorio" class="git sugerencia" data-testid="sugerir-publicar">
    <NIcon :size="16" aria-hidden="true"><LogoGithub /></NIcon>
    <span class="dato">{{ tp.sugerencia }}</span>
    <span class="espacio" />
    <NButton size="tiny" type="primary" ghost @click="publicar = true">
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
  gap: var(--wc-esp-2);
  /* El mismo alto de fila que el resto de la ficha (Preparación, Pruebas, PHP…). */
  min-height: var(--wc-esp-8);
  font-size: var(--wc-texto-sm);
}
.rama {
  font-family: var(--fuente-mono);
}
.dato {
  opacity: 0.75;
}
.dato.ok {
  color: var(--texto-ok);
  opacity: 1;
}
.dato.aviso {
  color: var(--texto-aviso);
  opacity: 1;
}
.fila-confianza {
  flex-basis: 100%;
}
.espacio {
  flex: 1;
}
.nota {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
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
  gap: var(--wc-esp-2);
}
.cargando {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) 0;
}
.entrantes {
  margin: var(--wc-esp-2) 0;
  padding: 0;
  list-style: none;
  max-height: 40vh;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.entrantes li {
  display: flex;
  gap: var(--wc-esp-2);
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
