<script setup lang="ts">
/**
 * GitHub dentro del programa (17-dic): cómo van los repositorios propios y los que se siguen, en
 * tres pasos que van uno dentro de otro: la lista, un repositorio y una conversación. Solo lectura;
 * responder un comentario es lo único que publica, y pide confirmarlo con el texto delante.
 */
import {
  ArrowBack,
  ChatbubblesOutline,
  CloudDownloadOutline,
  GitBranchOutline,
  GitPullRequestOutline,
  OpenOutline,
  Refresh,
  Search,
  StarOutline,
  CloseOutline,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NIcon,
  NInput,
  NInputGroup,
  NSkeleton,
  NTabPane,
  NTabs,
  NTag,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, nextTick, onMounted, ref } from 'vue';
import type {
  DetalleGithub,
  HiloGithub,
  RepoTablero,
  SugerenciasGithub,
  TableroGithub,
} from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { formatearFecha, localeIntl, textos } from '../../i18n';
import MarkdownChat from '../chat/MarkdownChat';
import ConexionGithub from '../ConexionGithub.vue';
import Segmentos from '../Segmentos.vue';

const t = textos.r19.github;
const { ejecutar, ocupado } = useAccion();
const dialogo = useDialog();
const mensaje = useMessage();

const raiz = ref<HTMLElement | null>(null);
const tablero = ref<TableroGithub | null>(null);
const sinSesion = ref(false);
const repo = ref<string | null>(null);
const detalle = ref<DetalleGithub | null>(null);
const hilo = ref<HiloGithub | null>(null);
const hiloPedido = ref<number | null>(null);
const pestana = ref('conversaciones');

const numero = (n: number): string => new Intl.NumberFormat(localeIntl.value).format(n);
const fecha = (iso: string): string => (iso ? formatearFecha(iso, { dateStyle: 'medium' }) : '');

// ---- la lista

const busca = ref('');
const seguir = ref('');
/** Público en verde, privado en ámbar con candado y los seguidos en azul: se distinguen de un vistazo. */
type Visibilidad = 'todos' | 'publicos' | 'privados' | 'seguidos';
const visibilidad = ref<Visibilidad>('todos');
const claseDe = (r: RepoTablero): Exclude<Visibilidad, 'todos'> =>
  !r.propio ? 'seguidos' : r.privado ? 'privados' : 'publicos';
const TONO_VISIBILIDAD = { publicos: 'success', privados: 'warning', seguidos: 'info' } as const;
const opcionesVisibilidad = computed(() => {
  const l = tablero.value?.repos ?? [];
  return (['todos', 'publicos', 'privados', 'seguidos'] as const)
    .map((valor) => ({
      valor,
      etiqueta: t.visibilidad[valor],
      tono: ({ todos: 'neutro', publicos: 'ok', privados: 'aviso', seguidos: 'info' } as const)[
        valor
      ],
      conteo: valor === 'todos' ? l.length : l.filter((r) => claseDe(r) === valor).length,
    }))
    .filter((o) => o.valor === 'todos' || o.conteo > 0);
});
const visibles = computed(() => {
  const q = busca.value.trim().toLowerCase();
  const v = visibilidad.value;
  return (tablero.value?.repos ?? []).filter(
    (r) =>
      (v === 'todos' || claseDe(r) === v) &&
      (!q || `${r.repo} ${r.descripcion}`.toLowerCase().includes(q)),
  );
});
/** Sin GitHub CLI o sin cuenta no es un fallo: se ofrece conectarla ahí mismo. */
const SIN_CUENTA = ['github.sin_sesion', 'github.gh_no_instalado'];
async function cargar(forzar = false): Promise<void> {
  await ejecutar('lista', async () => {
    try {
      tablero.value = await api().github.tablero(forzar);
      sinSesion.value = false;
    } catch (e) {
      if (!SIN_CUENTA.includes((e as { codigo?: string }).codigo ?? '')) throw e;
      sinSesion.value = true;
    }
  });
}
/**
 * Lo escrito no era un repositorio que se pueda seguir (un tema, una cuenta, unas palabras o uno
 * que GitHub no encuentra): en vez de un «no lo encontró» seco, se explica qué era y se ofrecen
 * repositorios para elegir.
 */
