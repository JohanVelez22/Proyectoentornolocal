<script setup lang="ts">
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { CloudDownload, Refresh, StarOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NSpin, NTag } from 'naive-ui';
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue';
import { routerKey } from 'vue-router';
import type { NovedadesRemoto, Sitio } from '../../shared/api';
import { api } from '../api';
import { solicitudes } from '../composables/solicitudes';
import { mensajeDeError } from '../composables/useAccion';
import { formatearFecha, textos } from '../i18n';
import ConexionGithub from './ConexionGithub.vue';
import ConfiarProyecto from './ConfiarProyecto.vue';

/**
 * Novedades del remoto de un proyecto (P11), dentro del panel de su repositorio: los commits que
 * hay en el remoto y aún no están aquí (autor, fecha y mensaje), con «Traer cambios», y, si el
 * remoto es de GitHub y la cuenta está conectada, los issues, los pull requests y los comentarios
 * nuevos, con su enlace y su marca de leído. Solo lectura: aquí no se escribe nada en GitHub.
 */
const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{ traer: [] }>();

const t = textos.p11d.git;
const datos = ref<NovedadesRemoto | null>(null);
const cargando = ref(false);
const error = ref<string | null>(null);
let baja: (() => void) | null = null;

async function cargar(actualizar = false): Promise<void> {
  if (cargando.value) return;
  cargando.value = true;
  error.value = null;
  try {
    datos.value = await api().remotos.novedades(props.sitio.id, actualizar);
  } catch (e) {
    error.value = `${t.errorAccion}: ${mensajeDeError(e)}`;
  } finally {
    cargando.value = false;
  }
}

onMounted(() => {
  // La primera vez se consulta el remoto; después basta lo que deja el vigilante.
  void cargar().then(() => {
    if (datos.value && datos.value.repo === null) void cargar(true);
  });
  baja = api().on('remotos:cambio', () => {
    if (!cargando.value) void cargar();
  });
});
onBeforeUnmount(() => baja?.());

const repo = computed(() => datos.value?.repo ?? null);
const github = computed(() => datos.value?.github ?? null);
const fecha = (v: string | number): string =>
  formatearFecha(typeof v === 'number' ? new Date(v).toISOString() : v, {
    dateStyle: 'short',
    timeStyle: 'short',
  });

const TIPO = { issue: 'tipoIssue', pr: 'tipoPr', comentario: 'tipoComentario' } as const;

async function accion(fn: () => Promise<void>): Promise<void> {
  error.value = null;
  try {
    await fn();
    await cargar();
  } catch (e) {
    error.value = `${t.errorAccion}: ${mensajeDeError(e)}`;
  }
}
/** Estrellas, ramas y versiones de este repositorio, en la herramienta GitHub. */
const router = inject(routerKey, null);
function verEnGithub(repositorio: string): void {
  solicitudes.repoGithub = repositorio;
  solicitudes.herramienta = 'github';
  void router?.push('/herramientas');
}
const abrir = (id: string): Promise<void> =>
  accion(() => api().remotos.abrirNovedad(props.sitio.id, id));
const marcar = (ids: string[] | null): Promise<void> =>
  accion(() => api().remotos.marcarLeidas(props.sitio.id, ids));
</script>