const sugerencias = ref<SugerenciasGithub | null>(null);
const NO_ES_REPO = ['github.repo_invalido', 'github.repo_no_encontrado'];
const textoSugerencias = computed(() => {
  const s = sugerencias.value;
  if (!s) return '';
  const x = t.sugerencias;
  switch (s.motivo) {
    case 'repo':
      return t.encontrado.texto;
    case 'tema':
      return x.tema(s.termino);
    case 'cuenta':
      return x.cuenta(s.termino);
    case 'busqueda':
      return x.busqueda(s.termino);
    case 'no_encontrado':
      return x.noEncontrado(s.termino);
    default:
      return x.invalido;
  }
});

async function seguirRepo(texto: string): Promise<boolean> {
  try {
    await api().github.seguir(texto);
    return true;
  } catch (e) {
    const codigo = (e as { codigo?: string }).codigo ?? '';
    if (!NO_ES_REPO.includes(codigo)) {
      await ejecutar('seguir', () => Promise.reject(e));
      return false;
    }
    sugerencias.value = (await ejecutar('sugerencias', () => api().github.sugerencias(texto))) ?? {
      motivo: codigo === 'github.repo_no_encontrado' ? 'no_encontrado' : 'invalido',
      termino: texto.trim(),
      repos: [],
    };
    return false;
  }
}
/**
 * «Buscar»: lo escrito nunca se sigue de una vez. Si es un repositorio que existe, aparece solo;
 * si es un tema, una cuenta o unas palabras, sus resultados. En la lista se elige cuál seguir.
 */
async function buscarRepo(): Promise<void> {
  const texto = seguir.value.trim();
  if (!texto) return;
  sugerencias.value =
    (await ejecutar('sugerencias', () => api().github.sugerencias(texto))) ?? null;
}
/** Los que ya están en la lista (propios o seguidos) no se ofrecen otra vez. */
const yaEnLista = (r: string): boolean =>
  (tablero.value?.repos ?? []).some((x) => x.repo.toLowerCase() === r.toLowerCase());
const tituloSugerencias = computed(() => {
  const m = sugerencias.value?.motivo;
  if (m === 'repo') return t.encontrado.titulo;
  if (m === 'no_encontrado' || m === 'invalido') return t.sugerencias.titulo;
  return t.encontrado.resultados;
});
const siguiendo = ref(false);
async function empezarASeguir(texto = seguir.value): Promise<void> {
  if (siguiendo.value) return;
  siguiendo.value = true;
  try {
    if (!(await seguirRepo(texto))) return;
    seguir.value = '';
    sugerencias.value = null;
    await cargar();
  } finally {
    siguiendo.value = false;
  }
}
async function dejar(r: string): Promise<void> {
  await ejecutar('dejar', () => api().github.dejarDeSeguir(r));
  if (repo.value === r) volver();
  await cargar();
}

// ---- un repositorio

async function abrirRepo(r: string, forzar = false): Promise<void> {
  if (repo.value !== r) {
    detalle.value = null;
    pestana.value = 'conversaciones';
    estado.value = 'abiertos';
    tipo.value = 'todos';
  }
  repo.value = r;
  hilo.value = null;
  hiloPedido.value = null;
  const d = await ejecutar('detalle', () => api().github.detalle(r, forzar));
  // Si mientras tanto se fue a otro, lo de este no se pinta.
  if (d && repo.value === r) detalle.value = d;
  else if (!d && !detalle.value) volver();
}
function volver(): void {
  repo.value = null;
  detalle.value = null;
  hilo.value = null;
  hiloPedido.value = null;
}
const resumen = computed<RepoTablero | null>(
  () => detalle.value ?? tablero.value?.repos.find((r) => r.repo === repo.value) ?? null,
);
const cifras = computed(() => {
  const d = detalle.value;
  if (!d) return [];
  const bajadas = d.versiones.reduce((n, v) => n + v.descargas, 0);
  return [
    { id: 'estrellas', n: d.estrellas, nota: '' },
    ...(d.versiones.length > 0 ? [{ id: 'descargas', n: bajadas, nota: '' }] : []),
    { id: 'problemas', n: d.problemas, nota: '' },
    { id: 'propuestas', n: d.propuestas, nota: '' },
    { id: 'copias', n: d.bifurcaciones, nota: '' },
    { id: 'observadores', n: d.observadores, nota: '' },
    ...(d.trafico
      ? [{ id: 'visitas', n: d.trafico.visitas, nota: t.visitantes(d.trafico.visitantes) }]
      : []),
  ] as { id: IdCifra; n: number; nota: string }[];
});