<template>
  <div class="novedades" data-testid="novedades-remoto">
    <div class="cabecera">
      <p class="nota">{{ t.descripcion }}</p>
      <NButton
        size="small"
        type="info"
        ghost
        :loading="cargando"
        data-testid="novedades-actualizar"
        @click="cargar(true)"
      >
        <template #icon
          ><NIcon><Refresh /></NIcon
        ></template>
        {{ t.actualizar }}
      </NButton>
    </div>
    <ErrorConAyuda
      v-if="error"
      :mensaje="error"
      :herramienta="'Git'"
      class="bloque"
      reintentar
      :reintentando="cargando"
      closable
      @reintentar="cargar(true)"
      @close="error = null"
    />
    <div v-if="!datos" class="vacio"><NSpin :size="18" /></div>
    <template v-else>
      <section class="bloque" data-testid="novedades-commits">
        <div class="titulo-bloque">
          <h4>{{ t.commitsTitulo(repo?.rama ?? 'origin') }}</h4>
          <NButton
            v-if="repo?.estado === 'cambios'"
            size="small"
            type="primary"
            data-testid="novedades-traer"
            @click="emit('traer')"
          >
            <template #icon
              ><NIcon><CloudDownload /></NIcon
            ></template>
            {{ t.traer }}
          </NButton>
        </div>
        <p v-if="!repo" class="nota">{{ t.sinRevisar }}</p>
        <NAlert v-else-if="repo.estado === 'error'" type="warning" :show-icon="true">
          {{ t.errorRemoto }}
          <div class="error-salidas">
            <NButton
              size="small"
              type="info"
              ghost
              :loading="cargando"
              data-testid="novedades-reintentar"
              @click="cargar(true)"
            >
              <template #icon
                ><NIcon><Refresh /></NIcon
              ></template>
              {{ textos.acciones.reintentar }}
            </NButton>
            <BotonPedirAyuda :error="t.errorRemoto" herramienta="Git" size="small" />
          </div>
        </NAlert>
        <ConfiarProyecto
          v-else-if="repo.estado === 'no_confiado'"
          :sitio-id="sitio.id"
          :texto="textos.p11c.confianza.remotoApagado"
          @confiado="cargar(true)"
        />
        <p v-else-if="repo.estado === 'sin_remoto'" class="nota">{{ t.sinRemoto }}</p>
        <p v-else-if="repo.estado === 'al_dia'" class="nota al-dia">{{ t.commitsNinguno }}</p>
        <template v-else>
          <ol class="lista">
            <li v-for="c in repo.entrantes" :key="c.id" class="fila">
              <code class="hash">{{ c.corto }}</code>
              <span class="texto" :title="c.asunto">{{ c.asunto }}</span>
              <span class="meta">{{ c.autor }}</span>
              <time class="meta" :datetime="c.fecha">{{ fecha(c.fecha) }}</time>
            </li>
          </ol>
          <p v-if="repo.commits > repo.entrantes.length" class="nota">
            {{ t.yMas(repo.commits - repo.entrantes.length) }}
          </p>
        </template>
        <p v-if="repo?.revisado" class="nota">{{ t.consultado(fecha(repo.revisado)) }}</p>
      </section>

      <section
        v-if="github && github.estado !== 'no_github'"
        class="bloque"
        data-testid="novedades-github"
      >
        <div class="titulo-bloque">
          <h4>
            {{ t.githubTitulo }}
            <span v-if="github.repo" class="meta">· {{ github.repo }}</span>
          </h4>
          <div class="acciones-bloque">
            <NButton
              v-if="github.repo && github.estado !== 'sin_sesion'"
              size="small"
              type="primary"
              ghost
              data-testid="novedades-ver-github"
              @click="verEnGithub(github.repo)"
            >
              <template #icon
                ><NIcon><StarOutline /></NIcon
              ></template>
              {{ textos.r19.github.verTodo }}
            </NButton>
            <NButton
              v-if="github.sinLeer > 0"
              type="success"
              size="small"
              ghost
              data-testid="novedades-marcar-todo"
              @click="marcar(null)"
            >
              {{ t.marcarTodo }}
            </NButton>
          </div>
        </div>
        <template v-if="github.estado === 'sin_sesion'">
          <p class="nota">{{ t.githubSinSesion }}</p>
          <ConexionGithub @cambio="cargar(true)" />
        </template>
        <template v-else>
          <NAlert
            v-if="github.estado === 'error'"
            type="warning"
            class="aviso-lista"
            :show-icon="true"
          >
            {{ t.githubError }}
            <div class="error-salidas">
              <NButton
                size="small"
                type="info"
                ghost
                :loading="cargando"
                data-testid="novedades-reintentar"
                @click="cargar(true)"
              >
                <template #icon
                  ><NIcon><Refresh /></NIcon
                ></template>
                {{ textos.acciones.reintentar }}
              </NButton>
              <BotonPedirAyuda :error="t.githubError" herramienta="Git" size="small" />
            </div>
          </NAlert>
          <NAlert
            v-else-if="github.estado === 'limite'"
            type="info"
            class="aviso-lista"
            :show-icon="true"
            >{{ t.githubLimite }}</NAlert
          >
          <p v-if="!github.novedades.length && github.estado !== 'error'" class="nota">
            {{ t.githubNinguna }}
          </p>
          <ul v-else class="lista">
            <li
              v-for="n in github.novedades"
              :key="n.id"
              class="fila"
              :class="{ leida: n.leido }"
              :data-testid="`novedad-${n.id}`"
            >
              <NTag v-if="!n.leido" size="small" type="info" :bordered="false">{{ t.nuevo }}</NTag>
              <span class="tipo">{{ t[TIPO[n.tipo]] }} #{{ n.numero }}</span>
              <span class="texto" :title="n.titulo">{{ n.titulo }}</span>
              <span class="meta">{{ n.autor }}</span>
              <time class="meta" :datetime="n.fecha">{{ fecha(n.fecha) }}</time>
              <NButton v-if="!n.leido" type="info" size="tiny" ghost @click="marcar([n.id])">
                {{ t.marcarLeido }}
              </NButton>
              <NButton size="tiny" type="primary" ghost @click="abrir(n.id)">
                {{ t.abrir }}
              </NButton>
            </li>
          </ul>
          <p class="nota">{{ t.githubNota }}</p>
        </template>
      </section>
    </template>
  </div>
</template>

<style scoped>
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
/* El aviso de GitHub no se pega a la lista que tiene debajo. */
.aviso-lista {
  margin-bottom: var(--wc-esp-2);
}
.novedades {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.acciones-bloque {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.cabecera,
.titulo-bloque {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.titulo-bloque {
  margin-bottom: var(--wc-esp-2);
}
.titulo-bloque h4 {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.nota {
  margin: var(--wc-esp-1) 0 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.nota.al-dia {
  color: var(--wc-etiqueta-ok);
}
.vacio {
  display: flex;
  justify-content: center;
  padding: var(--wc-esp-4) 0;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 32vh;
  overflow: auto;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  color: var(--wc-texto-principal);
}
.fila {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 36px;
  padding: var(--wc-esp-1) var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.fila + .fila {
  border-top: 1px solid var(--wc-borde-suave);
}
.fila.leida .texto,
.fila.leida .tipo {
  color: var(--wc-texto-secundario);
}
.hash {
  flex: none;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.tipo {
  flex: none;
  font-weight: 600;
}
.texto {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.meta {
  flex: none;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  font-weight: 400;
}
</style>