type IdCifra = keyof typeof t.cifras;
/** Cada cifra con su color: la misma idea que las tarjetas de Inicio, para leerlas de un vistazo. */
const TONO_CIFRA: Record<IdCifra, string> = {
  estrellas: 'aviso',
  descargas: 'ok',
  problemas: 'error',
  propuestas: 'info',
  copias: 'marca',
  observadores: 'neutro',
  visitas: 'info',
};
/** Las que no se ven aquí llevan a su página de GitHub. */
const FUERA_CIFRA: Partial<Record<IdCifra, string>> = {
  copias: '/forks',
  observadores: '/watchers',
  visitas: '/graphs/traffic',
};
/** Al pulsar una cifra se ve su detalle: la pestaña que la cuenta o su página de GitHub. */
async function verCifra(id: IdCifra): Promise<void> {
  const camino = FUERA_CIFRA[id];
  if (camino) {
    if (resumen.value) fuera(`${resumen.value.url}${camino}`);
    return;
  }
  if (id === 'estrellas') pestana.value = 'estrellas';
  else if (id === 'descargas') pestana.value = 'versiones';
  else {
    pestana.value = 'conversaciones';
    estado.value = 'abiertos';
    tipo.value = id === 'problemas' ? 'problema' : 'propuesta';
  }
  await nextTick();
  raiz.value?.querySelector('.n-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

type Estado = 'abiertos' | 'cerrados' | 'todos';
const estado = ref<Estado>('abiertos');
/** Problemas, propuestas o los dos. */
type Tipo = 'todos' | 'problema' | 'propuesta';
const tipo = ref<Tipo>('todos');
const opcionesTipo = computed(() =>
  (['todos', 'problema', 'propuesta'] as const).map((valor) => ({
    valor,
    etiqueta:
      valor === 'todos'
        ? t.tipoFiltro.todos
        : valor === 'problema'
          ? t.tipoFiltro.problemas
          : t.tipoFiltro.propuestas,
    conteo: (detalle.value?.conversaciones ?? []).filter(
      (c) => (valor === 'todos' || c.tipo === valor) && pasa(estado.value, c.estado === 'abierto'),
    ).length,
  })),
);
const pasa = (e: Estado, abierto: boolean): boolean =>
  e === 'todos' || (e === 'abiertos') === abierto;
const conversaciones = computed(() =>
  (detalle.value?.conversaciones ?? []).filter(
    (c) =>
      (tipo.value === 'todos' || c.tipo === tipo.value) &&
      pasa(estado.value, c.estado === 'abierto'),
  ),
);
const opcionesEstado = computed(() =>
  (['abiertos', 'cerrados', 'todos'] as const).map((valor) => ({
    valor,
    etiqueta: t.filtro[valor],
    conteo: (detalle.value?.conversaciones ?? []).filter((c) => pasa(valor, c.estado === 'abierto'))
      .length,
  })),
);
const TONO = { abierto: 'success', cerrado: 'default', fusionado: 'info' } as const;

// ---- una conversación

const respuesta = ref('');
async function abrirHilo(n: number): Promise<void> {
  const r = repo.value;
  if (!r) return;
  hiloPedido.value = n;
  hilo.value = null;
  respuesta.value = '';
  const h = await ejecutar('hilo', () => api().github.hilo(r, n));
  if (hiloPedido.value !== n || repo.value !== r) return;
  if (!h) hiloPedido.value = null;
  else {
    hilo.value = h;
    await nextTick();
    raiz.value?.querySelector<HTMLElement>('[data-testid="github-hilo-titulo"]')?.focus();
  }
}
function publicar(): void {
  const r = repo.value;
  const h = hilo.value;
  const texto = respuesta.value.trim();
  if (!r || !h || texto === '') return;
  dialogo.warning({
    title: t.publicar,
    content: t.confirmar(r, tablero.value?.usuario ?? ''),
    positiveText: t.publicar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: async () => {
      const nuevo = await ejecutar('publicar', () =>
        api().github.responder(r, h.numero, texto, true),
      );
      if (!nuevo) return;
      respuesta.value = '';
      hilo.value = nuevo;
      mensaje.success(t.publicada);
    },
  });
}

const fuera = (url: string): void => void ejecutar('fuera', () => api().sistema.abrirUrl(url));

onMounted(() => {
  const pedido = solicitudes.repoGithub;
  solicitudes.repoGithub = null;
  void cargar().then(() => {
    if (pedido && !sinSesion.value) void abrirRepo(pedido);
  });
});
</script>

<template>
  <div ref="raiz" class="herr github" data-testid="herramienta-github">
    <template v-if="sinSesion">
      <p class="herr-tenue">{{ t.conectar }}</p>
      <ConexionGithub @cambio="cargar(true)" />
    </template>

    <!-- 1. La lista -->
    <template v-else-if="!repo">
      <div class="barra">
        <NInput
          v-model:value="busca"
          clearable
          :placeholder="t.buscar"
          :input-props="{ 'aria-label': t.buscar }"
        />
        <NButton type="info" ghost :loading="ocupado('lista')" @click="cargar(true)">
          <template #icon><NIcon :component="Refresh" /></template>
          {{ textos.acciones.actualizar }}
        </NButton>
      </div>
      <form class="seguir" @submit.prevent="buscarRepo()">
        <label for="github-seguir" class="herr-tenue">{{ t.seguirAyuda }}</label>
        <NInputGroup>
          <NInput
            v-model:value="seguir"
            :input-props="{ id: 'github-seguir', autocomplete: 'off', spellcheck: false }"
            placeholder="vuejs/pinia"
          />
          <NButton
            attr-type="submit"
            type="success"
            ghost
            :disabled="seguir.trim() === ''"
            :loading="ocupado('sugerencias')"
            data-github-buscar
          >
            <template #icon><NIcon :component="Search" /></template>
            {{ t.buscarRepo }}</NButton
          >
        </NInputGroup>
      </form>
      <NAlert
        v-if="sugerencias"
        :type="
          sugerencias.motivo === 'no_encontrado' || sugerencias.motivo === 'invalido'
            ? 'warning'
            : sugerencias.motivo === 'repo'
              ? 'success'
              : 'info'
        "
        :title="tituloSugerencias"
        closable
        class="sugerencias"
        data-testid="github-sugerencias"
        @close="sugerencias = null"
      >
        <p class="sug-texto">{{ textoSugerencias }}</p>
        <ul v-if="sugerencias.repos.length" class="sug-lista">
          <li v-for="r in sugerencias.repos" :key="r.repo" :data-sugerido="r.repo">
            <div class="sug-repo">
              <strong>{{ r.repo }}</strong>
              <small v-if="r.descripcion" class="herr-tenue">{{ r.descripcion }}</small>
            </div>
            <span
              class="herr-tenue sug-estrellas"
              :aria-label="`${t.cifras.estrellas}: ${r.estrellas}`"
              ><NIcon :component="StarOutline" />{{ numero(r.estrellas) }}</span
            >
            <NTag v-if="yaEnLista(r.repo)" size="small" type="info" :bordered="false">{{
              t.siguiendo
            }}</NTag>
            <NButton
              v-else
              size="small"
              type="success"
              ghost
              :loading="siguiendo"
              data-github-seguir
              @click="empezarASeguir(r.repo)"
              >{{ t.seguir }}</NButton
            >
          </li>
        </ul>
        <p v-else-if="sugerencias.motivo !== 'invalido'" class="herr-tenue">
          {{ t.sugerencias.ninguno }}
        </p>
        <small v-if="sugerencias.motivo !== 'repo'" class="herr-tenue">{{
          t.sugerencias.ejemplos
        }}</small>
      </NAlert>
      <NAlert v-for="p in tablero?.perdidos ?? []" :key="p" type="warning" :show-icon="true">
        {{ t.perdido(p) }}
        <NButton size="small" type="error" ghost class="en-aviso" @click="dejar(p)"
          ><template #icon
            ><NIcon><CloseOutline /></NIcon></template
          >{{ t.dejar }}</NButton
        >
      </NAlert>
      <Segmentos
        v-if="(tablero?.repos.length ?? 0) > 0"
        v-model="visibilidad"
        :opciones="opcionesVisibilidad"
        :etiqueta="t.visibilidad.titulo"
        data-testid="github-visibilidad"
      />
      <NSkeleton v-if="!tablero && ocupado('lista')" text :repeat="6" />
      <p v-else-if="tablero && tablero.repos.length === 0" class="herr-tenue">{{ t.vacio }}</p>
      <ul class="repos">
        <li v-for="r in visibles" :key="r.repo">
          <button
            type="button"
            class="wc-tarjeta-tema repo"
            :data-repo="r.repo"
            @click="abrirRepo(r.repo)"
          >
            <span class="repo-titulo">
              <strong>{{ r.repo.split('/')[1] }}</strong>
              <NTag
                size="small"
                :bordered="false"
                :type="TONO_VISIBILIDAD[claseDe(r)]"
                :data-visibilidad="claseDe(r)"
              >
                {{ r.propio ? (r.privado ? t.privado : t.publico) : t.siguiendo }}
              </NTag>
            </span>
            <span class="herr-tenue recorta">{{ r.descripcion || r.repo }}</span>
            <span class="datos">
              <span
                :title="t.cifras.estrellas"
                :aria-label="`${t.cifras.estrellas}: ${r.estrellas}`"
                ><NIcon :component="StarOutline" />{{ numero(r.estrellas) }}</span
              >
              <span
                :title="t.cifras.problemas"
                :aria-label="`${t.cifras.problemas}: ${r.problemas}`"
                :class="{ activo: r.problemas > 0 }"
                ><NIcon :component="ChatbubblesOutline" />{{ numero(r.problemas) }}</span
              >
              <span
                :title="t.cifras.propuestas"
                :aria-label="`${t.cifras.propuestas}: ${r.propuestas}`"
                :class="{ activo: r.propuestas > 0 }"
                ><NIcon :component="GitPullRequestOutline" />{{ numero(r.propuestas) }}</span
              >
              <span v-if="r.lenguaje">{{ r.lenguaje }}</span>
              <time :datetime="r.actualizado">{{ fecha(r.actualizado) }}</time>
            </span>
          </button>
        </li>
      </ul>
    </template>

    <!-- 3. Una conversación -->
    <template v-else-if="hiloPedido !== null">
      <div class="barra">
        <NButton size="small" ghost data-volver @click="hiloPedido = null">
          <template #icon><NIcon :component="ArrowBack" /></template>
          {{ repo.split('/')[1] }}
        </NButton>
        <NButton v-if="hilo" size="small" type="primary" ghost @click="fuera(hilo.url)">
          <template #icon><NIcon :component="OpenOutline" /></template>
          {{ t.abrir }}
        </NButton>
      </div>
      <NSkeleton v-if="!hilo" text :repeat="8" />
      <template v-else>
        <header class="hilo-cabeza">
          <h3 tabindex="-1" data-testid="github-hilo-titulo">
            {{ hilo.titulo }} <span class="herr-tenue">#{{ hilo.numero }}</span>
          </h3>
          <div class="etiquetas">
            <NTag size="small" :bordered="false" :type="TONO[hilo.estado]">{{
              t.estado[hilo.estado]
            }}</NTag>
            <NTag size="small" :bordered="false">{{ t.tipo[hilo.tipo] }}</NTag>
            <NTag v-for="e in hilo.etiquetas" :key="e" size="small">{{ e }}</NTag>
          </div>
        </header>
        <article class="comentario">
          <p class="herr-tenue">
            <strong>{{ hilo.autor }}</strong> · {{ fecha(hilo.fecha) }}
          </p>
          <MarkdownChat v-if="hilo.texto" :texto="hilo.texto" />
          <p v-else class="herr-tenue">{{ t.sinTexto }}</p>
        </article>
        <p v-if="hilo.anteriores > 0" class="herr-tenue">{{ t.anteriores(hilo.anteriores) }}</p>
        <article
          v-for="(c, i) in hilo.respuestas"
          :key="i"
          class="comentario"
          :class="{ propio: c.propio }"
        >
          <p class="herr-tenue">
            <strong>{{ c.autor }}</strong> · {{ fecha(c.fecha) }}
          </p>
          <MarkdownChat :texto="c.texto" />
        </article>
        <p class="herr-tenue">{{ t.deOtros }}</p>
        <NAlert v-if="hilo.cerradoAComentarios" type="info">{{ t.bloqueada }}</NAlert>
        <form v-else class="responder" @submit.prevent="publicar">
          <label for="github-respuesta">{{ t.responder }}</label>
          <NInput
            v-model:value="respuesta"
            type="textarea"
            :autosize="{ minRows: 3, maxRows: 10 }"
            :maxlength="20000"
            :input-props="{ id: 'github-respuesta' }"
          />
          <div class="pie">
            <NButton
              attr-type="submit"
              type="primary"
              :disabled="respuesta.trim() === ''"
              :loading="ocupado('publicar')"
              data-testid="github-publicar"
              >{{ t.publicar }}</NButton
            >
          </div>
        </form>
      </template>
    </template>

    <!-- 2. Un repositorio -->
    <template v-else>
      <div class="barra">
        <NButton size="small" ghost data-testid="github-volver" @click="volver">
          <template #icon><NIcon :component="ArrowBack" /></template>
          {{ t.volver }}
        </NButton>
        <div class="acciones">
          <NButton
            v-if="resumen && !resumen.propio"
            size="small"
            type="error"
            ghost
            @click="dejar(repo)"
            ><template #icon
              ><NIcon><CloseOutline /></NIcon></template
            >{{ t.dejar }}</NButton
          >
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado('detalle')"
            @click="abrirRepo(repo, true)"
          >
            <template #icon><NIcon :component="Refresh" /></template>
            {{ textos.acciones.actualizar }}
          </NButton>
          <NButton v-if="resumen" size="small" type="primary" ghost @click="fuera(resumen.url)">
            <template #icon><NIcon :component="OpenOutline" /></template>
            {{ t.abrir }}
          </NButton>
        </div>
      </div>
      <header v-if="resumen" class="hilo-cabeza">
        <h3>{{ resumen.repo }}</h3>
        <p v-if="resumen.descripcion" class="herr-tenue">{{ resumen.descripcion }}</p>
      </header>
      <NSkeleton v-if="!detalle" text :repeat="8" />
      <template v-else>
        <ul class="cifras">
          <li v-for="c in cifras" :key="c.id">
            <button
              type="button"
              class="cifra"
              :class="`tono-${TONO_CIFRA[c.id]}`"
              :data-cifra="c.id"
              :title="t.cifraAyuda[c.id]"
              :aria-label="`${t.cifras[c.id]}: ${numero(c.n)}. ${t.cifraAyuda[c.id]}`"
              @click="verCifra(c.id)"
            >
              <span class="cifra-nombre">
                {{ t.cifras[c.id] }}
                <NIcon v-if="FUERA_CIFRA[c.id]" class="fuera" :component="OpenOutline" />
              </span>
              <span class="cifra-n">{{ numero(c.n) }}</span>
              <span v-if="c.nota" class="nota">{{ c.nota }}</span>
            </button>
          </li>
        </ul>
        <NTabs v-model:value="pestana" type="line" size="small">
          <NTabPane name="conversaciones" :tab="t.pestanas.conversaciones">
            <div class="filtros">
              <Segmentos v-model="estado" :opciones="opcionesEstado" :etiqueta="t.filtro.titulo" />
              <Segmentos v-model="tipo" :opciones="opcionesTipo" :etiqueta="t.tipoFiltro.titulo" />
            </div>
            <p v-if="conversaciones.length === 0" class="herr-tenue vacio">
              {{ t.sinConversaciones }}
            </p>
            <ul v-else class="filas">
              <li v-for="c in conversaciones" :key="`${c.tipo}${c.numero}`">
                <button type="button" class="fila" @click="abrirHilo(c.numero)">
                  <span class="fila-titulo">{{ c.titulo }}</span>
                  <span class="datos">
                    <NTag size="small" :bordered="false" :type="TONO[c.estado]">{{
                      t.estado[c.estado]
                    }}</NTag>
                    <span>{{ t.tipo[c.tipo] }} #{{ c.numero }}</span>
                    <span>{{ c.autor }}</span>
                    <time :datetime="c.fecha">{{ fecha(c.fecha) }}</time>
                    <span v-if="c.comentarios > 0">{{ t.comentarios(c.comentarios) }}</span>
                  </span>
                </button>
              </li>
            </ul>
          </NTabPane>
          <NTabPane name="cambios" :tab="t.pestanas.cambios">
            <ul class="filas">
              <li v-for="c in detalle.cambios" :key="c.corto" class="fila quieta">
                <span class="fila-titulo">{{ c.asunto }}</span>
                <span class="datos">
                  <code>{{ c.corto }}</code>
                  <span>{{ c.autor }}</span>
                  <time :datetime="c.fecha">{{ fecha(c.fecha) }}</time>
                </span>
              </li>
            </ul>
          </NTabPane>
          <NTabPane name="ramas" :tab="`${t.pestanas.ramas} (${numero(detalle.totalRamas)})`">
            <ul class="filas">
              <li v-for="r in detalle.ramas" :key="r.nombre" class="fila quieta">
                <span class="fila-titulo">
                  <NIcon :component="GitBranchOutline" /> {{ r.nombre }}
                  <NTag v-if="r.principal" size="small" type="info" :bordered="false">{{
                    t.principal
                  }}</NTag>
                </span>
                <span class="datos">
                  <span>{{ r.asunto }}</span>
                  <span>{{ r.autor }}</span>
                  <time :datetime="r.fecha">{{ fecha(r.fecha) }}</time>
                </span>
              </li>
            </ul>
          </NTabPane>
          <NTabPane name="versiones" :tab="t.pestanas.versiones">
            <p v-if="detalle.versiones.length === 0" class="herr-tenue vacio">
              {{ t.sinVersiones }}
            </p>
            <ul v-else class="filas">
              <li v-for="v in detalle.versiones" :key="v.etiqueta" class="fila quieta">
                <span class="fila-titulo">
                  {{ v.nombre }}
                  <NTag v-if="v.previa" size="small" type="warning" :bordered="false">{{
                    t.previa
                  }}</NTag>
                </span>
                <span class="datos">
                  <span
                    ><NIcon :component="CloudDownloadOutline" />{{
                      t.descargas(numero(v.descargas))
                    }}</span
                  >
                  <time :datetime="v.fecha">{{ fecha(v.fecha) }}</time>
                </span>
                <details v-if="v.archivos.length > 0">
                  <summary>{{ t.archivos }}</summary>
                  <ul class="archivos">
                    <li v-for="a in v.archivos" :key="a.nombre">
                      <span>{{ a.nombre }}</span><span>{{ numero(a.descargas) }}</span>
                    </li>
                  </ul>
                </details>
              </li>
            </ul>
          </NTabPane>
          <NTabPane name="estrellas" :tab="t.pestanas.estrellas">
            <p v-if="detalle.estrellasRecientes.length === 0" class="herr-tenue vacio">
              {{ t.sinEstrellas }}
            </p>
            <ul v-else class="filas">
              <li v-for="e in detalle.estrellasRecientes" :key="e.usuario" class="fila quieta">
                <span class="fila-titulo"><NIcon :component="StarOutline" /> {{ e.usuario }}</span>
                <span class="datos"
                  ><time :datetime="e.fecha">{{ fecha(e.fecha) }}</time></span
                >
              </li>
            </ul>
          </NTabPane>
        </NTabs>
        <p class="herr-tenue">
          {{
            t.consultado(
              formatearFecha(detalle.consultado, { dateStyle: 'short', timeStyle: 'short' }),
            )
          }}
        </p>
      </template>
    </template>
  </div>
</template>

<style scoped>
.sugerencias p {
  margin: 0 0 var(--wc-esp-2);
}
.sug-lista {
  list-style: none;
  margin: 0 0 var(--wc-esp-2);
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  max-height: 320px;
  overflow: auto;
}
.sug-lista li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--wc-esp-3);
}
.sug-repo {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.sug-repo small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sug-estrellas {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.github {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.github p {
  margin: 0;
}
.barra,
.acciones,
.etiquetas,
.datos,
.repo-titulo,
.fila-titulo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.barra {
  justify-content: space-between;
}
.barra > :deep(.n-input) {
  flex: 1 1 240px;
}
.seguir,
.responder {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.en-aviso {
  margin-top: var(--wc-esp-2);
}
.repos,
.filas,
.archivos {
  margin: 0;
  padding: 0;
  list-style: none;
}
.repos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: var(--wc-esp-3);
}
.repo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.repo-titulo {
  justify-content: space-between;
  flex-wrap: nowrap;
}
.repo-titulo strong {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.recorta {
  display: -webkit-box;
  flex: 1;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.datos {
  gap: var(--wc-esp-1) var(--wc-esp-3);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.datos > span {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  overflow-wrap: anywhere;
}
.datos .activo {
  color: var(--wc-etiqueta-aviso);
}
.cifras {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
/* Tarjeta pulsable con el color de lo que cuenta (borde, fondo suave y número). */
.cifra {
  --tono: var(--wc-texto-secundario);
  display: flex;
  flex-direction: column;
  gap: 2px;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: var(--wc-esp-3);
  border: 1px solid color-mix(in srgb, var(--tono) 45%, transparent);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--tono) 8%, transparent);
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}
.cifra:hover {
  border-color: var(--tono);
  background: color-mix(in srgb, var(--tono) 14%, transparent);
}
.cifra:focus-visible {
  outline: 2px solid var(--tono);
  outline-offset: 2px;
}
.tono-ok {
  --tono: var(--wc-etiqueta-ok);
}
.tono-aviso {
  --tono: var(--wc-etiqueta-aviso);
}
.tono-error {
  --tono: var(--wc-etiqueta-error);
}
.tono-info {
  /* El azul de los avisos «info» de la interfaz: se lee en tema claro y oscuro. */
  --tono: #2080f0;
}
.tono-marca {
  --tono: var(--wc-marca);
}
.cifra-nombre,
.cifra .nota {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.cifra-nombre .fuera {
  opacity: 0.7;
}
.cifra-n {
  font-size: var(--wc-texto-xl);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--tono);
}
.tono-neutro .cifra-n {
  color: var(--wc-texto-principal);
}
.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.filas {
  margin-top: var(--wc-esp-2);
}
.filas > li + li {
  border-top: 1px solid var(--wc-borde-suave);
}
.fila {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  box-sizing: border-box;
  width: 100%;
  padding: var(--wc-esp-3) var(--wc-esp-2);
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
}
button.fila {
  cursor: pointer;
}
button.fila:hover {
  background: rgba(var(--wc-tinte-rgb), 0.12);
}
button.fila:focus-visible,
.repo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -2px;
}
.fila-titulo {
  font-weight: 600;
  overflow-wrap: anywhere;
}
.vacio {
  padding: var(--wc-esp-4) 0;
}
.hilo-cabeza {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.hilo-cabeza h3 {
  margin: 0;
  font-size: var(--wc-texto-lg);
  overflow-wrap: anywhere;
  outline: none;
}
.comentario {
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-lg);
  overflow-wrap: anywhere;
}
.comentario > p:first-child {
  margin-bottom: var(--wc-esp-2);
}
.comentario.propio {
  border-color: color-mix(in srgb, var(--acento) 40%, transparent);
  background: color-mix(in srgb, var(--acento) 6%, transparent);
}
.pie {
  display: flex;
  justify-content: flex-end;
}
.archivos li {
  display: flex;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-1) 0;
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
</style>
